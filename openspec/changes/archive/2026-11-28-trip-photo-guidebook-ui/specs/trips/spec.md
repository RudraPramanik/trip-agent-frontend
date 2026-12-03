## MODIFIED Requirements

### Requirement: A routed stop shows a credited photo or the gradient
The trip page MUST read `GET /api/v1/trips/{trip_id}/media` with credentials and an abort signal. Every routed stop card MUST contain one media slot whose size is fixed for the viewport and never depends on the media result. The slot MUST be in exactly one of three states. While the media read is pending it MUST show a loading placeholder. When the media list for that stop has a usable item it MUST show that image and its credit. In every other case it MUST show the category tile: the category gradient with its icon, labelled as a category illustration and not as a photograph of the venue. A usable item has a non-empty attribution and an `https` URL with no embedded credentials. The slot MUST fall back to the category tile when the image fails to load or when the media read fails. The page MUST NOT treat a gradient or any other stock image as a photo of that place. The page MUST NOT read a media field from `PlaceOut`. Suggested and removed rows MUST NOT look up media. Narrative text MUST still render only through the existing markdown path.

#### Scenario: Credited photo is visible
- **WHEN** trip media returns one item with an `https` URL and an attribution for a routed stop
- **THEN** that stop's slot shows the image and the credit text

#### Scenario: Empty media keeps the gradient
- **WHEN** trip media returns an empty list for a routed stop
- **THEN** that stop's slot shows the category tile and no photo credit

#### Scenario: Missing attribution is not shown as a photo
- **WHEN** trip media returns an item with a URL and a blank attribution
- **THEN** that stop's slot shows the category tile

#### Scenario: A non-https URL is not shown
- **WHEN** trip media returns an item whose URL is `http` or contains credentials
- **THEN** that stop's slot shows the category tile and the browser does not request that URL

#### Scenario: Image failure keeps the gradient
- **WHEN** the image fails to load, including after the single original-file fallback
- **THEN** that stop's slot shows the category tile

#### Scenario: Pending media reserves the same space
- **WHEN** the media read has not finished
- **THEN** each routed stop shows the loading placeholder in a slot of the same size it will have afterwards

#### Scenario: The list does not shift when media arrives
- **WHEN** the media read finishes and some stops get photos while others keep the tile
- **THEN** no stop card changes height and the scroll position of the list does not move

#### Scenario: A failed media read leaves a usable trip
- **WHEN** the media read fails or times out
- **THEN** every routed stop shows the category tile, no error toast or blocking panel appears, and the day list stays usable

## ADDED Requirements

### Requirement: Trip hero uses one credited stop photo or no photo claim
The top of the trip detail MUST show a hero area of fixed size. When at least one routed stop has a usable media item, the hero MUST show the photo of the first such stop in day and stop order, captioned with that stop's name and the credit. When none does, or while media is pending, or when the image fails, the hero MUST show a category gradient banner that makes no claim of being a photograph and no caption of a venue photo. The hero MUST NOT use a destination stock image and MUST NOT change size when media arrives.

#### Scenario: Hero shows the first credited stop photo
- **WHEN** day 1 stop 2 and day 2 stop 1 both have usable media
- **THEN** the hero shows the day 1 stop 2 photo with that stop's name and credit

#### Scenario: No usable photo keeps a banner
- **WHEN** no routed stop has a usable media item
- **THEN** the hero shows the gradient banner without a photo caption

#### Scenario: Hero image failure shows the banner
- **WHEN** the hero image fails to load
- **THEN** the hero shows the gradient banner at the same size

### Requirement: Provider images load at a standard thumbnail width
When a photo URL is a Wikimedia Commons original (host `upload.wikimedia.org`, path under `/wikipedia/commons/` and not already a thumbnail), the client MUST request Wikimedia's thumbnail for it instead of the original. The requested width MUST be the smallest of 250, 330, 500, 960, 1280, 1920 that covers the displayed size at the device pixel ratio, and MUST NOT be any other width. Tracking query parameters on the original URL MUST NOT be sent on the thumbnail request. For a file type without a raster thumbnail rule, the client MUST request the original URL unchanged. A URL on any other host MUST be requested unchanged. If a thumbnail request fails, the client MUST try the original URL once and then show the category tile. Image bytes MUST come from the provider and MUST NOT be requested through the API origin.

#### Scenario: A phone-size slot gets a small thumbnail
- **WHEN** a stop slot displays at 144 CSS pixels wide on a 2x display
- **THEN** the browser requests the 330 px Wikimedia thumbnail for that file, not the original

#### Scenario: The hero gets a larger standard width
- **WHEN** the hero displays at 720 CSS pixels wide on a 1x display
- **THEN** the browser requests the 960 px thumbnail

#### Scenario: Never a non-standard width
- **WHEN** any Wikimedia photo is displayed at any viewport width
- **THEN** every requested thumbnail width is one of the standard widths

#### Scenario: Other hosts are unchanged
- **WHEN** a usable item has an `https` URL on a host other than `upload.wikimedia.org`
- **THEN** the browser requests that URL as given

#### Scenario: Thumbnail failure falls back once
- **WHEN** the thumbnail request fails
- **THEN** the browser requests the original URL once, and if that also fails the slot shows the category tile

### Requirement: Photos load without blocking or jumping the page
Photos below the first screen MUST load lazily and decode off the main path. The hero image MUST be requested with high priority. A photo MUST fade in over its placeholder or tile rather than appear abruptly. The itinerary text, the day list, and the map MUST be usable before any photo has loaded.

#### Scenario: Off-screen photos are not requested early
- **WHEN** the trip page opens and a stop's slot is far below the first screen
- **THEN** that stop's image is not requested until it nears the viewport

#### Scenario: Text is usable before photos
- **WHEN** the media read is slow
- **THEN** stop names, times, and notes are readable and selectable while the placeholders show

### Requirement: Photo credits and alt text are honest plain text
Every photo shown MUST have a visible caption with the provider's source label and the attribution, with no hover needed: `wikimedia` as "Wikimedia Commons", `osm` as "OpenStreetMap", `opentripmap` as "OpenTripMap", and any other source shown by attribution alone. The caption and attribution MUST render as plain text and MUST NOT render as HTML. The image alt text MUST NOT state that the image is a photograph of that exact venue. A long attribution MUST be cut visually without hiding the source label, and the full text MUST remain available to assistive technology.

#### Scenario: Caption shows source and credit
- **WHEN** a Wikimedia item has attribution "Jane Doe"
- **THEN** the caption reads "Wikimedia Commons · Jane Doe" as text

#### Scenario: Markup in a credit is not rendered
- **WHEN** an attribution contains angle brackets or a script tag
- **THEN** it appears as literal text and nothing executes

#### Scenario: Alt text makes no exact-venue claim
- **WHEN** a photo is shown for a stop named "Asad Gate"
- **THEN** the alt text does not say it is a photo of Asad Gate

### Requirement: Trip media is a quiet, cached enhancement
The trip media read MUST be treated as optional. A successful result MUST be reused for a period instead of being refetched on every focus change. A failed read MUST NOT raise a toast, MUST NOT replace any part of the trip page with an error panel, and MUST NOT block the other trip reads. The read MUST keep at most one bounded retry.

#### Scenario: Focus does not refetch photos
- **WHEN** the visitor switches away from the tab and back shortly after photos loaded
- **THEN** the media read is not repeated

#### Scenario: Failure is silent
- **WHEN** the media read fails after its one retry
- **THEN** the page shows category tiles and the hero banner and no error message about photos
