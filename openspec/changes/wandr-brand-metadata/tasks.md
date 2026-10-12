## 1. Wandr W mark icons

- [x] 1.1 Add App Router `app/icon.svg` (bold W mark on a solid square; product-teal spirit) and replace `app/favicon.ico` so the tab no longer uses the Next.js default
- [x] 1.2 Optionally add `app/apple-icon` if a simple SVG-only favicon is insufficient for Apple touch; keep the same W mark
- [x] 1.3 Confirm zero app imports of scaffold SVGs, then delete unused `public/next.svg`, `public/vercel.svg`, `public/file.svg`, `public/globe.svg`, and `public/window.svg` (leave `public/maplibre/` untouched)

## 2. Root metadata

- [x] 2.1 Expand `export const metadata` in `app/layout.tsx` with Wandr title/description, Open Graph + Twitter title/description, and `themeColor` aligned with product chrome — no new `NEXT_PUBLIC_*` and no photographic `og:image`
- [x] 2.2 Smoke: hard-refresh the app; tab icon is the W mark; view page source / head shows Wandr title and OG/Twitter tags; header and home still show text wordmark "Wandr" only
