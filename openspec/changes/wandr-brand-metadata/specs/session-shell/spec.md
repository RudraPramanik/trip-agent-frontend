## ADDED Requirements

### Requirement: Shell brand remains a text wordmark

The product header brand control MUST remain a text wordmark that reads "Wandr" and navigates to home. For this MVP the shell MUST NOT require an image logo lockup (SVG/PNG mark beside or instead of the word). The brand control MUST NOT use Next.js or Vercel scaffold artwork. Existing guest-unblocked, fetch-free shell contracts remain in force.

#### Scenario: Header brand is the Wandr word

- **WHEN** a guest loads any product page
- **THEN** the header brand control shows the text "Wandr" and navigates to home

#### Scenario: Brand does not use scaffold logos

- **WHEN** the header brand control renders
- **THEN** it does not display `next.svg`, `vercel.svg`, or the default Next.js favicon artwork as the in-app brand
