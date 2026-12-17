import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("terms")!;

export const Route = createFileRoute("/terms")({
  head: () => buildLegalSeo(doc),
  component: TermsPage,
});

function TermsPage() {
  return <LegalPage doc={doc} />;
}
