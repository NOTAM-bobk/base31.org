<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

## Structure

- The navigation is one shared component (`src/components/ui/top-nav-bar.tsx`) pinned to the top of the page; its options live in a single list there, so page-level changes to the menu happen in that one place.
- The index controls the selected navigation item and renders Discover, Rank, Categories and Games inline, keeping the shared nav visible for every tab.
- A three-dot button at the end of the top nav opens a right side sheet (`Sheet` from `src/components/ui/sheet.tsx`) with Search, Blog, Submit a site and About us. Search calls `onSearch` in `src/routes/index.tsx`, which switches to Discover and increments `searchRequest`; `SiteDirectory` then scrolls to the All sites search field and focuses it. About us lives at `/about` (`src/routes/about.tsx`) with breadcrumbs.
- Built-in site entries live in `src/data/sites.ts` as name, link and description. Votes and user submissions are shared through the Cloudflare Worker in `worker/directory-api.js` (Durable Object storage, deployed at `https://newbase-api.mathclass.uk`). The app talks to it only through the same-origin route `src/routes/api/directory.ts` and server proxy `src/lib/directory-api.server.ts`; the client store is `src/lib/directory-store.ts`. The Worker URL can be overridden with `NEWBASE_API_URL`.
- Categories and each site's category assignment live in `src/data/categories.ts`; `/categories` lists every category and `/categories/$slug` lists sites in that category. Category pages are file routes under `src/routes/categories/`. Each category needs a matching entry in `src/components/category-visuals.ts` and in the Worker's `CATEGORY_SLUGS` list.
- A site can belong to 1–3 categories (`MAX_CATEGORIES_PER_SITE`). The first category is the primary one shown on cards; the rest are stored in `categories` alongside the legacy `category` field. Submissions send both fields, and `worker/directory-api.js` accepts both. Redeploy the Worker after changing its category rules so multi-category data persists in production.
- Category visuals share one neutral tile style with a red dot accent; do not add per-category rainbow gradients. The site palette is warm neutral paper/ink with one signal-red brand token (`--brand` in `src/styles.css`).
- Breadcrumbs come from `src/components/page-breadcrumbs.tsx` and sit at the top of category pages, blog pages, legal pages and the submit flow.
- Submitting a site requires the visitor to vote for at least 3 other sites first (`VOTES_REQUIRED_BEFORE_SUBMIT` in `src/lib/submission-fields.ts`, mirrored in `worker/directory-api.js`). Submissions also collect maker, contact email (private, never returned by the API), pricing and 2–5 tags.
- Blog posts live in `src/data/blog.ts` and render at `/blog` and `/blog/$slug`. Legal documents live in `src/data/legal.ts` and render through `src/components/legal-page.tsx` at `/privacy`, `/terms`, `/cookies` and `/guidelines`.
- Site cards are shared through `src/components/site-card.tsx`. Each live card shows a live screenshot of the site's homepage, its favicon, vote and copy-link buttons, its primary category (plus `+N` when it has more), and pricing and tags when the listing has them. When a screenshot fails, the cover falls back to a neutral panel with the site name and a "Preview unavailable" badge.
- Horizontal card rows use `src/components/swipe-carousel.tsx`. It is a controlled one-slide carousel: pointer drags are clamped to one slide, always settle on an adjacent slide, and arrow buttons step one slide at a time. Use it for new carousels instead of raw scroll-snap rows.
- Discover includes a Netflix-style Top 10 row (`TopTen` in `src/components/discover-content.tsx`) ordered by `rankSites`, with outlined rank numerals beside each card.
- The "All sites" list on Discover lives in `src/components/site-directory.tsx`. Keep its search and category matching in `filterDirectorySites` inside `src/lib/directory-filter.ts`, so every directory surface uses the same rules. It shows 7 sites first and adds 10 more on each Load more click; changing the search or category resets the list to the first 7.
- Remote images (site favicons and hero avatars) load through the same-origin cached proxy route `src/routes/api/image.ts`; URL helpers live in `src/lib/image-proxy.ts` and the caching/allowlist logic lives in `src/lib/image-proxy.server.ts`. Add new remote image hosts to the allowlist there.
- Site screenshots load through the same-origin cached proxy route `src/routes/api/screenshot.ts`, backed by `src/lib/screenshot-proxy.server.ts`. It captures 960×540 JPEGs with Thum.io, checks DNS with Cloudflare DoH so dead domains return an error for the card fallback, and caches successes while negative-caching failures for five minutes.
- Scroll reveals use `amount: "some"` (or no reveal for very tall lists) so tall sections still appear on mobile; all motion respects `prefers-reduced-motion`.
- The site footer in `src/components/site-footer.tsx` (mounted in `src/routes/__root.tsx`) has a newsletter signup (`src/components/newsletter-form.tsx`), a live launch counter (`src/components/launch-timer.tsx`, launch time in `src/lib/launch-time.ts`) and the legal links. Newsletter signups post to `src/routes/api/newsletter.ts` → `src/lib/newsletter.server.ts`, which stores emails in the Supabase table `public.newbase_newsletter_subscribers` using the same `SUPABASE_URL` and `SUPABASE_ANON_KEY` as the chat. Shared validation lives in `src/lib/newsletter-rules.ts`.
- The Games tab (`src/components/games-content.tsx`) has a working Bored button that opens a random site from `useAllSites()` in a new tab. Below the games is the community chat (`src/components/community-chat.tsx`). It reads and posts through the same-origin route `src/routes/api/chat.ts` and server module `src/lib/chat.server.ts`, which stores messages in the Supabase table `public.newbase_games_chat` using `SUPABASE_URL` and `SUPABASE_ANON_KEY` (publishable or anon key, never a service key). Shared limits and validation live in `src/lib/chat-rules.ts`.
- The Discover hero pill reads "Trusted by thousands" and the hero has one call to action, Submit your site.
