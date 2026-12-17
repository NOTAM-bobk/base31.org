import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("cookies")!;

export const Route = createFileRoute("/cookies")({
  head: () => buildLegalSeo(doc),
  component: CookiesPage,
});

function CookiesPage() {
  return <LegalPage doc={doc} />;
}
