import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { jsonError } from "./lib/helpers.mts";

const db = getDatabase();

export default async (_req: Request, context: Context) => {
  try {
    const id = context.params.id;
    if (!id) return jsonError("Missing cafe id", 400);

    const [cafe] = await db.sql`
      SELECT
        id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y,
        outlets, call_friendly, seating, wifi_note,
        avg_download_mbps, avg_upload_mbps, avg_ping_ms,
        check_count, has_screenshot, last_checked_at, last_checked_by_display
      FROM cafes
      WHERE id = ${id}
    `;

    if (!cafe) return jsonError("Coffee shop not found", 404);

    // contributor_email_private is intentionally excluded from all public queries.
    const checks = await db.sql`
      SELECT
        id, cafe_id, source, download_mbps, upload_mbps, ping_ms,
        screenshot_key, contributor_display, note, geo_verified, created_at
      FROM speed_checks
      WHERE cafe_id = ${id}
      ORDER BY created_at DESC
      LIMIT 25
    `;

    return Response.json(
      { cafe, checks },
      { headers: { "cache-control": "no-store" } }
    );
  } catch (err) {
    console.error("cafe-detail handler error:", err);
    return jsonError("Database error loading coffee shop details.", 500);
  }
};

export const config: Config = {
  path: "/api/cafes/:id",
  method: ["GET"],
};
