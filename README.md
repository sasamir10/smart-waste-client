# Smart Waste Client

The Next.js App Router frontend provides the public website and Customer, Operator and Admin workspaces for the Smart Waste Collection & Recycling Platform.

## Local development

Use the repository's `.env.example` as the reference for local configuration. Start the Express server separately, then run `npm install` and `npm run dev` in this repository. Open `http://localhost:3000`.

## Reporting

The Admin dashboard includes date-filtered platform reporting. Dates are synchronized with the dashboard URL and interpreted in Asia/Dhaka. The server supplies the figures and historical category labels. The default period is the most recent 365 calendar days.

## Google sign-in

Set `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=true` only after the server Google credentials are configured. The button starts Better Auth at `/api/auth/callback/google` and returns to `/auth/callback`, where the application verifies the JWT-backed profile and redirects by role.

## Checks and production build

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. After a successful build, `npm start` serves the production application.

Shared architecture, API planning and implementation notes are in the server repository under `docs/project-blueprint/`. External provider and deployment verification remain separate from local builds.
