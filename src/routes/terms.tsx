import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderContent } from "@/components/placeholder-content";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms — Newbase" }] }),
  component: TermsPage,
});

function TermsPage() {
  return <PlaceholderContent title="Terms of Service" note="Terms and conditions." />;
}
