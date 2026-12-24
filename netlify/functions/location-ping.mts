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

export default async (req: Request, _context: Context) => {
  try {
    const user = await safeGetUser();
    const body = await req.json();
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    const accuracy = body.accuracy_m !== undefined && body.accuracy_m !== null ? Number(body.accuracy_m) : null;
    const distance = body.distance_m !== undefined && body.distance_m !== null ? Number(body.distance_m) : null;
    const matchedCafeId = body.matched_cafe_id ? String(body.matched_cafe_id).trim() : null;
    const sessionKey = body.session_key ? String(body.session_key).trim().slice(0, 80) : null;

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return jsonError("Invalid coordinates.", 400);
    }

    const id = crypto.randomUUID();
    await db.sql`
      INSERT INTO location_pings (id, user_id, session_key, lat, lng, accuracy_m, matched_cafe_id, distance_m)
      VALUES (${id}, ${user?.id ?? null}, ${sessionKey}, ${lat}, ${lng}, ${accuracy}, ${matchedCafeId}, ${distance})
    `;

    return Response.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("location-ping POST error:", err);
    return jsonError("Could not save location ping.", 500);
  }
};

export const config: Config = {
  path: "/api/location-ping",
  method: ["POST"],
};
