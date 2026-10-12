## Purpose

Defines Wandr’s browser and document identity so tabs, bookmarks, and link previews present the product—not Next.js or Vercel scaffold defaults.

## ADDED Requirements

### Requirement: App icons identify Wandr

The system MUST serve application icons (favicon and App Router icon assets) that present a distinct Wandr mark based on a bold letter **W**. Those icons MUST NOT be the create-next-app / Next.js default favicon or Vercel brand artwork. Scaffold SVGs left under `public/` that depict Next.js or Vercel branding and are unused by the app MUST be removed so they are not mistaken for product assets.

#### Scenario: Tab icon is Wandr

- **WHEN** a visitor opens any Wandr page in a browser
- **THEN** the document icon / favicon is the Wandr W mark, not the Next.js default triangle logo

#### Scenario: Scaffold brand files are gone

- **WHEN** the shipped frontend static tree is inspected after this change
- **THEN** unused `next.svg` and `vercel.svg` (and other unused create-next-app decorative SVGs under `public/` that are not referenced by the app) are absent

### Requirement: Root metadata identifies Wandr

The root document metadata MUST identify the product as Wandr with a human-readable title and description. Open Graph and Twitter metadata MUST also name Wandr (title and description at minimum). The system MUST NOT introduce a new `NEXT_PUBLIC_*` environment variable solely for site identity. A dedicated photographic Open Graph image is NOT required for this capability.

#### Scenario: Document title is Wandr

- **WHEN** a visitor opens the home page
- **THEN** the document title identifies Wandr (not "Create Next App" or an empty/default scaffold title)

#### Scenario: Share tags name Wandr

- **WHEN** the home page HTML head is inspected
- **THEN** Open Graph and/or Twitter title and description present Wandr product identity

#### Scenario: No new site URL env var

- **WHEN** operators configure the frontend for this change
- **THEN** they are not required to set a new `NEXT_PUBLIC_SITE_URL` (or equivalent) that did not already exist in the project env contract
