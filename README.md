# Sweety

A blood glucose tracker built with React, Express, and PostgreSQL. The project is being built in phases; this initial phase sets up the client and API.

## Requirements

- Node.js 20 or later and npm
- PostgreSQL (database setup will be added in the next phase)

## Getting started

Run `npm install` from the project root. Copy `.env.example` to `server/.env` if you want to change the API port. Start the server with `npm run dev:server` and, in another terminal, start the client with `npm run dev:client`. Open the URL printed by Vite. The API health check is available at `http://localhost:3000/health` by default.

Run `npm run build` to build the client. Authentication, readings, reports, seed data, and tests will be added in later phases.
# BloodGlucoseTracker_Assignment
