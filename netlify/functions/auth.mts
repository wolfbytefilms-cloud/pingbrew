import type { Config, Context } from "@netlify/functions";
import { login, signup, logout, verifyRequestOrigin } from "@netlify/identity";
import { getDatabase } from "@netlify/database";
import { jsonError, sanitizeEmail } from "./lib/helpers.mts";

const db = getDatabase();

export default async (req: Request, context: Context) => {
  try {
    verifyRequestOrigin(req);
  } catch {
    return jsonError("Forbidden origin.", 403);
  }

  const action = context.params.action;
  try {
    if (action === "logout") {
      await logout();
      return Response.json({ ok: true });
    }

    const body = await req.json().catch(() => ({}));
    const email = sanitizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const fullName = body.name ? String(body.name).trim().slice(0, 80) : undefined;

    if (!email || password.length < 6) {
      return jsonError("Enter a valid email and password (at least 6 characters).", 400);
    }

    if (action === "signup") {
      const user = await signup(email, password, fullName ? { full_name: fullName } : undefined);
      if (user?.id) {
        await db.sql`
          INSERT INTO user_profiles (user_id, email_private, display_name, last_seen_at)
          VALUES (${user.id}, ${email}, ${fullName ?? null}, NOW())
          ON CONFLICT (user_id) DO UPDATE SET
            email_private = COALESCE(EXCLUDED.email_private, user_profiles.email_private),
            display_name = COALESCE(EXCLUDED.display_name, user_profiles.display_name),
            last_seen_at = NOW()
        `;
      }
      return Response.json({
        ok: true,
        user: user ? { id: user.id, email: user.email, name: user.user_metadata?.full_name ?? fullName ?? null } : null,
        message: "Account created! Check your email if verification is enabled.",
      }, { status: 201 });
    }

    if (action === "login") {
      const user = await login(email, password);
      if (user?.id) {
        await db.sql`
          INSERT INTO user_profiles (user_id, email_private, display_name, last_seen_at)
          VALUES (${user.id}, ${user.email ?? email}, ${user.user_metadata?.full_name ?? null}, NOW())
          ON CONFLICT (user_id) DO UPDATE SET last_seen_at = NOW()
        `;
      }
      return Response.json({
        ok: true,
        user: user ? { id: user.id, email: user.email, name: user.user_metadata?.full_name ?? null } : null,
      });
    }

    return jsonError("Unknown auth action.", 404);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Authentication failed.";
    console.error("auth error:", msg);
    return jsonError(
      "Could not complete sign-in. Make sure Netlify Identity is enabled in your site dashboard.",
      400
    );
  }
};

export const config: Config = {
  path: "/api/auth/:action",
  method: ["POST"],
};
