import { getCategoriesForSite, type CategorySlug } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { siteHost } from "@/lib/site-url";

export type DirectoryCategoryFilter = CategorySlug | "all";

export function normalizeDirectoryText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'")
    .toLowerCase();
}

export function filterDirectorySites(
  sites: readonly DirectorySite[],
  query: string,
  category: DirectoryCategoryFilter = "all",
): DirectorySite[] {
  const tokens = normalizeDirectoryText(query).split(/\s+/).filter(Boolean);

  return sites.filter((site) => {
    const siteCategories = getCategoriesForSite(site);
    if (category !== "all" && !siteCategories.some((item) => item.slug === category)) {
      return false;
    }
    if (tokens.length === 0) return true;

    const haystack = normalizeDirectoryText(
      [
        site.name,
        site.description,
        site.url,
        siteHost(site.url),
        ...siteCategories.map((item) => item.name),
      ].join(" "),
    );
    return tokens.every((token) => haystack.includes(token));
  });
}
