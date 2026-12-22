## MODIFIED Requirements

### Requirement: Stay slot is unavailable and does not invent lodging

Trip detail MUST show a Stay section on an accessible trip. While stay stretches are empty or unavailable, Stay MUST keep the existing suggestion list or the unavailable copy. It MUST NOT show prices, availability invented by the client, a booking confirmation, or a link to a lodging vendor. It MUST NOT block viewing or saving the itinerary. It MUST be visible without a login wall. When the flight-plan read is available, the page MUST show that planned flight. When the flight-plan read is unavailable or fails, the page MUST omit the flight and MUST NOT invent a fare or flight number.

#### Scenario: Stay is explicitly unavailable

- **WHEN** a visitor opens an accessible trip and no stays partner id is configured
- **THEN** Stay says stays are unavailable and shows no rates, hotel inventory, or vendor link

#### Scenario: Itinerary does not wait on Stay

- **WHEN** a visitor opens an accessible trip with days and stops
- **THEN** the day timeline remains usable whether or not Stay has a partner

#### Scenario: No flights section

- **WHEN** a visitor opens an accessible trip whose flight-plan read is unavailable or fails
- **THEN** the page has no invented flight prices and no booking confirmation
