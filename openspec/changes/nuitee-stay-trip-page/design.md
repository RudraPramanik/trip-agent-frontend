## Context

See proposal.md. Backend OpenAPI now owns `photo_url`, `star_rating`, `price_total`, `price_currency`, and `quote_kind` on `LodgingSuggestionOut`.

## Goals / Non-Goals

**Goals:**
- Hotel cards from generated types.
- Honest missing price and photo treatment.

**Non-Goals:**
- Booking, invented totals, stay map markers.

## Decisions

### 1. Types come from OpenAPI
Run `npm run gen:types`. Do not hand-edit generated types.

### 2. One card renderer for stretch and list
A shared stay card shows name, optional HTTPS photo, optional star rating, and either a sourced total or "Price unknown". Sandbox quotes say so.

### 3. Confirm stays tied to place_id
Show "Use as trip base" only when `place_id` is present.

## Risks / Trade-offs

- [Third-party photo fails] → Keep the name and facts; hide the broken image.
