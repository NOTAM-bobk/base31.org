import { createFileRoute } from "@tanstack/react-router";
import { CategoriesContent } from "@/components/categories-content";
import { categories } from "@/data/categories";
import {
  SITE_OG_IMAGE,
  absoluteUrl,
  breadcrumbJsonLd,
  buildSeo,
  organizationRef,
  websiteRef,
  type JsonLd,
} from "@/lib/seo";

export const Route = createFileRoute("/categories/")({
  head: () => {
    const path = "/categories";
    const url = absoluteUrl(path);
    const title = "Website Categories — Browse Hand-Picked Sites | base31.org";
    const description =
      "Browse every base31.org category: browser games, quizzes, AI tools, design, printables, community, productivity, finance and more hand-picked websites.";
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: websiteRef(),
        about: organizationRef(),
        publisher: organizationRef(),
        inLanguage: "en",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(SITE_OG_IMAGE),
          width: 1200,
          height: 630,
        },
        mainEntity: {
          "@type": "ItemList",
          name: "Website categories on base31.org",
          numberOfItems: categories.length,
          itemListElement: categories.map((category, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: category.name,
            url: absoluteUrl(`/categories/${category.slug}`),
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Categories", path },
      ]),
    ];

    return buildSeo({ title, description, path, jsonLd });
  },
  component: CategoriesPage,
});

function CategoriesPage() {
  return <CategoriesContent showBackLink />;
}
