## MODIFIED Requirements

### Requirement: Guests can compose on generate without a login wall

The system MUST provide a compose surface at `/generate`. Guests MUST be able to open it (no required-auth wrapper). `destination_id` MUST come from the `destination` query parameter already written by home selection, and the visible compose surface MUST NOT show that id. When the URL carries the display-only place label written at selection, compose MUST show that label. When the label is absent, compose MUST NOT substitute the destination id. The compose payload MUST match generated `PlanRequest`: required `destination_id` and `raw_input`, optional `days`, `base_lat`, `base_lng`, and `accommodation_label`. The form MUST still collect `raw_input`, `days`, and `accommodation_label`. The form MUST NOT collect `base_lat` or `base_lng`; those fields MUST be submitted unset. The system MUST NOT invent extra fields.

#### Scenario: Guest opens compose with a destination

- **WHEN** a guest opens `/generate?destination=` with a non-empty destination id
- **THEN** the compose form is shown, that destination id is submitted without the visitor retyping it, and the id is not visible on the form

#### Scenario: Place label is shown when selection carried one

- **WHEN** a guest opens compose and the URL includes the display-only place label from selection
- **THEN** the form shows that label and still does not show the destination id

#### Scenario: Generate is not login-gated

- **WHEN** a guest opens `/generate` while unauthenticated
- **THEN** the page loads without a login wall

#### Scenario: Base coordinates are omitted

- **WHEN** a guest submits a valid compose form
- **THEN** the `PlanRequest` sends `base_lat` and `base_lng` unset and includes `destination_id` and the trimmed `raw_input`
