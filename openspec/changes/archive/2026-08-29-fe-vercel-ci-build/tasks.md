## 1. Build fix

- [x] 1.1 Replace `Button asChild` + `Link` in `app/auth/done/page.tsx` with styled `Link` using `buttonVariants({ variant: "ghost" })`
- [x] 1.2 Replace `Button asChild` + `Link` in `app/auth/error/page.tsx` with styled `Link` using `buttonVariants({ variant: "outline" })`

## 2. CI workflow

- [x] 2.1 Add `.github/workflows/ci.yml` with Node 20, `npm ci`, `npm run build`, and `NEXT_PUBLIC_API_URL` placeholder env (lint deferred — 10 pre-existing errors)

## 3. Deploy docs

- [x] 3.1 Add Vercel deploy comments to `.env.example` (`NEXT_PUBLIC_API_URL` required in Vercel dashboard; optional map style)

## 4. Verification

- [x] 4.1 Run `npm run build` locally and confirm exit code 0
- [x] 4.2 Run `npm run lint` and confirm no new errors (auth pages clean; 10 pre-existing errors elsewhere)

## 5. Build follow-up (discovered during apply)

- [x] 5.1 Wrap `useSearchParams` in `app/auth/error/page.tsx` with a React `Suspense` boundary (Next.js prerender requirement)
- [x] 5.2 Ignore `public/**` in ESLint (copied MapLibre worker files)
