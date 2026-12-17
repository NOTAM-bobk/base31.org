# base31.org Directory

A hand-picked directory of small, useful corners of the web. Built with React, TanStack Start, Tailwind CSS and a Cloudflare Worker. Deployable to Vercel or Cloudflare.

The site was built with [Lovable](https://lovable.dev).

## Features

- Discover, Rank, Categories, Games and Profile tabs with live shared votes.
- Submit flow in four steps: link, details, more info, and vote and publish.
- "Prefill with AI" on the Details step reads the submitted page's metadata and fills the name, description, collections, tags, pricing and maker. It uses Groq when `GROQ_API_KEY` is set and falls back to metadata rules without a key.
- Every published listing is also sent to base31.org. With `GITHUB_TOKEN` set, the app commits it straight to `config/submissions.json` in `NOTAM-bobk/base31` on GitHub (with retry on write conflicts) so it shows up there after the next deploy. Without a token, the base31.org Worker handles the commit instead, within its limit of 3 requests per hour.
- Community chat and newsletter signup stored in Supabase.

## Development

You need Node.js 22+ and Bun (the lockfile is `bun.lock`). Install dependencies, then start the dev server.

```sh
bun install --frozen-lockfile
bun run dev
```

Checks:

```sh
bun run build
bun run test
```

## Environment

Copy `.env.example` to `.env` and fill in what you need. See `.env.example` for the full list: Supabase chat/newsletter keys, optional `GROQ_API_KEY`, `BASE31_SUBMIT_URL`, `GITHUB_TOKEN` (recommended for guaranteed GitHub commits to base31.org's config) and optional `BASE31_GITHUB_REPO` / `BASE31_GITHUB_BRANCH`.

## Deployment

The app builds with Nitro and can be deployed to Vercel or Cloudflare. Set the same environment variables in the host dashboard. The directory Worker lives in `worker/directory-api.js`.
