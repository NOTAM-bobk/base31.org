import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("disclaimer")!;

export const Route = createFileRoute("/disclaimer")({
  head: () => buildLegalSeo(doc),
  component: DisclaimerPage,
});

function DisclaimerPage() {
  return <LegalPage doc={doc} />;
}
