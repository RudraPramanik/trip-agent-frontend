## MODIFIED Requirements

### Requirement: Resolve is debounced and rate-limit aware

The system MUST debounce the value used for resolve so rapid typing does not send one request per keystroke (about 300ms of stability). The resolve query MUST NOT automatically retry when the failure is HTTP 404 or HTTP 429 / API code `rate_limit_exceeded`. On HTTP 429 or `rate_limit_exceeded`, the existing query-error toast MUST appear, the results area MUST show rate-limit copy (not the generic resolve-failure copy), and the search control MUST be disabled for a bounded cool-down: prefer the response `Retry-After` value when present and valid, otherwise at least about 10 seconds (not the previous ~2 second flash). The system MUST NOT add a second custom toast stack for this case. On HTTP 404, the results area MUST show that no place matched the query and MUST NOT offer a retry control that immediately re-fires the same failing `q` as the primary action; the visitor MAY edit the query instead. Network or 5xx failures MUST use the existing error toast and the results area MUST show error plus retry, not an infinite spinner. Those non-404/429 failures MAY keep at most one automatic retry.

#### Scenario: Rapid typing

- **WHEN** the visitor types several characters faster than the debounce window
- **THEN** the number of resolve requests is visibly lower than the number of keystrokes

#### Scenario: Resolve rate limited

- **WHEN** resolve returns 429 or `rate_limit_exceeded`
- **THEN** an error toast is shown, the results area shows rate-limit copy, the search input is disabled for the cool-down window, and the client does not automatically re-request that same resolve

#### Scenario: Resolve not found

- **WHEN** resolve returns HTTP 404 for a typed query
- **THEN** the results area shows that no place matched, the client does not automatically retry that query, and the copy is distinct from the rate-limit message

#### Scenario: Resolve network or 5xx

- **WHEN** resolve fails with a network error or 5xx after the allowed retry
- **THEN** an error toast is shown and the results area offers retry instead of spinning forever

## ADDED Requirements

### Requirement: Hub and candidate lists render unique destination ids

When resolve returns `kind` `hubs` or `kind` `ambiguous`, the UI MUST render at most one row or chip per destination `id`. If the payload contains duplicate ids, the client MUST keep the first occurrence and drop later duplicates before mapping to React list keys. List keys MUST remain unique across the rendered children.

#### Scenario: Duplicate candidate ids do not warn

- **WHEN** resolve returns two ambiguous candidates with the same `id`
- **THEN** the UI shows a single selectable row for that id and does not render two list children with the same key

#### Scenario: Distinct hubs stay distinct

- **WHEN** resolve returns hubs with different ids
- **THEN** each hub remains selectable and visible
