import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { jsonError, sanitizeEmail } from "./lib/helpers.mts";

const db = getDatabase();

export default async (req: Request, _context: Context) => {
  try {
    const body = await req.json();
    const cafeId = String(body.cafe_id ?? "").trim();
    const ownerName = String(body.owner_name ?? "").trim().slice(0, 100);
    const ownerEmail = sanitizeEmail(body.owner_email);
    const role = body.role ? String(body.role).trim().slice(0, 60) : "Owner";
    const wifiAccess = body.wifi_access ? String(body.wifi_access).trim().slice(0, 40) : null;
    const wifiNote = body.wifi_note ? String(body.wifi_note).trim().slice(0, 160) : null;
    const outlets = body.outlets ? String(body.outlets).trim().slice(0, 30) : null;

    if (!cafeId || !ownerName || !ownerEmail) {
      return jsonError("Cafe, your name, and a valid email are required.", 400);
    }

    const [cafe] = await db.sql`SELECT id, name FROM cafes WHERE id = ${cafeId}`;
    if (!cafe) return jsonError("Coffee shop not found.", 404);

    const claimId = crypto.randomUUID();
    await db.sql`
      INSERT INTO cafe_claims (
        id, cafe_id, owner_name, owner_email_private, role, wifi_access, wifi_note, outlets
      )
      VALUES (
        ${claimId}, ${cafeId}, ${ownerName}, ${ownerEmail}, ${role}, ${wifiAccess}, ${wifiNote}, ${outlets}
      )
    `;

    return Response.json(
      { ok: true, id: claimId, message: `Claim received for ${cafe.name}. We'll verify by email.` },
      { status: 201 }
    );
  } catch (err) {
    console.error("claims POST error:", err);
    return jsonError("Could not submit claim right now.", 500);
  }
};

export const config: Config = {
  path: "/api/claims",
  method: ["POST"],
};
