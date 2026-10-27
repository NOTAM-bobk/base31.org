import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { TopNavBar } from "@/components/ui/top-nav-bar";
import { DiscoverContent } from "@/components/discover-content";
import { RankContent } from "@/components/rank-content";
import { GamesContent } from "@/components/games-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Newbase — Discover new sites" },
      {
        name: "description",
        content:
          "Find new sites, publish cool sites- In milliseconds. Explore today's top sites, recent releases, and categories on Newbase.",
      },
      { property: "og:title", content: "Newbase — Discover new sites" },
      {
        property: "og:description",
        content:
          "Find new sites, publish cool sites- In milliseconds. Explore today's top sites, recent releases, and categories on Newbase.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <TopNavBar
        activeIndex={activeIndex}
        onSelect={(index) => {
          if (index === 2) {
            void navigate({ to: "/categories" });
            return;
          }
          setActiveIndex(index);
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
      />
      {activeIndex === 0 && <DiscoverContent />}
      {activeIndex === 1 && <RankContent />}
      {activeIndex === 3 && <GamesContent />}
    </div>
  );
}
