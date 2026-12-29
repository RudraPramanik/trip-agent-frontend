## MODIFIED Requirements

### Requirement: Google login is browser navigation

Login MUST start by navigating the browser to `{API origin}/api/v1/auth/google`. The system MUST NOT call that URL through the JSON gateway (`getJson` / `sendJson` / `fetch` of the OAuth start). The system MUST provide `/auth/done` (re-probe session, navigate into app) and `/auth/error` (recoverable failure copy + retry Login). The system MUST NOT show helper text that OAuth success leaves the user on the API host JSON page, including on My trips guest login and trip-detail guest claim CTAs. The system MUST NOT implement a Next rewrite that fakes the OAuth bounce.

#### Scenario: Guest clicks Login

- **WHEN** a guest activates Login
- **THEN** the browser navigates off-origin to `{API}/api/v1/auth/google` (or the API’s not-configured JSON page)

#### Scenario: Successful OAuth return

- **WHEN** the user lands on `/auth/done` after OAuth
- **THEN** the session probe runs, shows authenticated identity, and the user is navigated into the product (e.g. `/trips`)

#### Scenario: OAuth failure return

- **WHEN** the user lands on `/auth/error`
- **THEN** failure copy is shown with retry Login and a path back to guest browsing

#### Scenario: My trips guest login has no JSON-page helper

- **WHEN** a guest opens My trips and sees Login
- **THEN** helper text that login may land on the API JSON page is absent
