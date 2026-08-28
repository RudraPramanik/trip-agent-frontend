## Why

Production deploy to Vercel fails because `next build` does not pass TypeScript checking (`Button` uses Base UI, not Radix — `asChild` is invalid on two auth pages). There is also no GitHub Actions gate to catch build failures before merge. We need a green production build and a minimal CI workflow aligned with Vercel (no Docker for FE).

## What Changes

- Fix `asChild` usage on auth pages (`app/auth/done`, `app/auth/error`) by styling `Link` with `buttonVariants` instead of Radix-style composition.
- Add `.github/workflows/ci.yml` running `npm ci`, `lint`, and `build` on push/PR to `main`.
- Document Vercel deploy env requirements in `.env.example` comments (no new secrets).
- Verify `npm run build` passes locally with CI-placeholder `NEXT_PUBLIC_API_URL`.

## Capabilities

### New Capabilities

- `ci-build`: Production build and GitHub Actions CI requirements for the Next.js frontend (Vercel deploy target).

### Modified Capabilities

<!-- None — auth page links behave the same; only implementation pattern changes. -->

## Impact

- `app/auth/done/page.tsx`, `app/auth/error/page.tsx` — link button styling
- `.github/workflows/ci.yml` — new file
- `.env.example` — deploy notes
- No API, dependency, or cookie-model changes
