## Context

See `proposal.md`. `next build` currently fails on `asChild` props in two auth pages because `components/ui/button.tsx` wraps Base UI, not Radix. Deploy target is **Vercel** (not VPS/Docker). Backend already has its own Docker CI; FE does not need a container image.

## Goals / Non-Goals

**Goals:**

- Green `npm run build` on Node 20
- GitHub Actions workflow mirroring backend's minimal CI pattern (lint + build, no deploy)
- Auth link buttons visually unchanged (ghost/outline variants)

**Non-Goals:**

- Dockerfile or container registry for FE
- Vercel project provisioning (manual dashboard step)
- API CORS/OAuth prod configuration (backend concern)
- `output: 'standalone'` (Vercel manages runtime; not needed)
- Playwright or Vitest in CI (deferred per blueprint F7)

## Decisions

### 1. Fix `asChild` → styled `Link`

**Choice:** Replace `<Button asChild><Link …>` with `<Link className={cn(buttonVariants({ variant, size }))}>`.

**Rationale:** Base UI `Button` does not support Radix `asChild`. Exporting `buttonVariants` is already available from `components/ui/button.tsx`. No new component or dependency.

**Alternative rejected:** Add `asChild` polyfill to `Button` — unnecessary complexity for two call sites.

### 2. CI placeholder API URL

**Choice:** Set `NEXT_PUBLIC_API_URL=https://api.example.com` in GitHub Actions env for the build job.

**Rationale:** `getPublicApiUrl()` throws if missing; value is baked at build time but only needs to be a valid URL for type-check/bundle. Real prod URL is set in Vercel dashboard.

### 3. No `vercel.json`

**Choice:** Rely on Vercel Next.js auto-detection.

**Rationale:** No custom headers, rewrites, or regions needed. SSE goes browser → API directly.

### 4. Workflow triggers

**Choice:** `push` + `pull_request` on `main`, same as backend `ci.yml`.

## Risks / Trade-offs

- **[Risk] CI placeholder URL diverges from prod** → Mitigation: Vercel sets real `NEXT_PUBLIC_API_URL` per environment; CI only validates compile.
- **[Risk] Preview deploys on Vercel use wrong API** → Mitigation: document setting Preview env vars in Vercel; out of scope for this change.
- **[Risk] `public/maplibre` copied at build** → Mitigation: `prebuild` script already runs via `npm run build`; no change needed.

## Migration Plan

1. Merge PR with build fix + CI workflow
2. Connect repo to Vercel (if not already)
3. Set Production env: `NEXT_PUBLIC_API_URL`, optional `NEXT_PUBLIC_MAP_STYLE_URL`
4. Assign custom domain (`app.*`) aligned with API cookie model

Rollback: revert merge; Vercel keeps previous deployment.
