import { createFileRoute } from "@tanstack/react-router";
import { TopNavBar } from "@/components/ui/top-nav-bar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Newbase — Home" },
      { name: "description", content: "Newbase: discover, rank, categories, games and profile in one place." },
      { property: "og:title", content: "Newbase — Home" },
      { property: "og:description", content: "Newbase: discover, rank, categories, games and profile in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <TopNavBar />
    </div>
  );
}
