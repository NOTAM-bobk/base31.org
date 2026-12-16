import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderContent } from "@/components/placeholder-content";

export const Route = createFileRoute("/cookies")({
  head: () => ({ meta: [{ title: "Cookies — Newbase" }] }),
  component: CookiesPage,
});

function CookiesPage() {
  return <PlaceholderContent title="Cookies" note="Cookie policy." />;
}
