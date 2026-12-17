import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { getLegalDoc } from "@/data/legal";
import { buildLegalSeo } from "@/lib/seo";

const doc = getLegalDoc("copyright")!;

export const Route = createFileRoute("/copyright")({
  head: () => buildLegalSeo(doc),
  component: CopyrightPage,
});

function CopyrightPage() {
  return <LegalPage doc={doc} />;
}
