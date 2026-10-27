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
- Site entries live in `src/data/sites.ts` as name, link and description; the Discover sections render them directly and do not fetch from a backend.
- Categories and each site's category assignment live in `src/data/categories.ts`; `/categories` lists every category and `/categories/$slug` lists only that category's sites. Category pages are file routes under `src/routes/categories/`.
- Site cards are shared through `src/components/site-card.tsx`, which loads each site's favicon and shows its category chip.
- The site footer is mounted in `src/routes/__root.tsx`; its content lives in `src/components/site-footer.tsx` and the reusable scroll-reveal gradient in `src/components/ui/ruixen-gradient-footer.tsx`.
