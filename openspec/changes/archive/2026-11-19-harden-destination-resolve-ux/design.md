## Context

See `proposal.md` for why. Today `useDestinationResolve` uses TanStack Query `retry: 1` for all failures, so typo 404s and 429s double-hit the 20/min resolve budget. `ResolveResults` uses one generic error string. Rate-limit disable is ~2s. Hub/candidate lists key on `destination.id` while BE ambiguous geocode upserts can return the same id twice (hubs already dedupe `osm_place_id`; ambiguous does not).

## Goals / Non-Goals

**Goals:**
- Stop burning the resolve budget on automatic retries of 404/429.
- Make empty-picker failures readable (no match vs slow down).
- Eliminate duplicate React keys for resolve lists on the FE even if the API still duplicates.
- Companion BE: stop emitting duplicate destination ids from resolve ambiguous (and harden hubs if needed).

**Non-Goals:**
- Changing production default resolve limit (20/min) or Nominatim throttling.
- Adding `kind: "not_found"` to the success envelope (404 stays the not-found contract).
- Planner, readiness, or prepare behavior beyond error-copy adjacency.

## Decisions

1. **Query `retry` is a function, not a blanket `1`**  
   Return `false` for `ApiError` with status 404 or 429 / code `rate_limit_exceeded`; allow at most one retry for other failures.  
   *Alternatives:* `retry: 0` always → rejected (transient 5xx still benefits from one retry).

2. **Cool-down ≥ ~10s or `Retry-After`**  
   Parse `Retry-After` seconds when the client exposes it; else default 10_000 ms. Keep a single Sonner toast path.  
   *Alternatives:* keep 2s → rejected (users re-type into the same 429 window).

3. **404 copy without primary Retry button**  
   Show “no place matched” / edit-query guidance. Avoid a Retry that refires the same `q`.  
   *Alternatives:* keep Retry → rejected (guarantees another 404 and budget burn).

4. **FE dedupe by id (first wins)**  
   Pure helper before hubs/candidates map. Keys stay `id`.  
   *Alternatives:* `key={id-index}` only → hides duplicates but still shows twin chips; rejected as UX.

5. **BE companion in `guideagent`**  
   In ambiguous geocode loop, skip hits whose `osm_place_id` was already upserted (mirror hubs `seen`). Optionally collapse by returned destination id. Document optional local `RATE_LIMIT_DESTINATIONS_RESOLVE_REQUESTS` bump in `.env.example` only.  
   *Alternatives:* FE-only → accepted as partial; BE still preferred so Network tab stays clean.

## Risks / Trade-offs

- **[Risk] `Retry-After` not plumbed through `ApiError`** → Mitigation: fall back to 10s; extend error mapping only if header is already available cheaply.
- **[Risk] Longer disable feels stuck** → Mitigation: explicit rate-limit copy in results area.
- **[Trade-off] FE dedupe hides duplicate payload rows** → Accepted; BE fix removes root cause.

## Migration Plan

1. Ship FE PR first (safe behind no flags).
2. Ship BE dedupe + optional `.env.example` note as companion PR.
3. Rollback = revert PRs; API contract unchanged.

## Open Questions

None blocking. Exact cool-down constant (10s vs 15s) can be chosen at apply within “≥ ~10s”.
