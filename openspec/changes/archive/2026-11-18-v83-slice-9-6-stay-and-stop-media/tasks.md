## 1. Types

- [x] 1.1 Confirm guideagent OpenAPI already contains `GET /api/v1/trips/{id}/stays`, `POST /api/v1/trips/{id}/stays/{place_id}/base`, and `GET /api/v1/trips/{id}/media`. If a schema is missing, stop and do not invent a DTO.
- [x] 1.2 Run `npm run gen:types`. Do not hand-edit `types/generated/api.d.ts`.

## 2. Trip HTTP

- [x] 2.1 Add the stays GET, the confirm POST, and the trip media GET in `lib/api/trips.ts`, through the shared client, with credentials and an abort signal.
- [x] 2.2 Add query hooks in `features/trips/`. The confirm mutation does not retry. On success it invalidates the trip, GeoJSON, and stays queries.

## 3. Stay block (9.6)

- [x] 3.1 Replace the static Stay paragraph with a block that lists suggestion name, distance, "Price unknown", and "Availability unknown", and renders no booking link.
- [x] 3.2 When the list is empty or the read fails, show "Stays are unavailable." and leave the day list up. Hide the confirm control when the list is empty.
- [x] 3.3 Wire "Use as trip base" to the confirm POST. On failure, keep the loaded trip and show the error.

## 4. Stop photo or gradient (9.6)

- [x] 4.1 Add a pure helper that returns the first media item with a non-empty attribution, or the gradient. Cover it with `node --test`, plus the empty-stay copy. Add no `package.json` dependency.
- [x] 4.2 On a routed stop, show the image and the attribution as visible text. On an empty list, a missing credit, an image error, or a failed media read, keep the category gradient. Do not look up media for `suggested` or `removed` rows.

## 5. Proof

- [x] 5.1 Run the frontend test command used by this repo and confirm the new helper tests pass.
- [x] 5.2 In the browser, open a trip: empty stays still show "Stays are unavailable."; a suggestion shows unknown price and no booking link; confirm refetches the map; a stop with no media stays a gradient; a credited item shows the credit. Check the trip page still loads when the stays or media read fails.
