## ADDED Requirements

### Requirement: Trip detail shows an Eat catalog under the itinerary

On an accessible trip detail page, under the day timeline, the system MUST show an Eat section drawn from `GET /api/v1/places` for that trip’s `destination_id`. The section MUST list only places whose `category` is `restaurant` or `cafe`. It MUST NOT list other categories in that section. It MUST NOT invent places, prices, or reservation state. The day timeline MUST remain above Eat and MUST still come from `TripOut`. Eat MUST be read-only: choosing a row MUST NOT add a stop. Guests who can view the trip MUST be able to see Eat without a login wall. The trip page module MUST still mount feature UI only.

The catalog request MUST use only the existing query parameters `destination_id`, `page`, and `size`, and `size` MUST be at most 100. While a successful page reports another page, the system MUST request the next page. If it stops while another page still exists, Eat MUST NOT present the filtered rows as the complete food catalog. When the fetched pages contain no `restaurant` or `cafe` place, Eat MUST show an empty state. Catalog 404, load failure, and retry MUST stay visible on Eat and MUST NOT be replaced with invented rows.

#### Scenario: Eat lists only food places

- **WHEN** a visitor opens an accessible trip and the places catalog for its destination includes restaurants, cafes, and other categories
- **THEN** the Eat section under the days shows the restaurant and cafe names and omits the other categories

#### Scenario: Eat is empty when the catalog has no food places

- **WHEN** a visitor opens an accessible trip and every fetched catalog page has no `restaurant` or `cafe` place
- **THEN** Eat shows an empty state and does not invent restaurants

#### Scenario: Eat follows catalog pages

- **WHEN** the first places page has no restaurant or cafe and a later page within the existing pagination parameters does
- **THEN** Eat includes that later restaurant or cafe

#### Scenario: Stopped pagination does not claim a complete food list

- **WHEN** Eat stops requesting pages while the last response still reports another page
- **THEN** the section does not present the filtered rows as the complete food catalog

#### Scenario: Catalog failure stays on Eat

- **WHEN** the places request fails or the destination catalog is missing
- **THEN** Eat shows the failure or missing-catalog state with a way to retry when the request failed, and it does not invent rows

#### Scenario: Day timeline stays above Eat

- **WHEN** a visitor opens an accessible trip that has days and stops
- **THEN** those days and stops still render from `TripOut` above Eat

### Requirement: Day add-stop keeps the unfiltered place catalog

The owner control that adds a stop to a day MUST keep offering places from the destination catalog without the Eat category limit. A place whose category is not `restaurant` or `cafe` MUST remain selectable there. Guest add-stop MUST stay disabled as already specified for day edit. Eat MUST NOT replace that control.

#### Scenario: Owner can still add a non-food stop

- **WHEN** an owner opens Add stop on a day and the catalog contains a place that is not a restaurant or cafe
- **THEN** that place is offered and selecting it still adds the stop for that day

#### Scenario: Guest add-stop stays disabled

- **WHEN** a guest views a day on a trip they can open
- **THEN** Add stop stays disabled and Eat does not become a way to add a stop

### Requirement: Stay slot is unavailable and does not invent lodging

Trip detail MUST show a Stay section on an accessible trip. While public frontend config has no stays partner id, Stay MUST state that stays are unavailable. It MUST NOT show prices, availability, vendor hotel names, a booking confirmation, or a link to a lodging vendor. It MUST NOT block viewing or saving the itinerary. It MUST be visible without a login wall. The system MUST NOT add a flight section on this page.

#### Scenario: Stay is explicitly unavailable

- **WHEN** a visitor opens an accessible trip and no stays partner id is configured
- **THEN** Stay says stays are unavailable and shows no rates, hotel inventory, or vendor link

#### Scenario: Itinerary does not wait on Stay

- **WHEN** a visitor opens an accessible trip with days and stops
- **THEN** the day timeline remains usable whether or not Stay has a partner

#### Scenario: No flights section

- **WHEN** a visitor opens an accessible trip
- **THEN** the page has no flights section and no flight prices
