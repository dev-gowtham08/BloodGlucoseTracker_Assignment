# Daily Glucose

A blood glucose tracker built with React, Express, and PostgreSQL. Users can record readings and view daily, month-to-date, and previous-month reports.

## Screenshots

- [Login screen](screenshots/login.png)
- [Demo dashboard and reports](screenshots/dashboard.png)

## Requirements

- Node.js 24.15 or later in the 24.x series, and npm
- PostgreSQL and the `psql` command-line tool

## Install and configure

Clone the repository, open a terminal in its root directory, and run:

```sh
npm install
cp .env.example server/.env
```

Edit `server/.env` after creating your database below. Set `DATABASE_URL` to your own PostgreSQL credentials and `JWT_SECRET` to a long random value (generate one with `openssl rand -hex 32`). Keep `server/.env` private; it is ignored by Git.

## Database setup

Start PostgreSQL. If you already have a PostgreSQL user who can create databases, use that account. For a new local user on Ubuntu, open an administrator session:

```sh
sudo -u postgres psql
```

At the `postgres=#` prompt, create a user and database, then set a password interactively:

```sql
CREATE USER sweety_user;
\password sweety_user
CREATE DATABASE sweety OWNER sweety_user;
\q
```

Enter a password when prompted. In `server/.env`, use the user, password, host, port and database you created:

```env
DATABASE_URL=postgresql://sweety_user:YOUR_PASSWORD@localhost:5432/sweety
```

For passwords containing URL-reserved characters, percent-encode those characters in the connection string. Create the tables from the project root (the command prompts for your database password):

```sh
psql -h localhost -U sweety_user -d sweety -v ON_ERROR_STOP=1 -f server/db/schema.sql
```

The schema is for a new, empty database and should be applied once. If your operating system or PostgreSQL setup differs, create the user and database using your usual administration tool and run the same schema against it.

## Demo data

After database setup, run `npm run seed -w server` from the project root. This creates a demo account and sample readings for today and the previous month:

- Email: `demo@dailyglucose.example`
- Password: `DemoGlucose123!`

These are public demo credentials for local development only. Running the script again leaves an existing account with this email and its readings unchanged; it does not reset the password or restore deleted demo readings. Use an empty development database if you need a fresh demo.

## Run

Start the server with `npm run dev:server` and, in another terminal, start the client with `npm run dev:client`. Open the URL printed by Vite. The API health check is available at `http://localhost:3000/health` by default. The Vite development server forwards API requests to port 3000. If the API uses another port, start the client with `API_PROXY_TARGET=http://localhost:YOUR_PORT npm run dev:client`. For a production deployment, route `/auth`, `/readings`, and `/reports` to the API on the same origin.

Run `npm run build` to build the client, `npm test -w client` for frontend tests, and `npm test -w server` for API tests. Authentication tests use an in-memory database substitute. To run the reading integration test, set `TEST_DATABASE_URL` to a database with the Daily Glucose schema and run `npm test -w server`; the test rolls back its changes.

The login token is kept in session storage for the current browser tab and is removed on logout or when the server reports that it has expired.

## Authentication API

- `POST /auth/register`: JSON body with `name`, `email`, and `password` (at least 8 characters and at most 72 UTF-8 bytes).
- `POST /auth/login`: JSON body with `email` and `password`; returns a token valid for one hour.
- `GET /auth/me`: send the token in the `Authorization: Bearer <token>` header to retrieve the current user.

## Notes

Assumptions and possible improvements:


- Email addresses are unique regardless of letter case. Tokens expire after one hour and are stored in the current browser tab.
- Reading slots are stored as `morning`, `after_breakfast`, `after_lunch`, and `after_dinner`. The UI displays their full labels.
- The database enforces one reading per user, date, and slot, which also limits a day to four readings. The API rejects future dates using the server’s local date.
- With more time, add password reset, accessible browser-level tests, pagination, and more robust timezone handling.

## Readings API

All reading endpoints require `Authorization: Bearer <token>`. `GET /readings` lists the current user's readings. `POST /readings` creates one; `PUT /readings/:id` replaces its date, slot, and value; and `DELETE /readings/:id` removes it. Create and update accept JSON such as `{"date":"2020-02-29","slot":"morning","value":100}`. Only readings belonging to the authenticated user can be accessed.

Dates use `YYYY-MM-DD`. Future dates are checked against the API server's local calendar date; configure the server timezone to match the intended users.

## Reports API

`GET /reports?date=2024-01-15` requires the same bearer token as the reading endpoints. It returns `daily`, `monthToDate`, and `monthly` reports, each with inclusive `start` and `end` dates, `count`, `highest`, `lowest`, and `average`. The daily report also includes its `readings`. An empty report has a count of zero and null statistics. Monthly means the previous full calendar month.
