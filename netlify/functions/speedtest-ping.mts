import type { Config } from "@netlify/functions";

export default async () => {
  return new Response("pong", {
    status: 200,
    headers: {
      "content-type": "text/plain",
      "cache-control": "no-store, no-cache, must-revalidate",
    },
  });
};

export const config: Config = {
  path: "/api/speedtest/ping",
  method: ["GET"],
};
