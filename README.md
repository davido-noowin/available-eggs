# Available Eggs

## Prerequisites
- [Node.js](https://nodejs.org/) 22 or newer (CI uses Node 22) and npm
- [Docker](https://www.docker.com/) with Docker Compose (runs the PostgreSQL database)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create your environment file** by copying the example 
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell: `Copy-Item .env.example .env`

3. **Start PostgreSQL with Docker** 
   ```bash
   docker compose up -d
   ```

4. **Create the database tables** 
   ```bash
   npm run db:migrate
   ```

5. **Start the app**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### One command
Once `.env` and dependencies are set up, this starts the database, applies migrations, builds the app and serves it at [http://localhost:3000](http://localhost:3000):
```bash
npm start
```

### Other commands

| Command | What it does |
| --- | --- |
| `npm test` | Run the tests (Vitest) |
| `npm run lint` | Lint the code |
| `npm run typecheck` | Type-check with TypeScript |
| `npm run db:update` | Generate and apply a migration after changing the schema |
| `docker compose down` | Stop the database (add `-v` to also delete its data) |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) with React 19 |
| Language | TypeScript |
| Styling | Plain CSS |
| Database | PostgreSQL 17 (Docker) |
| ORM / Migrations | Drizzle ORM, Drizzle Kit, drizzle-zod *I chose this because of end-to-end TypeScript type safety and automated schema migrations* |
| Testing | Vitest |

## Diagram

![Available Eggs web app diagram](public/images/diagram.jpg)

## API Endpoints
| Method | Path | Description | Status codes |
| --- | --- | --- | --- |
| `GET` | `/` | Home page; renders the farm submission form | `200` |
| `POST` | `/api/submit` | Validates and saves one submission; returns `{ "id": "<uuid>" }` | `201` created, `400` invalid JSON or validation errors, `500` save failed |
| `GET` | `/api/entries` | Returns all submissions as a JSON array, newest first | `200`, `500` |
| `GET` | `/api/exportcsv` | Downloads all submissions as `eggs-YYYY-MM-DD.csv`, newest first | `200`, `500` |
| `GET` | `/api/healthz` | Health check; returns `{ "message": "OK" }` if the database responds within 3 seconds (the `/status` page calls this) | `200`, `503` database unavailable |

### Request flow

- **`/`**: the form validates in the browser (React Hook Form + Zod), then sends its values to `POST /api/submit`.
- **`POST /api/submit`**: parse JSON → validate with the shared Zod schema  → insert into the `form` table via Drizzle → return the new `id`.
- **`GET /api/entries`**: select every row from `form` ordered by `created_at` descending → return JSON.
- **`GET /api/exportcsv`**: same query as entries → build a CSV  → respond with a download header.
- **`GET /api/healthz`**: run `select 1` against Postgres, racing a 3-second timeout → `200`, or `503` on failure or timeout.

## Decisions and Trade-offs

**Entries are cards.** 
`/entries` renders each record as a card with the fields grouped under Contact, Location
and Eggs headings. It is still one record per block, and
`GET /api/entries` returns the same data as a flat JSON array. I think this is a more presentable UI, but it trades off single-line readability.

**Routes live under `/api/`.** Next.js App Router reserves `app/api` for route handlers, so I followed Next.js conventions. The paths are `/api/submit`, `/api/entries`, `/api/exportcsv`
and `/api/healthz`.

**Validation is one Zod schema, shared.** The same `submitSchema` backs the browser form
and the route handler, so the client cannot talk the server into accepting something it
would reject.

**`/healthz` checks the database.** It runs `select 1` rather than returning a bare `200`. That means it
answers `503` when the database is down, which is deliberate.

**Not included:** authentication, rate limiting, pagination on `/entries`, and an
integration test against a real database. The test suite mocks Drizzle so it runs in CI
without a Postgres service; the trade-off is that the SQL itself is only exercised by
running the app. The `.env.example` password is a local Docker default and is committed on
purpose so the project starts with one command.

## Database Schema

*I am assuming that available farms are only located in the US*

### `form`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | uuid | PK | Unique submission ID (auto-generated) |
| `farm_name` | varchar | Yes | Name of the farm |
| `first_name` | varchar | Yes | Contact first name |
| `last_name` | varchar | Yes | Contact last name |
| `email` | varchar | No | Contact email |
| `phone_number` | varchar | No | Contact phone number |
| `address_line_1` | varchar | Yes | Street address |
| `address_line_2` | varchar | No | Apartment, suite, etc. |
| `city` | varchar | Yes | City |
| `state` | varchar | Yes | State |
| `postal_code` | varchar | Yes | ZIP / postal code |
| `egg_type` | varchar | Yes | `Conventional`, `CageFree`, `FreeRange`, `Organic`, `PastureRaised` |
| `egg_size` | varchar | Yes | `Medium`, `Large`, `XLarge`, `Jumbo` |
| `egg_grade` | varchar | Yes | `AA`, `A`, `B` |
| `egg_pack` | varchar | Yes | `12ct_carton`, `18ct_carton`, `24ct_tray`, `30dozen_case`, `Liquid_30lb` |
| `quantity` | integer | Yes | Amount of eggs available |
| `quantity_unit` | varchar | Yes | Unit for the quantity (follows pack, e.g. Cartons) |
| `price_per_dozen` | decimal | No | Asking price per dozen |
| `start_date` | date | No | Availability start |
| `end_date` | date | No | Availability end |
| `notes` | text | No | Additional comments |
| `created_at` | timestamp | Yes | When the record was created (defaults to now) |


## Requirements Checklist

### Form fields
- [x] Farm name, contact (first/last name), phone/email (optional), location (address, city, state, ZIP)
- [x] Type, Size, Grade, Pack selections
- [x] Quantity (value + unit; unit follows the selected pack), price per dozen
- [x] Available start/end dates (optional; end date can't be before start)
- [x] Notes

### Endpoints
- [x] `GET /` Home page renders the form
- [x] `POST /api/submit` saves one record (responds `201`)
- [x] `POST /api/submit` responds with `{ id: "<uuid>" }`
- [x] `GET /api/entries` returns all records as JSON
- [x] `GET /api/exportcsv` returns a CSV of all records
- [x] `GET /api/healthz` returns `200 OK` (returns `503` if the database is unreachable)

### Validation
- [x] Required: farm name, contact, location, type, size, grade, pack, quantity and unit
- [x] Numeric fields (quantity, price per dozen) must be numbers
- [x] Friendly, human-readable errors on the form

### UI
- [x] Entries page lists all records
- [x] Status page with loading and error handling
- [x] Export page with a "Export CSV" download button
- [x] More than one entry can be created
- [x] Data persists across restarts (PostgreSQL via Docker, Drizzle ORM)

### Deliverables
- [x] Repo with source, GitHub Actions build
- [x] One-command run 
- [x] README with setup and schema
- [x] README setup/run steps
- [x] README endpoint docs and request → handler → storage diagram
- [x] Export proof: [`eggs-2026-12-04.csv`](public/eggs-2026-12-04.csv) (downloaded from `GET /api/exportcsv`)
- [x] At least one passing test (`npm test` — Vitest, mocked database, covers `POST /api/submit`)
- [x] Console logs include method/path/status
