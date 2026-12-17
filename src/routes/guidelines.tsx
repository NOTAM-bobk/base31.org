import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("guidelines")!;

export const Route = createFileRoute("/guidelines")({
  head: () => buildLegalSeo(doc),
  component: GuidelinesPage,
});

function GuidelinesPage() {
  return <LegalPage doc={doc} />;
}
