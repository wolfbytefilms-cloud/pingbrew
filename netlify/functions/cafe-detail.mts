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
        outlets, call_friendly, seating, wifi_access, wifi_note, is_verified_owner,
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
      LIMIT 30
    `;

    // Real time-of-day speed buckets in Pacific Time (no fake interpolation).
    const buckets = await db.sql`
      SELECT
        CASE
          WHEN EXTRACT(HOUR FROM created_at AT TIME ZONE 'America/Los_Angeles') < 11 THEN 'morning'
          WHEN EXTRACT(HOUR FROM created_at AT TIME ZONE 'America/Los_Angeles') < 14 THEN 'midday'
          ELSE 'afternoon'
        END AS bucket,
        ROUND(AVG(download_mbps)::numeric, 1) AS avg_download_mbps,
        COUNT(*)::int AS count
      FROM speed_checks
      WHERE cafe_id = ${id}
      GROUP BY 1
    `;

    const timeOfDay = {
      morning: null as null | { avg_download_mbps: number; count: number },
      midday: null as null | { avg_download_mbps: number; count: number },
      afternoon: null as null | { avg_download_mbps: number; count: number },
    };

    for (const row of buckets as Array<{ bucket: string; avg_download_mbps: string | number; count: number }>) {
      if (row.bucket === "morning" || row.bucket === "midday" || row.bucket === "afternoon") {
        timeOfDay[row.bucket] = {
          avg_download_mbps: Number(row.avg_download_mbps),
          count: Number(row.count),
        };
      }
    }

    return Response.json(
      { cafe, checks, time_of_day: timeOfDay },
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
