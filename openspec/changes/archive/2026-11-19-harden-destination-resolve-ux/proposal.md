## Why

Home destination resolve currently retries failed queries (including 404 and 429), shows the same generic error for “no match” and “too many requests,” and can render duplicate React keys when the API returns the same destination id twice in hubs/candidates. Operators and guests then see empty pickers, burned rate budgets, and console warnings even when places exist.

## What Changes

- Stop automatic Query retries on resolve HTTP 404 and 429 / `rate_limit_exceeded` (and do not treat those as “allowed retry” paths).
- Distinguish results-area copy: 404 → no place matched; 429 → too many searches / wait; keep toast for 429 without a second toast stack.
- Lengthen search-control disable on 429 (use `Retry-After` when present; otherwise a bounded wait longer than today’s ~2s).
- Dedupe hubs and ambiguous candidates by destination `id` before rendering so React keys stay unique.
- **Companion BE (guideagent PR on apply):** dedupe resolve ambiguous (and hubs if needed) by `osm_place_id` / destination id before return; optional `.env.example` note that local resolve may raise `RATE_LIMIT_DESTINATIONS_RESOLVE_REQUESTS` for interactive typing — production defaults unchanged.
- **Not in scope:** raising production rate limits; changing Nominatim policy; inventing `kind: not_found` success envelopes; planner generate changes.

## Capabilities

### New Capabilities

_(none)_

### Modified Capabilities

- `destinations`: Tighten resolve error/retry/rate-limit UX; require unique destination ids in rendered hub/candidate lists.

## Impact

- **FE:** `use-destination-resolve`, `resolve-results`, `destination-search` (and shared rate-limit helpers if present); short note in `docs/frontendGuide.md` / `docs/app/system.md` if they document resolve errors.
- **BE (companion):** `DestinationService.resolve` ambiguous path (and hub list if duplicates still possible); tests for unique candidate ids; optional `.env.example` comment only.
- **Unchanged:** resolve success shapes (`destination` | `hubs` | `ambiguous`), debounce ~300ms, readiness/prepare/generate contracts, production default 20/min resolve cap.
