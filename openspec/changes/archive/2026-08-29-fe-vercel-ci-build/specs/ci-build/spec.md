## Purpose

Defines production build and continuous-integration requirements so the Next.js frontend can deploy to Vercel and catch regressions before merge.

## ADDED Requirements

### Requirement: Production build passes TypeScript

The frontend SHALL complete `npm run build` without TypeScript or compile errors on Node 20+.

#### Scenario: Clean production build

- **WHEN** a developer or CI runs `npm run build` with `NEXT_PUBLIC_API_URL` set to a non-empty origin
- **THEN** the command exits with code 0 and produces a Next.js production output

### Requirement: GitHub Actions CI gate

The repository SHALL run automated checks on push and pull requests to `main`: dependency install (`npm ci`), lint (`npm run lint`), and production build (`npm run build`).

#### Scenario: PR triggers CI

- **WHEN** a pull request is opened or updated against `main`
- **THEN** GitHub Actions runs lint and build jobs and reports pass/fail status

#### Scenario: CI build uses required public env

- **WHEN** CI runs `npm run build`
- **THEN** `NEXT_PUBLIC_API_URL` is set to a placeholder origin so config validation does not fail at build time

### Requirement: Vercel deploy compatibility

The frontend SHALL be deployable to Vercel without a custom Dockerfile. Build uses the default `npm run build` script (including the MapLibre `prebuild` copy step).

#### Scenario: Vercel production env

- **WHEN** Vercel builds the project for production
- **THEN** operators set `NEXT_PUBLIC_API_URL` (required) and optionally `NEXT_PUBLIC_MAP_STYLE_URL` in the Vercel project settings
