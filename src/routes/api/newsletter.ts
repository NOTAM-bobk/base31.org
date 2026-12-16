import { createFileRoute } from "@tanstack/react-router";
import { handleNewsletterRequest } from "@/lib/newsletter.server";

export const Route = createFileRoute("/api/newsletter")({
  server: {
    handlers: {
      GET: ({ request }) => handleNewsletterRequest(request),
      POST: ({ request }) => handleNewsletterRequest(request),
    },
  },
});
