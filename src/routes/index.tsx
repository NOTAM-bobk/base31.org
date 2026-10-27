import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopNavBar } from "@/components/ui/top-nav-bar";
import { CategoriesContent } from "@/components/categories-content";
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

  const selectTab = (index: number) => {
    setActiveIndex(index);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <TopNavBar activeIndex={activeIndex} onSelect={selectTab} />
      {activeIndex === 0 && <DiscoverContent onOpenCategories={() => selectTab(2)} />}
      {activeIndex === 1 && <RankContent />}
      {activeIndex === 2 && <CategoriesContent />}
      {activeIndex === 3 && <GamesContent />}
    </div>
  );
}
