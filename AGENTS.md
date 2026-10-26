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
- The index controls the selected navigation item and renders the standalone Discover content only for Discover; other selections stay empty until their content is requested.
- Directory placeholders live in a reusable Discover content module and never fetch or seed sites, keeping the initial presentation independent of a backend.
