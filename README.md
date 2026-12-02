# Available Eggs

## Prerequisites
- Docker
- Node

## PostgreSQL with Docker
`docker compose up -d`

## Database Schema
*I am assuming that available farms are only located in the US*

![Form table schema](public/images/db_schema01.jpg)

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
| `egg_size` | varchar | Yes | Egg size (e.g. large) |
| `egg_grade` | varchar | Yes | Egg grade (e.g. AA) |
| `egg_pack` | varchar | Yes | Packaging type (e.g. 12 count carton) |
| `quantity` | integer | Yes | Amount of eggs available |
| `quantity_unit` | varchar | Yes | Unit for the quantity (e.g. dozen) |
| `price_per_dozen` | decimal | No | Asking price per dozen |
| `start_date` | date | No | Availability start |
| `end_date` | date | No | Availability end |
| `notes` | text | No | Additional comments |
| `created_at` | timestamp | Yes | When the record was created (defaults to now) |
