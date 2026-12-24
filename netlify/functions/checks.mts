import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { getDatabase } from "@netlify/database";
import { getStore } from "@netlify/blobs";
import { jsonError, parseDataUrlImage, sanitizeEmail, toInitials } from "./lib/helpers.mts";

const db = getDatabase();

async function safeGetUser() {
  try {
    return await getUser();
  } catch {
    return null;
  }
}

export default async (req: Request, _context: Context) => {
  try {
    const authUser = await safeGetUser();
    const body = await req.json();
    const cafeId = String(body.cafe_id ?? "").trim();
    const source = body.source === "screenshot_upload" ? "screenshot_upload" : "built_in_test";
    const download = Number(body.download_mbps);
    const upload = body.upload_mbps !== null && body.upload_mbps !== undefined && body.upload_mbps !== ""
      ? Number(body.upload_mbps)
      : null;
    const ping = body.ping_ms !== null && body.ping_ms !== undefined && body.ping_ms !== ""
      ? Number(body.ping_ms)
      : null;
    const note = body.note ? String(body.note).trim().slice(0, 280) : null;
    const geoVerified = Boolean(body.geo_verified);

    const authName = (authUser as { user_metadata?: { full_name?: string } } | null)?.user_metadata?.full_name ?? null;
    const contributorName = body.contributor_name ? String(body.contributor_name).trim().slice(0, 80) : authName;
    const contributorEmailPrivate = sanitizeEmail(body.contributor_email) ?? sanitizeEmail(authUser?.email);
    const contributorDisplay = toInitials(contributorName, contributorEmailPrivate);

    if (!cafeId) return jsonError("Missing cafe_id", 400);
    if (!Number.isFinite(download) || download <= 0 || download > 2000) {
      return jsonError("Download speed must be between 0.1 and 2000 Mbps.", 400);
    }
    if (upload !== null && (!Number.isFinite(upload) || upload <= 0 || upload > 2000)) {
      return jsonError("Upload speed must be between 0.1 and 2000 Mbps.", 400);
    }
    if (ping !== null && (!Number.isFinite(ping) || ping < 0 || ping > 5000)) {
      return jsonError("Ping must be between 0 and 5000 ms.", 400);
    }

    const outlets = body.outlets ? String(body.outlets).trim().slice(0, 30) : null;
    const callFriendly = body.call_friendly ? String(body.call_friendly).trim().slice(0, 30) : null;
    const wifiAccess = body.wifi_access ? String(body.wifi_access).trim().slice(0, 40) : null;
    const wifiNote = body.wifi_note ? String(body.wifi_note).trim().slice(0, 140) : null;

    let screenshotKey: string | null = null;
    if (body.screenshot_data_url && typeof body.screenshot_data_url === "string") {
      const parsed = parseDataUrlImage(body.screenshot_data_url);
      if (!parsed) {
        return jsonError("Screenshot must be a PNG, JPG, or WebP image under 3.5 MB.", 400);
      }
      screenshotKey = `${cafeId}/${crypto.randomUUID()}.${parsed.ext}`;
      const store = getStore({ name: "speedtest-screenshots", consistency: "strong" });
      await store.set(screenshotKey, parsed.buffer, {
        metadata: { contentType: parsed.contentType, cafeId },
      });
    }

    const checkId = crypto.randomUUID();
    const client = await db.pool.connect();
    let updatedCafe;
    let createdCheck;

    try {
      await client.query("BEGIN");

      const existsRes = await client.query("SELECT id FROM cafes WHERE id = $1", [cafeId]);
      if (existsRes.rowCount === 0) {
        await client.query("ROLLBACK");
        return jsonError("Coffee shop not found.", 404);
      }

      const insertRes = await client.query(
        `INSERT INTO speed_checks (
          id, cafe_id, user_id, source, download_mbps, upload_mbps, ping_ms,
          screenshot_key, contributor_email_private, contributor_display, note, geo_verified
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id, cafe_id, source, download_mbps, upload_mbps, ping_ms, screenshot_key, contributor_display, note, geo_verified, created_at`,
        [
          checkId,
          cafeId,
          authUser?.id ?? null,
          source,
          Math.round(download * 10) / 10,
          upload === null ? null : Math.round(upload * 10) / 10,
          ping === null ? null : Math.round(ping * 10) / 10,
          screenshotKey,
          contributorEmailPrivate,
          contributorDisplay,
          note,
          geoVerified,
        ]
      );
      createdCheck = insertRes.rows[0];

      const aggRes = await client.query(
        `SELECT
          ROUND(AVG(download_mbps)::numeric, 1) AS avg_down,
          ROUND(AVG(upload_mbps)::numeric, 1) AS avg_up,
          ROUND(AVG(ping_ms)::numeric, 1) AS avg_ping,
          COUNT(*)::int AS total,
          BOOL_OR(screenshot_key IS NOT NULL) AS any_screenshot
        FROM speed_checks
        WHERE cafe_id = $1`,
        [cafeId]
      );
      const agg = aggRes.rows[0];

      const cafeRes = await client.query(
        `UPDATE cafes
        SET
          avg_download_mbps = $2,
          avg_upload_mbps = $3,
          avg_ping_ms = $4,
          check_count = $5,
          has_screenshot = $6,
          last_checked_at = NOW(),
          last_checked_by_display = $7,
          outlets = COALESCE($8, outlets),
          call_friendly = COALESCE($9, call_friendly),
          wifi_access = COALESCE($10, wifi_access),
          wifi_note = COALESCE($11, wifi_note)
        WHERE id = $1
        RETURNING
          id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y,
          outlets, call_friendly, seating, wifi_access, wifi_note, is_verified_owner,
          avg_download_mbps, avg_upload_mbps, avg_ping_ms,
          check_count, has_screenshot, last_checked_at, last_checked_by_display`,
        [
          cafeId,
          agg.avg_down === null ? null : Number(agg.avg_down),
          agg.avg_up === null ? null : Number(agg.avg_up),
          agg.avg_ping === null ? null : Number(agg.avg_ping),
          agg.total,
          Boolean(agg.any_screenshot),
          contributorDisplay,
          outlets,
          callFriendly,
          wifiAccess,
          wifiNote,
        ]
      );
      updatedCafe = cafeRes.rows[0];

      await client.query("COMMIT");
    } catch (txErr) {
      await client.query("ROLLBACK");
      throw txErr;
    } finally {
      client.release();
    }

    return Response.json({ check: createdCheck, cafe: updatedCafe }, { status: 201 });
  } catch (err) {
    console.error("checks POST error:", err);
    return jsonError("Could not save speed check.", 500);
  }
};

export const config: Config = {
  path: "/api/checks",
  method: ["POST"],
};
