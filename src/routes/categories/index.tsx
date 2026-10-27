import { createFileRoute } from "@tanstack/react-router";
import { CategoriesContent } from "@/components/categories-content";

export const Route = createFileRoute("/categories/")({
  head: () => ({
    meta: [
      { title: "Categories — Newbase" },
      {
        name: "description",
        content: "Browse every corner of Newbase: games, design, AI tools, directories and more.",
      },
      { property: "og:title", content: "Categories — Newbase" },
      {
        property: "og:description",
        content: "Browse every corner of Newbase: games, design, AI tools, directories and more.",
      },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return <CategoriesContent showBackLink />;
}
