import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { jsonError } from "./lib/helpers.mts";

export default async (_req: Request, context: Context) => {
  try {
    const key = context.params.key;
    if (!key) return jsonError("Missing screenshot key", 400);

    const store = getStore({ name: "speedtest-screenshots", consistency: "strong" });
    const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (entry === null || !entry.data) {
      return jsonError("Screenshot not found", 404);
    }

    const contentType = typeof entry.metadata?.contentType === "string"
      ? entry.metadata.contentType
      : "image/png";

    return new Response(entry.data, {
      status: 200,
      headers: {
        "content-type": contentType,
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("screenshot GET error:", err);
    return jsonError("Error loading screenshot", 500);
  }
};

export const config: Config = {
  path: "/api/screenshots/*",
  method: ["GET"],
};
