import type { Config } from "@netlify/functions";

const CHUNK_SIZE = 65536; // 64 KB
const DEFAULT_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// Pre-generate one incompressible-ish 64 KB chunk so HTTP compression doesn't skew speed measurements.
const randomChunk = new Uint8Array(CHUNK_SIZE);
crypto.getRandomValues(randomChunk);

export default async (req: Request) => {
  const url = new URL(req.url);
  const requested = Number(url.searchParams.get("bytes") ?? DEFAULT_BYTES);
  const totalBytes = Number.isFinite(requested)
    ? Math.min(MAX_BYTES, Math.max(CHUNK_SIZE, Math.round(requested)))
    : DEFAULT_BYTES;

  let sent = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (sent >= totalBytes) {
        controller.close();
        return;
      }
      const remaining = totalBytes - sent;
      if (remaining >= CHUNK_SIZE) {
        controller.enqueue(randomChunk);
        sent += CHUNK_SIZE;
      } else {
        controller.enqueue(randomChunk.subarray(0, remaining));
        sent += remaining;
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "application/octet-stream",
      "content-length": String(totalBytes),
      "cache-control": "no-store, no-cache, must-revalidate",
      "content-encoding": "identity",
    },
  });
};

export const config: Config = {
  path: "/api/speedtest/download",
  method: ["GET"],
};
