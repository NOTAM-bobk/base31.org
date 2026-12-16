import { createFileRoute } from "@tanstack/react-router";
import { handleDirectoryRequest } from "@/lib/directory-api.server";

export const Route = createFileRoute("/api/directory")({
  server: {
    handlers: {
      GET: ({ request }) => handleDirectoryRequest(request),
      POST: ({ request }) => handleDirectoryRequest(request),
    },
  },
});
