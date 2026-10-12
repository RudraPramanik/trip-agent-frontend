## Context

See proposal.md — Why. Root `app/layout.tsx` already exports `title: "Wandr"` and a short description, but `app/favicon.ico` is still the create-next-app default (~25KB). In-app brand is already the text wordmark in `session-header` and the home stage. Unused scaffold SVGs sit in `public/` and are not imported by app code. Allowed edit root: `guideagent-frontend` only. Existing FE env contract remains `NEXT_PUBLIC_API_URL` (+ optional map style) — do not invent a site URL var.

## Goals / Non-Goals

**Goals:**
- Ship a bold **W** mark as App Router icon / favicon so browser chrome shows Wandr
- Expand root Metadata (description polish, Open Graph / Twitter title+description, theme-color aligned with product tokens) without new env vars
- Keep shell/home brand as text "Wandr"
- Delete unused Next/Vercel scaffold SVGs from `public/`

**Non-Goals:**
- Full logo system, dark/light mark variants, or designer brand kit
- Image logo lockup in header or hero
- Custom photographic `og:image` / social share card art
- PWA web manifest / installability
- Backend User-Agent, email, or API branding strings
- New `NEXT_PUBLIC_*` variables

## Decisions

### 1. File-based App Router icons over metadata `icons` URLs

**Choice:** Prefer Next.js App Router convention files under `app/` — e.g. `icon.svg` (bold W) and replace `favicon.ico` (and `apple-icon` if needed for iOS home-screen). Let the framework wire `<link rel="icon">`.

**Alternatives considered:** Only `metadata.icons` pointing at `public/` paths; keep the binary `.ico` and edit pixels externally. File-based SVG is simpler to review in git and matches "bold W / SVG as icon."

### 2. Bold W mark as a simple geometric SVG

**Choice:** Hand-authored SVG: high-contrast bold **W** on a solid square (or rounded square) using product primary / foreground tokens’ spirit (calm travel teal family already in the chrome). One mark for favicon + `icon.svg`; regenerate or duplicate as `apple-icon` PNG/SVG if the framework needs a raster for Apple.

**Alternatives considered:** External designer asset (not available); emoji or multi-color illustration (overbuilt for MVP).

### 3. Metadata expansion without `metadataBase` / site URL env

**Choice:** Keep and slightly enrich the existing `metadata` export in `app/layout.tsx` (`title`, `description`, `openGraph`, `twitter`, optional `themeColor`). Do **not** add `NEXT_PUBLIC_SITE_URL`. Skip a dedicated OG image file for now (title/description identity is enough). If absolute OG URLs are awkward without `metadataBase`, ship relative/default icon links via file convention and text OG fields only.

**Alternatives considered:** Invent `NEXT_PUBLIC_SITE_URL` (rejected by FE env discipline); hardcode a production domain (wrong for local/preview).

### 4. In-app brand stays text-only

**Choice:** No header/home image mark in this change. Spec locks wordmark-only so apply does not accidentally expand into a logo component.

**Alternatives considered:** Small W beside "Wandr" in the header (deferred; user asked for tag/wordmark only).

### 5. Cleanup unused `public` scaffold SVGs

**Choice:** Delete `public/next.svg`, `public/vercel.svg`, and other unused create-next-app decorative SVGs (`file.svg`, `globe.svg`, `window.svg`) after confirming zero references. Keep `public/maplibre/` intact.

## Risks / Trade-offs

- **[Risk] Cached favicon in browsers/CDNs still shows Next** → Mitigation: new filename/convention (`icon.svg`) plus hard refresh; document in tasks smoke step.
- **[Risk] Apple touch icon looks soft if only SVG** → Mitigation: add `apple-icon` raster if smoke on iOS/Safari is poor; optional within same change.
- **[Risk] OG previews lack a hero image** → Mitigation: accepted MVP trade-off; title/description still name Wandr.
- **[Trade-off] Hand-drawn W is temporary brand** → Easy to swap the SVG later without changing metadata shape.

## Migration Plan

1. Land icon files + metadata in one FE PR.
2. Delete unused scaffold SVGs in the same PR.
3. Smoke: hard-refresh tab icon, view-source / head for title + OG tags, confirm header still shows text "Wandr".
4. Rollback: revert the PR (icons + metadata + deleted public files).

## Open Questions

None that block apply — mark style (exact stroke weight / corner radius) can be tuned during implementation without changing specs.
