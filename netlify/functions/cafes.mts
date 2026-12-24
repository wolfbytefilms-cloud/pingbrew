import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { jsonError, slugify } from "./lib/helpers.mts";

const db = getDatabase();

export default async (req: Request, _context: Context) => {
  try {
    if (req.method === "GET") {
      const url = new URL(req.url);
      const city = url.searchParams.get("city");

      const rows = city
        ? await db.sql`
            SELECT
              id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y,
              outlets, call_friendly, seating, wifi_access, wifi_note, is_verified_owner,
              avg_download_mbps, avg_upload_mbps, avg_ping_ms,
              check_count, has_screenshot, last_checked_at, last_checked_by_display
            FROM cafes
            WHERE city = ${city}
            ORDER BY avg_download_mbps DESC NULLS LAST, check_count DESC, name ASC
          `
        : await db.sql`
            SELECT
              id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y,
              outlets, call_friendly, seating, wifi_access, wifi_note, is_verified_owner,
              avg_download_mbps, avg_upload_mbps, avg_ping_ms,
              check_count, has_screenshot, last_checked_at, last_checked_by_display
            FROM cafes
            ORDER BY avg_download_mbps DESC NULLS LAST, check_count DESC, name ASC
          `;

      return Response.json(
        { cafes: rows },
        { headers: { "cache-control": "no-store" } }
      );
    }

    if (req.method === "POST") {
      const body = await req.json();
      const name = String(body.name ?? "").trim().slice(0, 120);
      const city = body.city === "Pacific Beach" ? "Pacific Beach" : "San Francisco";
      const neighborhood = String(body.neighborhood ?? (city === "Pacific Beach" ? "Pacific Beach" : "Marina District"))
        .trim()
        .slice(0, 80);
      const address = String(body.address ?? "").trim().slice(0, 200);
      const hours = body.hours ? String(body.hours).trim().slice(0, 120) : null;
      const outlets = body.outlets ? String(body.outlets).trim().slice(0, 30) : null;
      const callFriendly = body.call_friendly ? String(body.call_friendly).trim().slice(0, 30) : null;
      const seating = body.seating ? String(body.seating).trim().slice(0, 80) : null;
      const wifiAccess = body.wifi_access ? String(body.wifi_access).trim().slice(0, 40) : null;
      const wifiNote = body.wifi_note ? String(body.wifi_note).trim().slice(0, 140) : null;
      const lat = typeof body.lat === "number" && Number.isFinite(body.lat) ? body.lat : null;
      const lng = typeof body.lng === "number" && Number.isFinite(body.lng) ? body.lng : null;

      if (!name || !address) {
        return jsonError("Coffee shop name and street address are required.", 400);
      }

      const prefix = city === "Pacific Beach" ? "pb" : "sf";
      const id = `${prefix}-${slugify(name)}-${Date.now().toString(36).slice(-4)}`;
      const mapX = city === "Pacific Beach" ? Math.round(180 + Math.random() * 440) : Math.round(210 + Math.random() * 430);
      const mapY = city === "Pacific Beach" ? Math.round(140 + Math.random() * 230) : Math.round(150 + Math.random() * 270);

      const [created] = await db.sql`
        INSERT INTO cafes (
          id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y,
          outlets, call_friendly, seating, wifi_access, wifi_note
        )
        VALUES (
          ${id}, ${name}, ${city}, ${neighborhood}, ${address}, ${hours}, ${lat}, ${lng}, ${mapX}, ${mapY},
          ${outlets}, ${callFriendly}, ${seating}, ${wifiAccess}, ${wifiNote}
        )
        RETURNING
          id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y,
          outlets, call_friendly, seating, wifi_access, wifi_note, is_verified_owner,
          avg_download_mbps, avg_upload_mbps, avg_ping_ms,
          check_count, has_screenshot, last_checked_at, last_checked_by_display
      `;

      return Response.json({ cafe: created }, { status: 201 });
    }

    return jsonError("Method not allowed", 405);
  } catch (err) {
    console.error("cafes handler error:", err);
    return jsonError("Database error loading coffee shops.", 500);
  }
};

export const config: Config = {
  path: "/api/cafes",
  method: ["GET", "POST"],
};
