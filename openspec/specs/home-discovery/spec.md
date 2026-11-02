# home-discovery Specification

## Purpose

Shows editorial Stay, Flights, and Eat photography on the home stage under destination search, and hands a chosen place name to that search without inventing a destination or a booking.

## Requirements

### Requirement: Home shows three editorial rails under search

On `/`, under the existing destination search stage, the system MUST show three sections in this order: Stay, Flights, and Eat. Each section MUST be a horizontal rail of photo cards. The rails MUST sit on a light surface under the dark search stage. The rails MUST remain visible before and after a destination is selected. Guests MUST see them without a login wall. The home page module MUST mount this UI only and MUST NOT call the JSON gateway, `fetch`, or Query hooks for the rails. `/generate`, `/explore`, `/trips`, and `/trips/{id}` MUST NOT gain these rails.

#### Scenario: Guest sees the three rails under search

- **WHEN** a guest opens `/` and has not selected a destination
- **THEN** Stay, Flights, and Eat appear under the search stage, in that order, and no login is required

#### Scenario: Rails stay after a destination is selected

- **WHEN** a visitor has selected a destination on home and the readiness gate is visible
- **THEN** the three rails remain under the search stage

#### Scenario: Other routes do not grow these rails

- **WHEN** a visitor opens generate, explore, the trip list, or a trip detail page
- **THEN** those pages do not show the home Stay, Flights, or Eat rails

### Requirement: Rail cards are credited photography without commercial claims

Each card MUST show a place name, one short line, a photograph, and a visible image credit. The photograph MUST come from the curated set for that card. The system MUST NOT invent extra cards, place names, prices, availability, star ratings, booking confirmation, or a link to a lodging, flight, or restaurant vendor. A failed image MUST leave the place name and credit visible and MUST NOT substitute an uncredited photograph. Each rail MUST contain its own cards only: Stay cards are lodging ideas, Flights cards are journey ideas, and Eat cards are food ideas.

#### Scenario: Card shows name, line, photo, and credit

- **WHEN** a visitor views a card on any of the three rails
- **THEN** the card shows that curated place name, one line, a photograph, and an image credit, and shows no price, availability, rating, or vendor link

#### Scenario: Image failure keeps the card honest

- **WHEN** a card photograph fails to load
- **THEN** the place name and credit remain visible and the card does not swap in an uncredited image

#### Scenario: Rails do not borrow each other’s cards

- **WHEN** a visitor reads the Stay, Flights, and Eat rails
- **THEN** each rail shows only the cards curated for that section

### Requirement: A card hands its place name to home search

Activating a card MUST place that card’s place name into the home destination search and MUST let the existing resolve contract run for that text. The place name MUST be at least two characters. Activation MUST NOT write a destination id, MUST NOT set a display-only place label as if a destination were already resolved, MUST NOT navigate to `/generate`, and MUST NOT request planner generate, places, lodging, or flight data. When a destination is already selected, activation MUST clear that selection (destination id and any display-only label) and restore a typeable search field before applying the card’s place name.

#### Scenario: Card prefills search before a destination is chosen

- **WHEN** a visitor activates a card and no destination is selected
- **THEN** the home search field contains that card’s place name and resolve follows the existing home search contract for that text

#### Scenario: Card clears a selected destination before prefilling

- **WHEN** a visitor activates a card while a destination is selected
- **THEN** the destination id and display-only label leave the URL, the search field is typeable, and it contains the card’s place name

#### Scenario: Card does not start a plan or a booking

- **WHEN** a visitor activates a card
- **THEN** the app stays on `/`, the network has no planner generate request, and no destination id was written by the card itself

### Requirement: Rails stay inside the viewport width

At a phone viewport of about 375 CSS pixels, the home page MUST NOT require horizontal scrolling of the page to reach search or the rail headings. A rail MAY scroll horizontally inside its own row. Keyboard users MUST be able to focus each card and activate it.

#### Scenario: Phone page does not scroll sideways

- **WHEN** a visitor opens `/` at about 375 CSS pixels wide
- **THEN** the search stage and the Stay, Flights, and Eat headings are reachable without scrolling the page horizontally

#### Scenario: Cards are keyboard reachable

- **WHEN** a visitor tabs through the home rails
- **THEN** each card can receive focus and be activated from the keyboard
