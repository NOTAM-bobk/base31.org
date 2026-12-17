import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";

const doc = getLegalDoc("terms")!;

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — base31.org" },
      { name: "description", content: doc.summary },
      { property: "og:title", content: "Terms of Service — base31.org" },
      { property: "og:description", content: doc.summary },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return <LegalPage doc={doc} />;
}
