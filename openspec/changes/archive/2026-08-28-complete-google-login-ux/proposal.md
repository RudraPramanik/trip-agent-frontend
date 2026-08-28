## Why

Backend OAuth bounce lands on `/auth/done` and `/auth/error`. Frontend must handle those routes, re-probe session, and remove interim “JSON page” helper copy.

## What Changes

- Add `/auth/done` and `/auth/error` pages
- Remove OAuth-gap helper text from session header
- Remove Auth0 vars from `.env`
- Delta `session-shell` spec

## Capabilities

### Modified Capabilities

- `session-shell`: landing pages; remove OAuth-gap helper text requirement

## Impact

- `app/auth/done/page.tsx`, `app/auth/error/page.tsx`, `features/auth/session-header.tsx`, `docs/app/system.md`, `.env`
