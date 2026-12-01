# Daily Glucose

A blood glucose tracker built with React, Express, and PostgreSQL. Users can record readings and view daily, month-to-date, and previous-month reports.

## Requirements

- Node.js 24.15 or later in the 24.x series, and npm
- PostgreSQL and the `psql` command-line tool

## Install and configure

Run `npm install` from the project root. Copy `.env.example` to `server/.env` and adjust `DATABASE_URL` to match your local PostgreSQL credentials. Set `JWT_SECRET` to a long, random secret (for example, generate one with `openssl rand -hex 32`). Never commit the `.env` file.

## Database setup

Create an empty database named `sweety` using your PostgreSQL account, for example:

```sh
createdb sweety
psql -d sweety -v ON_ERROR_STOP=1 -f server/db/schema.sql
```

If your PostgreSQL account needs an explicit host or user, pass the appropriate `-h` and `-U` options to both commands. Alternatively, create the database using your usual PostgreSQL administration tool, then run the schema against it. The schema is intended for a new, empty database and should be applied once. The API connects using `DATABASE_URL`.

## Run

Start the server with `npm run dev:server` and, in another terminal, start the client with `npm run dev:client`. Open the URL printed by Vite. The API health check is available at `http://localhost:3000/health` by default. The Vite development server forwards API requests to port 3000. If the API uses another port, start the client with `API_PROXY_TARGET=http://localhost:YOUR_PORT npm run dev:client`. For a production deployment, route `/auth`, `/readings`, and `/reports` to the API on the same origin.

Run `npm run build` to build the client, `npm test -w client` for frontend tests, and `npm test -w server` for API tests. Authentication tests use an in-memory database substitute. To run the reading integration test, set `TEST_DATABASE_URL` to a database with the Daily Glucose schema and run `npm test -w server`; the test rolls back its changes.

The login token is kept in session storage for the current browser tab and is removed on logout or when the server reports that it has expired.

## Authentication API

- `POST /auth/register`: JSON body with `name`, `email`, and `password` (at least 8 characters and at most 72 UTF-8 bytes).
- `POST /auth/login`: JSON body with `email` and `password`; returns a token valid for one hour.
- `GET /auth/me`: send the token in the `Authorization: Bearer <token>` header to retrieve the current user.

## Notes

- Email addresses are unique regardless of letter case.
- Reading slots are stored as `morning`, `after_breakfast`, `after_lunch`, and `after_dinner`. The UI displays their full labels.
- The database enforces one reading per user, date, and slot, which also limits a day to four readings. The API rejects future dates.

## Readings API

All reading endpoints require `Authorization: Bearer <token>`. `GET /readings` lists the current user's readings. `POST /readings` creates one; `PUT /readings/:id` replaces its date, slot, and value; and `DELETE /readings/:id` removes it. Create and update accept JSON such as `{"date":"2020-02-29","slot":"morning","value":100}`. Only readings belonging to the authenticated user can be accessed.

Dates use `YYYY-MM-DD`. Future dates are checked against the API server's local calendar date; configure the server timezone to match the intended users.

## Reports API

`GET /reports?date=2024-01-15` requires the same bearer token as the reading endpoints. It returns `daily`, `monthToDate`, and `monthly` reports, each with inclusive `start` and `end` dates, `count`, `highest`, `lowest`, and `average`. The daily report also includes its `readings`. An empty report has a count of zero and null statistics. Monthly means the previous full calendar month.
