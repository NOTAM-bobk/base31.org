import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderContent } from "@/components/placeholder-content";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy — Newbase" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <PlaceholderContent title="Privacy Policy" note="Privacy policy and legal details." />;
}
