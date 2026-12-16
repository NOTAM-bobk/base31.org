import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderContent } from "@/components/placeholder-content";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Newbase" },
      { name: "description", content: "Notes and updates from Newbase." },
    ],
  }),
  component: BlogPage,
});

function BlogPage() {
  return <PlaceholderContent title="Blog" note="Where we will add blogs." />;
}
