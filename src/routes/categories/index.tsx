import { createFileRoute } from "@tanstack/react-router";
import { CategoriesContent } from "@/components/categories-content";

export const Route = createFileRoute("/categories/")({
  head: () => ({
    meta: [
      { title: "Categories — base31.org" },
      {
        name: "description",
        content:
          "Browse every corner of base31.org: games, design, AI tools, directories and more.",
      },
      { property: "og:title", content: "Categories — base31.org" },
      {
        property: "og:description",
        content:
          "Browse every corner of base31.org: games, design, AI tools, directories and more.",
      },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return <CategoriesContent showBackLink />;
}
