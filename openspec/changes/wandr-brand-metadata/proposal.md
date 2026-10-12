## Why

The product already says "Wandr" in the shell and page title, but the browser tab still uses the create-next-app favicon and scaffold SVGs remain under `public/`. That makes Wandr look unfinished when bookmarked, shared, or opened in a new tab. We need a minimal product identity pass: a bold **W** mark for system icons and proper site metadata, while keeping the in-app brand as a text wordmark only.

## What Changes

- Replace the default Next.js `app/favicon.ico` with a Wandr **bold W** mark (SVG icon preferred; generated favicon/apple assets as needed).
- Expand root Next.js `metadata` so the app identifies as Wandr (title, description, Open Graph / Twitter basics, theme color aligned with the product chrome).
- Keep the in-app brand as a **text wordmark** ("Wandr") in the header and home stage — no image logo lockup in this change.
- Remove unused create-next-app brand leftovers from `public/` (`next.svg`, `vercel.svg`, and other unused scaffold SVGs that are not referenced by the app).
- No new API endpoints, DTO fields, or `NEXT_PUBLIC_*` env vars.

## Capabilities

### New Capabilities
- `site-identity`: Browser/system identity for Wandr — app icons/favicon and root document metadata must present Wandr, not Next.js/Vercel defaults.

### Modified Capabilities
- `session-shell`: Clarify that the shell brand control remains a text wordmark ("Wandr" → home) for this MVP; it MUST NOT depend on Next/Vercel scaffold artwork.

## Impact

- **Package:** `guideagent-frontend` only (repo-local OpenSpec + implementation).
- **Code:** `app/layout.tsx` metadata; App Router icon files under `app/` (`favicon.ico` / `icon` / `apple-icon` as designed); optional tiny shared mark asset if reused; delete unused `public/*.svg` scaffold files.
- **Unaffected:** Auth cookies, planner SSE, trips/GeoJSON, Explore, map style, Docker/run scripts, backend.
- **Assumption:** No custom photographic Open Graph share image in this change; OG/Twitter can reuse title/description and the W mark (or omit a dedicated `og:image` until a marketing asset exists). No new site-URL env var — prefer file-based icons and metadata that does not invent `NEXT_PUBLIC_SITE_URL`.
