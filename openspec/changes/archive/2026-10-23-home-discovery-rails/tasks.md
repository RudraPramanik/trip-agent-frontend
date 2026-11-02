## 1. Editorial rails

- [x] 1.1 Add `features/home-discovery` catalog data: Stay, Flights, and Eat, four cards each. Every card has a city-scale place name of at least two characters, one line, an openly licensed image URL, a visible credit, and alt text equal to the place name. No price, rating, availability, or vendor URL.
- [x] 1.2 Build the rail UI on a light band: headings in the order Stay, Flights, Eat; each row scrolls inside itself with fixed-width cards; each card is a button; each photo is a native image with lazy loading and explicit dimensions. A failed image keeps the place name and credit and does not swap in an uncredited photo.
- [x] 1.3 Export the rails from the feature barrel. Mount them from `app/page.tsx` after the dark search stage. The page module does not call the JSON gateway, `fetch`, or Query for the rails.

## 2. Search handoff

- [x] 2.1 Read home `q` the same way `destination` and `place` are read, and pass it to `DestinationSearch` as a draft query. Leave the Explore call sites unchanged so Explore does not prefill from `q`.
- [x] 2.2 Let `SearchField` apply the draft when that value changes, including first render, and then leave typing alone until the draft changes again. Pass the draft only while no destination is selected. Keep the existing clear and select URLs (`selectHref` still writes only `destination` and `place`).
- [x] 2.3 On card activation, replace the URL with only `q` set to that card’s place name and scroll to `#destination-search`. Do not write a destination id, do not navigate to `/generate`, and do not request planner generate.

## 3. Checks

- [x] 3.1 On `/` as a guest, confirm the three rails sit under the search stage before and after a destination is selected, each card shows name, line, photo, and credit, and no card shows a price, rating, or vendor link.
- [x] 3.2 Activate a card with no destination selected and confirm the search field receives that place name and resolve uses the existing contract. Activate a card while a destination is selected and confirm `destination` and `place` leave the URL, the field is typeable, and it shows the card’s place name. Confirm the app stays on `/` and does not POST planner generate.
- [x] 3.3 At about 375 CSS pixels, confirm the page does not scroll horizontally to reach search or the rail headings, and that a card can be focused and activated from the keyboard. Confirm `/explore`, `/generate`, `/trips`, and `/trips/{id}` do not show these rails, and trip detail still has unavailable Stay and no flights section.
- [x] 3.4 Load each catalog image in the browser and replace any URL that fails. Run frontend lint on the touched files.
