# Available Eggs

## Prerequisites
- Docker
- Node

## PostgreSQL with Docker
`docker compose up -d`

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
| `egg_type` | varchar | Yes | Production type (e.g. Cage Free, Organic) |
| `egg_size` | varchar | Yes | Egg size (e.g. Large) |
| `egg_grade` | varchar | Yes | Egg grade (e.g. AA) |
| `egg_pack` | varchar | Yes | Packaging type (e.g. 12 count carton) |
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
Served under `/api/...`: Next.js route handlers live under `app/api`, so this is a framework convention 
- [x] Home page renders the form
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
- [x] Entries page lists all records (sectioned cards rather than a plain grid)
- [x] Status page with loading and error handling
- [x] Export page with a "Export CSV" download button
- [x] More than one entry can be created
- [x] Data persists across restarts (PostgreSQL via Docker, Drizzle ORM)

### Deliverables
- [x] Repo with source, GitHub Actions build
- [ ] One-command run 
- [x] README with setup and schema
- [ ] README setup/run steps, endpoint docs, and request → handler → storage diagram
- [ ] Export proof (`export.csv` or a screenshot)
- [x] At least one passing test (`npm test` — Vitest, mocked database, covers `POST /api/submit`)
- [ ] Console logs include method/path/status
