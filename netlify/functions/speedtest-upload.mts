import type { Config } from "@netlify/functions";

export default async (req: Request) => {
  const started = performance.now();
  const buf = await req.arrayBuffer();
  const durationMs = Math.max(1, performance.now() - started);

  return Response.json(
    {
      bytes: buf.byteLength,
      duration_ms: Math.round(durationMs * 10) / 10,
    },
    {
      status: 200,
      headers: {
        "cache-control": "no-store, no-cache, must-revalidate",
      },
    }
  );
};

export const config: Config = {
  path: "/api/speedtest/upload",
  method: ["POST"],
};
