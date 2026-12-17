import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";

const doc = getLegalDoc("guidelines")!;

export const Route = createFileRoute("/guidelines")({
  head: () => ({
    meta: [
      { title: "Community Guidelines — base31.org" },
      { name: "description", content: doc.summary },
      { property: "og:title", content: "Community Guidelines — base31.org" },
      { property: "og:description", content: doc.summary },
    ],
  }),
  component: GuidelinesPage,
});

function GuidelinesPage() {
  return <LegalPage doc={doc} />;
}
