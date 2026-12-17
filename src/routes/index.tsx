import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { TopNavBar } from "@/components/ui/top-nav-bar";
import { CategoriesContent } from "@/components/categories-content";
import { DiscoverContent } from "@/components/discover-content";
import { RankContent } from "@/components/rank-content";
import { GamesContent } from "@/components/games-content";
import { ProfileContent } from "@/components/profile-content";

type HomeSearch = { tab?: number };

function validateHomeSearch(search: Record<string, unknown>): HomeSearch {
  const tab = Number(search["tab"]);
  if (Number.isInteger(tab) && tab >= 1 && tab <= 4) return { tab };
  return {};
}

export const Route = createFileRoute("/")({
  validateSearch: validateHomeSearch,
  head: () => ({
    meta: [
      { title: "base31.org — Find the Undiscovered" },
      {
        name: "description",
        content:
          "A hand-picked index of fresh corners of the web. Find something new, vote for your favorites, or add your own site.",
      },
      { property: "og:title", content: "base31.org — Find the Undiscovered" },
      {
        property: "og:description",
        content:
          "A hand-picked index of fresh corners of the web. Find something new, vote for your favorites, or add your own site.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(tab ?? 0);
  const [searchRequest, setSearchRequest] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setActiveIndex(tab ?? 0);
  }, [tab]);

  const selectTab = (index: number) => {
    setActiveIndex(index);
    void navigate({
      to: "/",
      search: index === 0 ? {} : { tab: index },
      replace: true,
      resetScroll: false,
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // The side menu's Search action opens Discover and focuses the directory search.
  const openSearch = () => {
    if (activeIndex !== 0) selectTab(0);
    setSearchRequest((count) => count + 1);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <TopNavBar activeIndex={activeIndex} onSelect={selectTab} onSearch={openSearch} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeIndex}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          {...(reducedMotion ? {} : { exit: { opacity: 0, y: -6 } })}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {activeIndex === 0 && (
            <DiscoverContent
              onOpenCategories={() => selectTab(2)}
              searchRequest={searchRequest}
            />
          )}
          {activeIndex === 1 && <RankContent />}
          {activeIndex === 2 && <CategoriesContent />}
          {activeIndex === 3 && <GamesContent />}
          {activeIndex === 4 && <ProfileContent />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
