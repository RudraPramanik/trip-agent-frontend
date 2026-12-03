## RENAMED Requirements

- FROM: `### Requirement: Trip hero uses one credited stop photo or no photo claim`
- TO: `### Requirement: Trip hero shows one credited area or stop photo, or no photo claim`

## MODIFIED Requirements

### Requirement: Trip hero shows one credited area or stop photo, or no photo claim
The top of the trip detail MUST show a hero area of fixed size. The hero MUST choose its picture in this order: first the destination's area photo when it is not a stock photo; then the photo of the first routed stop, in day and stop order, that has a usable media item; then the destination's area photo when it is a stock photo; then none. An area photo MUST be captioned with the area name and the credit. A stop photo MUST be captioned with that stop's name and the credit. A stock photo MUST also carry the visible label required by the stock requirement. When there is no photo, while media is pending, or when the image fails, the hero MUST show a category gradient banner that makes no claim of being a photograph and no photo caption. The hero MUST NOT show any image that the API did not return for this trip's destination or its stops, and MUST NOT change size when media arrives. The hero MUST NOT show a lower-ranked photo and later replace it with a higher-ranked one: while the area read is pending the hero MUST NOT choose a stop photo or a stock photo, and an area stock photo MUST NOT be chosen until the trip media read has settled. A failed read counts as settled with no photo.

#### Scenario: Area photo wins over a stop photo
- **WHEN** the area read returns a Wikimedia photo and day 1 stop 2 also has usable media
- **THEN** the hero shows the area photo captioned with the area name and credit

#### Scenario: Hero shows the first credited stop photo
- **WHEN** the area read returns no items and day 1 stop 2 and day 2 stop 1 both have usable media
- **THEN** the hero shows the day 1 stop 2 photo with that stop's name and credit

#### Scenario: Real stop photo beats stock
- **WHEN** the area read returns only a stock photo and a routed stop has usable media
- **THEN** the hero shows the stop photo, not the stock photo

#### Scenario: Stock photo is the last photo choice
- **WHEN** the area read returns a stock photo and no routed stop has usable media
- **THEN** the hero shows the stock photo with the stock label

#### Scenario: No usable photo keeps a banner
- **WHEN** the area read returns no items and no routed stop has a usable media item
- **THEN** the hero shows the gradient banner without a photo caption

#### Scenario: No downgrade swap
- **WHEN** the trip media read has returned a stop photo and the area read is still pending
- **THEN** the hero keeps showing the loading banner, and when the area photo arrives it is shown, and the stop photo is never shown first

#### Scenario: Area read failure falls through
- **WHEN** the area read fails after its retry and a routed stop has usable media
- **THEN** the hero shows the stop photo and no error message appears

#### Scenario: Hero image failure shows the banner
- **WHEN** the hero image fails to load
- **THEN** the hero shows the gradient banner at the same size

### Requirement: Photo credits and alt text are honest plain text
Every photo shown MUST have a visible caption with the provider's source label and the attribution, with no hover needed: `wikimedia` as "Wikimedia Commons", `osm` as "OpenStreetMap", `opentripmap` as "OpenTripMap", and any other source shown by attribution alone. A `pexels` item has no source label because its attribution already names Pexels. The caption and attribution MUST render as plain text and MUST NOT render as HTML. The image alt text MUST NOT state that the image is a photograph of that exact venue, and an area photo's alt text MUST NOT state that it is a photograph of the destination's exact location. A stock photo's alt text MUST say it is a stock photo. A long attribution MUST be cut visually without hiding the source label, and the full text MUST remain available to assistive technology.

#### Scenario: Caption shows source and credit
- **WHEN** a Wikimedia item has attribution "Jane Doe"
- **THEN** the caption reads "Wikimedia Commons · Jane Doe" as text

#### Scenario: Stock caption has no duplicate provider name
- **WHEN** a `pexels` item has attribution "Photo by Jane Doe on Pexels"
- **THEN** the caption reads "Photo by Jane Doe on Pexels" and does not repeat "Pexels" as a separate label

