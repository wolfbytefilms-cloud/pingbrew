# CafeSpeed

Real coffee shop Wi-Fi speed directory for **all of San Francisco** (Marina District, North Beach, Pacific Heights, Hayes Valley, SoMa, Mission) and **Pacific Beach, San Diego**.

## Architecture
- **Frontend**: Responsive split-view directory + interactive map (`public/index.html`), mobile `List | Map` toggle, light/dark mode.
- **Database**: **Netlify Database (Postgres)** — auto-provisioned via `@netlify/database` with schema & seed migration in `netlify/database/migrations/`.
  - All 34 seeded listings are real coffee shops with real addresses.
  - **Zero fake speed numbers**: speed columns start `NULL` (`0 tests`) until verified checks are submitted.
- **Screenshot Storage**: **Netlify Blobs** (`speedtest-screenshots` store), served via `/api/screenshots/*`.
- **Serverless API (`netlify/functions/`)**:
  - `GET /api/cafes` · `POST /api/cafes`
  - `GET /api/cafes/:id`
  - `POST /api/checks` (atomic Postgres transaction + optional Blobs screenshot upload + privacy-first initials attribution)
  - `GET /api/screenshots/*`
  - `GET /api/speedtest/ping` · `GET /api/speedtest/download` · `POST /api/speedtest/upload` (real browser throughput & latency test)
- **Privacy**: Contributor emails are stored strictly in `contributor_email_private` and never returned by any public endpoint. Public display shows initials only (e.g., `K.W.`) or `Anonymous`.
- **Future Google Maps hook**: Set `window.CAFESPEED_CONFIG.googleMapsApiKey` to swap in live Google Maps JavaScript + Places API.
