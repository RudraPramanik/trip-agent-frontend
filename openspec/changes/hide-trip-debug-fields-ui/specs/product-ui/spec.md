## MODIFIED Requirements

### Requirement: Trip list cards do not invent trip identity

Authenticated trip list items MUST still come from paginated `TripOut` and MAY be presented as cards (days, delete). The system MUST NOT show trip status labels from the API, including `failed` or `complete`, on those cards. The system MUST NOT invent a trip title, destination display name, or cover photo from fields OpenAPI does not define on `TripOut`. Guest or 401 list MUST still show a login CTA and MUST NOT invent a guest list.

#### Scenario: List cards use only trip fields

- **WHEN** an authenticated viewer opens `/trips` and the API returns items
- **THEN** each row/card shows data present on those `TripOut` objects (such as days) and does not display a fabricated destination name or a trip status label such as `failed` or `complete`

#### Scenario: Guest list still has no fake trips

- **WHEN** a guest opens `/trips`
- **THEN** a login CTA is shown and no anonymous trip cards are invented
