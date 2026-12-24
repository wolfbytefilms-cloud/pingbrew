import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { getDatabase } from "@netlify/database";
import { jsonError } from "./lib/helpers.mts";

const db = getDatabase();

async function safeGetUser() {
  try {
    return await getUser();
  } catch {
    return null;
  }
}

function resolveDraftKey(userId: string | null, sessionKey: string | null): string | null {
  if (userId) return `user:${userId}`;
  if (sessionKey && sessionKey.length >= 8) return `sess:${sessionKey.slice(0, 80)}`;
  return null;
}

export default async (req: Request, _context: Context) => {
  try {
    const user = await safeGetUser();
    const url = new URL(req.url);

    if (req.method === "GET") {
      const key = resolveDraftKey(user?.id ?? null, url.searchParams.get("session_key"));
      if (!key) return Response.json({ draft: null });
      const [draft] = await db.sql`
        SELECT cafe_id, step_data, updated_at FROM check_drafts WHERE draft_key = ${key}
      `;
      return Response.json({ draft: draft ?? null }, { headers: { "cache-control": "no-store" } });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const sessionKey = body.session_key ? String(body.session_key).trim() : null;
      const key = resolveDraftKey(user?.id ?? null, sessionKey);
      if (!key) return jsonError("Missing session_key.", 400);

      const cafeId = body.cafe_id ? String(body.cafe_id).trim().slice(0, 120) : null;
      const stepData = body.step_data && typeof body.step_data === "object" ? body.step_data : {};

      await db.sql`
        INSERT INTO check_drafts (draft_key, user_id, session_key, cafe_id, step_data, updated_at)
        VALUES (${key}, ${user?.id ?? null}, ${sessionKey}, ${cafeId}, ${JSON.stringify(stepData)}::jsonb, NOW())
        ON CONFLICT (draft_key) DO UPDATE SET
          user_id = COALESCE(EXCLUDED.user_id, check_drafts.user_id),
          cafe_id = EXCLUDED.cafe_id,
          step_data = EXCLUDED.step_data,
          updated_at = NOW()
      `;

      return Response.json({ ok: true });
    }

    if (req.method === "DELETE") {
      const key = resolveDraftKey(user?.id ?? null, url.searchParams.get("session_key"));
      if (key) {
        await db.sql`DELETE FROM check_drafts WHERE draft_key = ${key}`;
      }
      return Response.json({ ok: true });
    }

    return jsonError("Method not allowed", 405);
  } catch (err) {
    console.error("draft handler error:", err);
    return jsonError("Could not persist draft.", 500);
  }
};

export const config: Config = {
  path: "/api/draft",
  method: ["GET", "POST", "DELETE"],
};
