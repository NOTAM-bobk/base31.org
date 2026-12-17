import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches the submit flow at /submit", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/submit");

    expect(matches.at(-1)?.routeId).toBe("/submit");
  });

  it("matches the shared directory API route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/api/directory");

    expect(matches.at(-1)?.routeId).toBe("/api/directory");
  });

  it("matches the blog, about, legal pages and category pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/blog").at(-1)?.routeId).toBe("/blog/");
    expect(router.matchRoutes("/about").at(-1)?.routeId).toBe("/about");
    expect(router.matchRoutes("/blog/why-you-vote-before-you-submit").at(-1)?.routeId).toBe(
      "/blog/$slug",
    );
    expect(router.matchRoutes("/privacy").at(-1)?.routeId).toBe("/privacy");
    expect(router.matchRoutes("/terms").at(-1)?.routeId).toBe("/terms");
    expect(router.matchRoutes("/cookies").at(-1)?.routeId).toBe("/cookies");
    expect(router.matchRoutes("/guidelines").at(-1)?.routeId).toBe("/guidelines");
    expect(router.matchRoutes("/disclaimer").at(-1)?.routeId).toBe("/disclaimer");
    expect(router.matchRoutes("/copyright").at(-1)?.routeId).toBe("/copyright");
    expect(router.matchRoutes("/accessibility").at(-1)?.routeId).toBe("/accessibility");
    expect(router.matchRoutes("/editorial-policy").at(-1)?.routeId).toBe("/editorial-policy");
    expect(router.matchRoutes("/categories/quizzes").at(-1)?.routeId).toBe("/categories/$slug");
  });

  it("serves the sitemap route at /sitemap.xml", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/sitemap.xml").at(-1)?.routeId).toBe("/sitemap.xml");
  });

  it("matches the screenshot proxy API route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/api/screenshot");

    expect(matches.at(-1)?.routeId).toBe("/api/screenshot");
  });

  it("matches the community chat API route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/api/chat");

    expect(matches.at(-1)?.routeId).toBe("/api/chat");
  });

  it("matches the newsletter API route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/api/newsletter");

    expect(matches.at(-1)?.routeId).toBe("/api/newsletter");
  });

  it("matches the prefill API route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/api/prefill");

    expect(matches.at(-1)?.routeId).toBe("/api/prefill");
  });

  it("matches the badge page and iframe embed route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/badge").at(-1)?.routeId).toBe("/badge/");
    expect(router.matchRoutes("/badge/embed").at(-1)?.routeId).toBe("/badge/embed");
  });
});