#### Scenario: Markup in a credit is not rendered
- **WHEN** an attribution contains angle brackets or a script tag
- **THEN** it appears as literal text and nothing executes

#### Scenario: Alt text makes no exact-venue claim
- **WHEN** a photo is shown for a stop named "Asad Gate"
- **THEN** the alt text does not say it is a photo of Asad Gate

#### Scenario: Area alt text names the area as context only
- **WHEN** an area photo is shown for the area "Dhaka"
- **THEN** the alt text reads like "Image from Wikimedia Commons related to Dhaka" and does not say it is a photo of an exact place

#### Scenario: Stock alt text says stock
- **WHEN** a stock photo is shown for the area "Dhaka"
- **THEN** the alt text says it is a stock photo related to Dhaka

## ADDED Requirements

### Requirement: The destination area photo read is quiet, cached, and keyed by destination
The trip detail MUST read the area photo through the API client for the trip's `destination_id`, once per destination for a period instead of on every focus change, and MUST pass an abort signal so leaving the page cancels it. The read MUST be treated as optional: a failed read MUST NOT raise a toast, MUST NOT replace any part of the trip page with an error panel, MUST NOT block the trip, route, or stop media reads, and MUST keep at most one bounded retry. The read MUST NOT be sent when the trip has no destination id. The client MUST NOT invent an area name or photo when the read returns none.

#### Scenario: One read per destination
- **WHEN** the visitor opens two trips to the same destination in one session
- **THEN** the area photo read is made once

#### Scenario: Focus does not refetch
- **WHEN** the visitor leaves the tab and returns shortly after the hero loaded
- **THEN** the area read is not repeated

#### Scenario: Failure is silent
- **WHEN** the area read fails after its one retry
- **THEN** the trip page shows no photo error, and the hero uses the next choice in its order

#### Scenario: Leaving cancels the read
- **WHEN** the visitor navigates away while the area read is in flight
- **THEN** the request is aborted

### Requirement: Stock photos are labelled and never presented as the destination itself
A photo whose `source` is `pexels` MUST show a visible "Stock photo" label on the hero in addition to its credit. The caption of a stock photo MUST use the area name only as context, and the hero MUST NOT describe it as the place's own or exact photo. A stock photo MUST NOT be shown on a stop slot.

#### Scenario: Stock label on the hero
- **WHEN** the hero shows a `pexels` photo
- **THEN** a visible "Stock photo" label and the plain-text credit are shown with it

#### Scenario: No stock label on a real photo
- **WHEN** the hero shows a Wikimedia photo
- **THEN** no "Stock photo" label is shown

#### Scenario: Stock never on a stop slot
- **WHEN** a trip media item for a stop has source `pexels`
- **THEN** the stop slot shows the category tile, not that image

### Requirement: Hero loading is stable, continuous, and readable
The hero MUST keep one aspect ratio and size from first paint, so a late or failed photo never moves the page. The category gradient MUST be the base layer for the hero's whole life, with a soft shimmer while photos are pending, and a photo MUST fade in over it. The hero image MUST be requested immediately with high fetch priority, and MUST declare accurate `sizes` for the box it fills. The caption MUST sit on a scrim that keeps the text readable on a bright photo. When the visitor prefers reduced motion, the shimmer and the fade MUST NOT animate. The itinerary text, the day list, and the map MUST be usable before the hero photo has loaded.

#### Scenario: No layout shift
- **WHEN** the hero photo arrives after the page has rendered
- **THEN** the hero box keeps the same size and the content below does not move

#### Scenario: Photo fades over the gradient
- **WHEN** the hero photo finishes loading
- **THEN** it fades in over the gradient base instead of replacing it abruptly

#### Scenario: Reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** the shimmer does not animate and the photo appears without a fade

#### Scenario: Caption is readable
- **WHEN** the hero photo is bright
- **THEN** the caption text stays legible against its scrim

#### Scenario: Text before photo
- **WHEN** the area read is slow
- **THEN** the itinerary text, day list, and map are usable while the hero shows its loading banner
