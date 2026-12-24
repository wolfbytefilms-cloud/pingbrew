export function toInitials(name?: string | null, email?: string | null): string {
  const rawName = (name ?? "").trim();
  if (rawName) {
    const parts = rawName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0].toUpperCase()}.${parts[parts.length - 1][0].toUpperCase()}.`;
    }
    return `${parts[0][0].toUpperCase()}.`;
  }
  const rawEmail = (email ?? "").trim();
  if (rawEmail && rawEmail.includes("@")) {
    const local = rawEmail.split("@")[0];
    const parts = local.split(/[._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0].toUpperCase()}.${parts[1][0].toUpperCase()}.`;
    }
    if (local.length >= 2) {
      return `${local[0].toUpperCase()}.`;
    }
  }
  return "Anonymous";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function sanitizeEmail(email?: string | null): string | null {
  const v = (email ?? "").trim().toLowerCase();
  if (!v) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return null;
  return v.slice(0, 160);
}

export function jsonError(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

export function parseDataUrlImage(dataUrl: string): { buffer: Uint8Array; contentType: string; ext: string } | null {
  const match = /^data:(image\/(png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const contentType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const bin = atob(match[3]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (bytes.byteLength > 3_500_000) return null; // keep well under 4.5 MB function binary limit
  return { buffer: bytes, contentType, ext };
}
