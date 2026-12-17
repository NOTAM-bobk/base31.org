import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { TopNavBar } from "@/components/ui/top-nav-bar";
import { CategoriesContent } from "@/components/categories-content";
import { DiscoverContent } from "@/components/discover-content";
import { RankContent } from "@/components/rank-content";
import { GamesContent } from "@/components/games-content";
import { ProfileContent } from "@/components/profile-content";
import { categories } from "@/data/categories";
import {
  SITE_OG_IMAGE,
  SITE_URL,
  absoluteUrl,
  buildSeo,
  organizationRef,
  websiteRef,
  type JsonLd,
} from "@/lib/seo";

type HomeSearch = { tab?: number };

function validateHomeSearch(search: Record<string, unknown>): HomeSearch {
  const tab = Number(search["tab"]);
  if (Number.isInteger(tab) && tab >= 1 && tab <= 4) return { tab };
  return {};
}

export const Route = createFileRoute("/")({
  validateSearch: validateHomeSearch,
  head: () => {
    const title = "base31.org — Discover New Websites, Tools & Browser Games";
    const description =
      "Discover hand-picked indie websites, useful tools, browser games and creative projects on base31.org. Vote for favorites or submit your site for free.";
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: title,
        description,
        isPartOf: websiteRef(),
        about: organizationRef(),
        publisher: organizationRef(),
        inLanguage: "en",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(SITE_OG_IMAGE),
          width: 1200,
          height: 630,
        },
        mainEntity: {
          "@type": "ItemList",
          name: "Website categories on base31.org",
          numberOfItems: categories.length,
          itemListElement: categories.map((category, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: category.name,
            url: absoluteUrl(`/categories/${category.slug}`),
          })),
        },
      },
    ];

    return buildSeo({ title, description, path: "/", jsonLd });
  },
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
            <DiscoverContent onOpenCategories={() => selectTab(2)} searchRequest={searchRequest} />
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
