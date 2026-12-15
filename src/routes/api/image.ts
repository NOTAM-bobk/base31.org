import { createFileRoute } from "@tanstack/react-router";
import { handleImageProxyRequest } from "@/lib/image-proxy.server";

export const Route = createFileRoute("/api/image")({
  server: {
    handlers: {
      GET: ({ request }) => handleImageProxyRequest(request),
    },
  },
});
