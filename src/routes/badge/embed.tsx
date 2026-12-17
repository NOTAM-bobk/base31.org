import { createFileRoute } from "@tanstack/react-router";
import { SiteBadge } from "@/components/site-badge";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/badge/embed")({
  head: () =>
    buildSeo({
      title: "Listed on base31.org",
      description: "Embeddable badge that links to base31.org.",
      path: "/badge/embed",
      noIndex: true,
    }),
  component: BadgeEmbedPage,
});

function BadgeEmbedPage() {
  return (
    <main className="flex min-h-[64px] w-full items-center justify-center overflow-hidden bg-transparent">
      <style>{"html, body { background: transparent !important; }"}</style>
      <SiteBadge />
    </main>
  );
}
