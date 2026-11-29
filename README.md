# Sweety

A blood glucose tracker built with React, Express, and PostgreSQL. Development is progressing in phases; authentication, readings, reports, seed data, and tests will be added in later phases.

## Requirements

- Node.js 20 or later and npm
- PostgreSQL and the `psql` command-line tool

## Install and configure

Run `npm install` from the project root. Copy `.env.example` to `server/.env` and adjust `DATABASE_URL` to match your local PostgreSQL credentials. Never commit the `.env` file.

## Database setup

Create an empty database named `sweety` using your PostgreSQL account, for example:

```sh
createdb sweety
psql -d sweety -v ON_ERROR_STOP=1 -f server/db/schema.sql
```

If your PostgreSQL account needs an explicit host or user, pass the appropriate `-h` and `-U` options to both commands. Alternatively, create the database using your usual PostgreSQL administration tool, then run the schema against it. The schema is intended for a new, empty database and should be applied once. The server does not connect to the database yet; that will be added with the API.

## Run

Start the server with `npm run dev:server` and, in another terminal, start the client with `npm run dev:client`. Open the URL printed by Vite. The API health check is available at `http://localhost:3000/health` by default.

Run `npm run build` to build the client. Automated tests will be added in later phases.

## Notes

- Email addresses are unique regardless of letter case.
- Reading slots are stored as `morning`, `after_breakfast`, `after_lunch`, and `after_dinner`. Their display labels will be added in the UI.
- The database enforces one reading per user, date, and slot, which also limits a day to four readings. Future-date validation will be implemented in the API.
