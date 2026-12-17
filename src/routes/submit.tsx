import { createFileRoute } from "@tanstack/react-router";
import { SubmitContent } from "@/components/submit-content";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildSeo,
  organizationRef,
  websiteRef,
  type JsonLd,
} from "@/lib/seo";

export const Route = createFileRoute("/submit")({
  head: () => {
    const path = "/submit";
    const url = absoluteUrl(path);
    const title = "Submit Your Website — Free Directory Listing | base31.org";
    const description =
      "Submit your website to base31.org, a hand-picked directory of new and useful sites. Add your link, pick a category and get discovered. Free to submit.";
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: websiteRef(),
        about: organizationRef(),
        publisher: organizationRef(),
        inLanguage: "en",
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Submit a site", path },
      ]),
    ];

    return buildSeo({ title, description, path, jsonLd });
  },
  component: SubmitPage,
});

function SubmitPage() {
  return <SubmitContent />;
}
