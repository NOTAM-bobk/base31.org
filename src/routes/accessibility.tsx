import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("accessibility")!;

export const Route = createFileRoute("/accessibility")({
  head: () => buildLegalSeo(doc),
  component: AccessibilityPage,
});

function AccessibilityPage() {
  return <LegalPage doc={doc} />;
}
