## ADDED Requirements

### Requirement: Stay block lists suggestions or the current empty copy
The trip page Stay block MUST read `GET /api/v1/trips/{trip_id}/stays` with credentials and an abort signal. Each suggestion MUST show its name, its distance, the words for unknown price, and the words for unknown availability. The block MUST NOT render a price, a rating, or a booking link. When the list is empty, or the read fails, the block MUST show the copy "Stays are unavailable." and MUST leave the day list usable. A suggestion MUST NOT be drawn as a map marker and MUST NOT be added to the route except through the existing add-stop control. Guide-agent rows with `stop_status` `suggested` MUST stay on their existing suggestion list.

#### Scenario: Suggestions render without a booking link
- **WHEN** the stays read returns one suggestion
- **THEN** the Stay block shows that name, a distance, unknown price, and unknown availability, and it shows no booking link

#### Scenario: Empty stays keep today's copy
- **WHEN** the stays read returns an empty list
- **THEN** the Stay block shows "Stays are unavailable."

#### Scenario: A failed stays read does not blank the trip
- **WHEN** the stays read fails
- **THEN** the day list remains and the Stay block shows "Stays are unavailable."

### Requirement: Use as trip base confirms one suggestion
When the stays list is non-empty, each suggestion MUST offer a control that posts `POST /api/v1/trips/{trip_id}/stays/{place_id}/base` with credentials and an abort signal. The control MUST be absent when the list is empty. On success the page MUST refetch the trip and its GeoJSON. On failure the page MUST show the error and MUST keep the trip that was already loaded. The control MUST NOT call generate.

#### Scenario: Confirm refetches the trip
- **WHEN** the visitor uses the control and the post succeeds
- **THEN** the client refetches `GET /api/v1/trips/{trip_id}` and the trip GeoJSON

#### Scenario: Confirm failure keeps the current trip
- **WHEN** the confirm post fails
- **THEN** the loaded trip stays on screen and the error is visible

### Requirement: A routed stop shows a credited photo or the gradient
The trip page MUST read `GET /api/v1/trips/{trip_id}/media` with credentials and an abort signal. For a routed stop whose media list has an item with a non-empty attribution, the stop MUST show that image URL and the attribution as visible text. When the list is empty, the attribution is missing, the image fails to load, or the media read fails, the stop MUST keep the existing non-photo gradient. The page MUST NOT treat a gradient or any other stock image as a photo of that place. The page MUST NOT read a media field from `PlaceOut`. Narrative text MUST still render only through the existing markdown path.

#### Scenario: Credited photo is visible
- **WHEN** trip media returns one item with a URL and an attribution for a routed stop
- **THEN** that stop shows the image and the attribution text

#### Scenario: Empty media keeps the gradient
- **WHEN** trip media returns an empty list for a routed stop
- **THEN** that stop shows the non-photo gradient and no photo credit

#### Scenario: Image failure keeps the gradient
- **WHEN** the image URL fails to load
- **THEN** that stop shows the non-photo gradient

### Requirement: New wire types come from OpenAPI
The stays and media types MUST come from `types/generated/api.d.ts` after `npm run gen:types`. The generated file MUST NOT be hand-edited. The trip page MUST NOT send a field that OpenAPI does not define.

#### Scenario: Types are generated
- **WHEN** the OpenAPI document includes the stays and media schemas
- **THEN** the client types for those payloads are the generated types
