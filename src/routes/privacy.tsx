import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("privacy")!;

export const Route = createFileRoute("/privacy")({
  head: () => buildLegalSeo(doc),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LegalPage doc={doc} />;
}
