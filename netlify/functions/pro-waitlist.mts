import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { jsonError, sanitizeEmail } from "./lib/helpers.mts";

const db = getDatabase();

export default async (req: Request, _context: Context) => {
  try {
    const body = await req.json();
    const email = sanitizeEmail(body.email);
    const requestedCity = body.requested_city ? String(body.requested_city).trim().slice(0, 80) : null;

    if (!email) {
      return jsonError("Please enter a valid email address.", 400);
    }

    const id = crypto.randomUUID();
    await db.sql`
      INSERT INTO pro_waitlist (id, email_private, requested_city)
      VALUES (${id}, ${email}, ${requestedCity})
    `;

    return Response.json(
      { ok: true, id, message: "You're on the CafeSpeed Pro waitlist! We'll email you when new cities launch." },
      { status: 201 }
    );
  } catch (err) {
    console.error("pro-waitlist POST error:", err);
    return jsonError("Could not join waitlist right now.", 500);
  }
};

export const config: Config = {
  path: "/api/pro-waitlist",
  method: ["POST"],
};
