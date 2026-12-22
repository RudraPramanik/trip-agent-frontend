## 1. Types and UI

- [x] 1.1 Run `npm run gen:types` after backend OpenAPI exists. Do not hand-edit generated types.
- [x] 1.2 Render hotel cards with live totals and keep sandbox labeling only when `quote_kind` is `sandbox`. Render flight cards with sourced fare, flight number, schedule, airline, and connections. Keep unknown copy when a fact is missing.
- [x] 1.3 Keep the itinerary usable when stay or flight reads are loading, empty, or fail. Missing origin still asks on the flight card. Guest trip view still works without a login wall.
