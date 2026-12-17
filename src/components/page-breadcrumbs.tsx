import { Link } from "@tanstack/react-router";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { CategorySlug } from "@/data/categories";
import { cn } from "@/lib/utils";

type CrumbTarget =
  | "/"
  | "/categories"
  | "/blog"
  | "/about"
  | "/privacy"
  | "/terms"
  | "/cookies"
  | "/guidelines"
  | "/disclaimer"
  | "/copyright"
  | "/accessibility"
  | "/editorial-policy"
  | "/submit";

export type Crumb =
  | { label: string }
  | { label: string; to: CrumbTarget }
  | { label: string; to: "/categories/$slug"; params: { slug: CategorySlug } }
  | { label: string; to: "/blog/$slug"; params: { slug: string } };

type LinkedCrumb = Extract<Crumb, { to: string }>;

const CRUMB_ACTIVE_OPTIONS = { exact: true, includeSearch: false };

const LINK_CLASS =
  "rounded-md transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function CrumbLink({ item }: { item: LinkedCrumb }) {
  switch (item.to) {
    case "/":
      return (
        <Link to="/" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/categories":
      return (
        <Link to="/categories" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/blog":
      return (
        <Link to="/blog" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/about":
      return (
        <Link to="/about" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/privacy":
      return (
        <Link to="/privacy" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/terms":
      return (
        <Link to="/terms" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/cookies":
      return (
        <Link to="/cookies" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/guidelines":
      return (
        <Link to="/guidelines" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/disclaimer":
      return (
        <Link to="/disclaimer" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/copyright":
      return (
        <Link to="/copyright" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/accessibility":
      return (
        <Link to="/accessibility" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/editorial-policy":
      return (
        <Link to="/editorial-policy" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/submit":
      return (
        <Link to="/submit" activeOptions={CRUMB_ACTIVE_OPTIONS} className={LINK_CLASS}>
          {item.label}
        </Link>
      );
    case "/categories/$slug":
      return (
        <Link
          to="/categories/$slug"
          params={{ slug: item.params.slug }}
          activeOptions={CRUMB_ACTIVE_OPTIONS}
          className={LINK_CLASS}
        >
          {item.label}
        </Link>
      );
    case "/blog/$slug":
      return (
        <Link
          to="/blog/$slug"
          params={{ slug: item.params.slug }}
          activeOptions={CRUMB_ACTIVE_OPTIONS}
          className={LINK_CLASS}
        >
          {item.label}
        </Link>
      );
  }
}

/** Shows the visitor where they are in the site hierarchy. The last crumb is the current page. */
export function PageBreadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <Breadcrumb className={cn("text-[13px]", className)}>
      <BreadcrumbList className="gap-1.5 sm:gap-2">
        {items.flatMap((item, index) => {
          const isLast = index === items.length - 1;
          const hasLink = "to" in item;
          const parts = [];
          if (index > 0) {
            parts.push(
              <BreadcrumbSeparator key={`separator-${index}`} className="text-muted-foreground/50">
                <span aria-hidden="true">/</span>
              </BreadcrumbSeparator>,
            );
          }
          parts.push(
            <BreadcrumbItem
              key={`${hasLink ? item.to : "current"}-${item.label}`}
              className="min-w-0"
            >
              {isLast || !hasLink ? (
                <span
                  aria-current="page"
                  className="max-w-[16rem] truncate font-medium text-foreground sm:max-w-xs"
                >
                  {item.label}
                </span>
              ) : (
                <CrumbLink item={item} />
              )}
            </BreadcrumbItem>,
          );
          return parts;
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default PageBreadcrumbs;
