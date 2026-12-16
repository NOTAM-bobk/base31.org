import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { TopNavBar } from "@/components/ui/top-nav-bar";
import { CategoriesContent } from "@/components/categories-content";
import { DiscoverContent } from "@/components/discover-content";
import { RankContent } from "@/components/rank-content";
import { GamesContent } from "@/components/games-content";
import { ProfileContent } from "@/components/profile-content";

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
  const reducedMotion = useReducedMotion();

  const selectTab = (index: number) => {
    setActiveIndex(index);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <TopNavBar activeIndex={activeIndex} onSelect={selectTab} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeIndex}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          {...(reducedMotion ? {} : { exit: { opacity: 0, y: -6 } })}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {activeIndex === 0 && <DiscoverContent onOpenCategories={() => selectTab(2)} />}
          {activeIndex === 1 && <RankContent />}
          {activeIndex === 2 && <CategoriesContent />}
          {activeIndex === 3 && <GamesContent />}
          {activeIndex === 4 && <ProfileContent />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
