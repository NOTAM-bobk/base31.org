import { createFileRoute } from "@tanstack/react-router";
import { handleScreenshotProxyRequest } from "@/lib/screenshot-proxy.server";

export const Route = createFileRoute("/api/screenshot")({
  server: {
    handlers: {
      GET: ({ request }) => handleScreenshotProxyRequest(request),
    },
  },
});
