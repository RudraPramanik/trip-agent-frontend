## 1. Food filter on the places list

- [x] 1.1 Add an optional category allow-list to the places list UI. When it is omitted, every `PlaceOut.category` still renders. When it is `restaurant` and `cafe`, other categories are omitted. Rows stay read-only unless `onSelect` is passed.
- [x] 1.2 Let the Eat caller load the catalog with existing `destination_id`, `page`, and `size` only, using `size` 100, and follow `has_next` for at most 5 pages. Keep the query abortable. Leave Add stop on the current single-page request with no category allow-list.
- [x] 1.3 When Eat stops while `has_next` is still true, show that the food list is not the full catalog. Use the empty food state only when the loaded pages contain no `restaurant` or `cafe` and pagination finished. Keep the existing missing-catalog and retry states, with no invented rows.

## 2. Trip page sections

- [x] 2.1 In the trip page, replace the bottom Places block with Eat: the filtered read-only list, titled Eat, under the day timeline. Do not add a stop from an Eat row.
- [x] 2.2 Add a Stay block under Eat whose copy says stays are unavailable. No price, hotel inventory, vendor link, or new `NEXT_PUBLIC_*` value.
- [x] 2.3 Do not add a flights section. Leave `TripDetail`, the map, list-first layout, claim, delete, and day edit as they are. Guest Add stop stays disabled.

## 3. Checks

- [x] 3.1 Confirm an accessible trip still shows days and stops from the trip payload above Eat, Eat shows only restaurants and cafes, and a later catalog page’s food place is included.
- [x] 3.2 Confirm a catalog with no food places shows the empty Eat state, a failed places request can be retried, and a capped catalog does not claim the food list is complete.
- [x] 3.3 Confirm an owner can still add a non-food stop from Add stop, a guest cannot add a stop from Eat or Add stop, and Stay shows unavailable with no rate and no flights section.
