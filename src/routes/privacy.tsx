import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";

const doc = getLegalDoc("privacy")!;

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — base31.org" },
      { name: "description", content: doc.summary },
      { property: "og:title", content: "Privacy Policy — base31.org" },
      { property: "og:description", content: doc.summary },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LegalPage doc={doc} />;
}
