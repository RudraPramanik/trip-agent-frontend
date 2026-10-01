## ADDED Requirements

### Requirement: Explore may use a denser full-bleed layout

The shared product visual system MUST still apply to `/explore` (tokens, typography, modular page mounts). Explore MAY use a denser, more full-bleed layout than Home / Generate / Trips list (reduced page padding, feed-first composition) so the place feed can dominate. Explore MUST remain guest-reachable and MUST NOT become a chat workspace, social network, or booking marketplace. The explore page module MUST still mount feature barrels only and MUST NOT call the JSON gateway, `fetch`, or Query hooks directly.

#### Scenario: Explore stays modular under immersive layout

- **WHEN** `/explore` renders the immersive feed layout
- **THEN** the page module does not call the JSON gateway, `fetch`, or Query hooks directly

#### Scenario: Explore remains guest-reachable

- **WHEN** a guest opens `/explore`
- **THEN** the immersive layout loads without a login wall
