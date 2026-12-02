# RateWise

RateWise is a full-stack store rating management application. It uses React and Vite for the client, Express for the API, and PostgreSQL through Prisma.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 14 or newer

## Setup

1. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`, `JWT_SECRET`, and the administrator credentials.
2. Install dependencies from the project root:

   ```sh
   npm install
   ```

3. Generate the Prisma client and apply the database schema:

   ```sh
   npm run db:migrate
   ```

   This applies the checked-in initial migration to your database.

4. Add the initial administrator and local development sample accounts/stores:

   ```sh
   npm run db:seed
   ```

5. Run the API and Vite client together:

   ```sh
   npm run dev
   ```

   Client: <http://localhost:5173> · API: <http://localhost:4042/api/health>

## Environment variables

| Variable         | Purpose                                                                   |
| ---------------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string                                              |
| `JWT_SECRET`     | Secret used to sign authentication tokens                                 |
| `CLIENT_URL`     | Allowed browser origin for credentialed requests                          |
| `PORT`           | API port (defaults to 4000)                                               |
| `ADMIN_NAME`     | Seed administrator name                                                   |
| `ADMIN_EMAIL`    | Seed administrator email                                                  |
| `ADMIN_PASSWORD` | Seed administrator password (8–16 chars, uppercase and special character) |

## Development accounts

The seed script uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the administrator. It also creates:

- Store owner: `owner@ratewise.local` / `OwnerPass1!`
- Customer: `user@ratewise.local` / `UserPass1!`

Change these local-only account passwords before using a shared or production database.

## Available scripts

- `npm run dev` — run client and API concurrently
- `npm run dev:client` / `npm run dev:server` — run either workspace
- `npm run build` — create the Vite production build
- `npm run db:migrate` — create/apply a Prisma development migration
- `npm run db:seed` — seed administrator, sample users, and stores

## Roles and access

Public registration creates only `USER` accounts. Administrator-only endpoints create privileged users and stores. Store owners can see only stores assigned to their account. User/store pairs have a database unique constraint, and rating submissions use an upsert so a customer updates an existing rating instead of creating a duplicate.

The API stores JWTs in HTTP-only cookies, hashes passwords with bcrypt, validates incoming bodies with Zod, and checks roles on protected routes. In production, serve over HTTPS and configure `CLIENT_URL` to the deployed client origin.

## Current scope

The project includes all three role dashboards, admin user and store creation/editing, owner self-service shop creation, customer store discovery and rating updates, profile/password management, live database aggregates, pagination, and responsive layouts. User and store details open in edit dialogs inside the management pages. Configure PostgreSQL before applying the migration and exercising database-backed flows.

Shared backend setup, authentication middleware, validation schemas, and async error handling are separated into modules. API route handlers are still registered together in `server/src/index.js`; splitting every controller and service into its own module remains a follow-up refactor.
