import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { TopNavBar } from "@/components/ui/top-nav-bar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Newbase — Home" },
      { name: "description", content: "Newbase: find the undiscovered. Discover, rank, categories, games and profile in one place." },
      { property: "og:title", content: "Newbase — Home" },
      { property: "og:description", content: "Newbase: find the undiscovered. Discover, rank, categories, games and profile in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,var(--color-muted),transparent_62%)]"
      />
      <TopNavBar />
      <motion.h1
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        className="relative text-center font-display text-6xl leading-[0.95] tracking-tight text-foreground sm:text-7xl md:text-8xl lg:text-9xl"
      >
        Find the Undicoverd
      </motion.h1>
    </div>
  );
}
