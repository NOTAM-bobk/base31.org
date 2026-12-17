import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("editorial-policy")!;

export const Route = createFileRoute("/editorial-policy")({
  head: () => buildLegalSeo(doc),
  component: EditorialPolicyPage,
});

function EditorialPolicyPage() {
  return <LegalPage doc={doc} />;
}
