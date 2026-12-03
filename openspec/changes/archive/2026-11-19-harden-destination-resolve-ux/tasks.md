## 1. Resolve query and rate-limit UX

- [x] 1.1 Update `useDestinationResolve` so Query `retry` skips HTTP 404 and 429 / `rate_limit_exceeded`, and keeps at most one retry for other failures.
- [x] 1.2 Expose typed failure kind (not-found vs rate-limited vs other) from the resolve hook for the results UI.
- [x] 1.3 In `destination-search`, on 429 disable the search control for `Retry-After` seconds when available, else ≥ ~10s; keep a single existing toast path.

## 2. Results copy and unique keys

- [x] 2.1 Update `ResolveResults` error UI: distinct copy for 404 vs 429; no primary Retry that refires the same failing `q` on 404; keep Retry for network/5xx.
- [x] 2.2 Add a pure `uniqByDestinationId` (or equivalent) helper and apply it to hubs and ambiguous candidates before render; keep `key={id}`.
- [x] 2.3 Add unit tests for dedupe and for retry/classification helpers (`node --test`).

## 3. Docs

- [x] 3.1 Note resolve 404 vs 429 UX and no-auto-retry in `docs/frontendGuide.md` and/or `docs/app/system.md` where resolve is documented.

## 4. Companion BE (guideagent)

- [x] 4.1 In `DestinationService.resolve` ambiguous geocode path, dedupe by `osm_place_id` (and/or destination id after upsert) before returning candidates — same spirit as hubs `seen`.
- [x] 4.2 Add/adjust a backend test that two geocode hits collapsing to one destination yield a single candidate.
- [x] 4.3 Optionally document a local-only higher `RATE_LIMIT_DESTINATIONS_RESOLVE_REQUESTS` in `.env.example` without changing production defaults.
