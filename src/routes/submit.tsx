import { createFileRoute } from "@tanstack/react-router";
import { SubmitContent } from "@/components/submit-content";

export const Route = createFileRoute("/submit")({
  head: () => ({
    meta: [
      { title: "Submit a site — Newbase" },
      {
        name: "description",
        content:
          "Add your site to Newbase in four short steps. Paste a link, describe it, add the details, and vote for other sites before publishing.",
      },
      { property: "og:title", content: "Submit a site — Newbase" },
      {
        property: "og:description",
        content:
          "Add your site to Newbase in four short steps. Paste a link, describe it, add the details, and vote for other sites before publishing.",
      },
    ],
  }),
  component: SubmitPage,
});

function SubmitPage() {
  return <SubmitContent />;
}
