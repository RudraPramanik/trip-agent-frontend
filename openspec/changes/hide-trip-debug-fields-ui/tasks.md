## 1. Trip header

- [x] 1.1 In `features/trips/trip-detail.tsx`, keep the Itinerary title, day count, claim, and delete. Stop rendering Search focus, Route start, preference chips, and the trip status badge. Do not invent replacement labels.
- [x] 1.2 Remove unused `trip-location-summary.ts` helpers from the trip page. Delete the module if nothing else imports it.

## 2. Helper copy

- [x] 2.1 In `features/trips/claim-trip-button.tsx`, keep Login to claim and existing claim failure copy. Remove the matching-session / FRONTEND_URL helper sentence.
- [x] 2.2 In `features/trips/trips-list.tsx`, keep the guest Login CTA. Remove the API JSON page / FRONTEND_URL bounce helper sentence and the trip status badge.
- [x] 2.3 Leave `/dev/ui` helper copy unchanged.

## 3. Docs and verify

- [x] 3.1 Update `docs/feature_ui.md` trip header and My trips lines so they no longer list preference chips or trip status.
- [x] 3.2 Verify a located trip page hides Search focus, Route start, raw preference chips, and trip status labels, still shows Itinerary title and day count, and guest claim / My trips login CTAs have no FRONTEND_URL helper sentence.
