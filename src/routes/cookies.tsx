import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";

const doc = getLegalDoc("cookies")!;

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — base31.org" },
      { name: "description", content: doc.summary },
      { property: "og:title", content: "Cookie Policy — base31.org" },
      { property: "og:description", content: doc.summary },
    ],
  }),
  component: CookiesPage,
});

function CookiesPage() {
  return <LegalPage doc={doc} />;
}
