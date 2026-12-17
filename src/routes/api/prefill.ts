import { createFileRoute } from "@tanstack/react-router";
import { handlePrefillRequest } from "@/lib/site-prefill.server";

export const Route = createFileRoute("/api/prefill")({
  server: {
    handlers: {
      POST: ({ request }) => handlePrefillRequest(request),
    },
  },
});
