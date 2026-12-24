import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { getDatabase } from "@netlify/database";

const db = getDatabase();

async function safeGetUser() {
  try {
    return await getUser();
  } catch {
    return null;
  }
}

export default async (req: Request, _context: Context) => {
  const user = await safeGetUser();
  if (!user) {
    return Response.json({ user: null, checks: [], pings: [], draft: null }, { headers: { "cache-control": "no-store" } });
  }

  try {
    const checks = await db.sql`
      SELECT
        sc.id, sc.cafe_id, c.name AS cafe_name, c.neighborhood, c.city,
        sc.source, sc.download_mbps, sc.upload_mbps, sc.ping_ms,
        sc.screenshot_key, sc.note, sc.geo_verified, sc.created_at
      FROM speed_checks sc
      JOIN cafes c ON c.id = sc.cafe_id
      WHERE sc.user_id = ${user.id}
      ORDER BY sc.created_at DESC
      LIMIT 50
    `;

    const pings = await db.sql`
      SELECT
        lp.id, lp.lat, lp.lng, lp.accuracy_m, lp.distance_m, lp.matched_cafe_id,
        c.name AS matched_cafe_name, lp.created_at
      FROM location_pings lp
      LEFT JOIN cafes c ON c.id = lp.matched_cafe_id
      WHERE lp.user_id = ${user.id}
      ORDER BY lp.created_at DESC
      LIMIT 30
    `;

    const draftKey = `user:${user.id}`;
    const [draft] = await db.sql`
      SELECT cafe_id, step_data, updated_at
      FROM check_drafts
      WHERE draft_key = ${draftKey}
    `;

    return Response.json(
      {
        user: {
          id: user.id,
          email: user.email ?? null,
          name: (user as { user_metadata?: { full_name?: string } }).user_metadata?.full_name ?? null,
          roles: user.roles ?? [],
        },
        checks,
        pings,
        draft: draft ?? null,
      },
      { headers: { "cache-control": "no-store" } }
    );
  } catch (err) {
    console.error("me GET error:", err);
    return Response.json(
      { user: { id: user.id, email: user.email ?? null }, checks: [], pings: [], draft: null },
      { headers: { "cache-control": "no-store" } }
    );
  }
};

export const config: Config = {
  path: "/api/me",
  method: ["GET"],
};
