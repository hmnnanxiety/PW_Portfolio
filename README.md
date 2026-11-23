# dimeees portfolio

Dimas Satria Widjatmiko’s portfolio brings software engineering, data science, interface design and event media into a filterable project catalog. It uses the Next.js App Router, TypeScript, local Eudoxus Sans, and SQLite.

## Run locally

Use Node.js 24 and install the locked dependencies with `npm ci`. Copy `.env.example` to `.env.local` and set a private `PORTFOLIO_OWNER_PASSWORD`. Run `npm run dev` and open the local address printed by Next.js.

## Update projects

Open `/dev` and sign in with the owner password. Add a project or open an existing one. Choose its categories, upload a cover, add gallery images or YouTube clips, and enter the links visitors should see. Use the preview to check the public card. Save as a draft while preparing it, or publish it to add it to the catalog. Mark a project as featured and set its order to include it in Selected Work.

The published catalog starts with records in `src/content/projects/records.ts`. Changes from the editor override individual records, so future code releases can add new projects. Drafts are available in the owner studio. Git does not track the local password, uploads, or editing database.

## Run in production

Run `npm run build` and `npm start` on a Node.js 24 server. Set `SITE_URL` to the public origin, configure the owner password, and serve over HTTPS. Mount a persistent writable directory at `PORTFOLIO_DATA_DIR` so the SQLite database and uploaded images survive restarts and deployments. The default directory is `.portfolio-data` in the project root. Back up this directory using a SQLite-aware backup or while the app is stopped.

## Verify

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. With the app running, use `npm run test:http -- http://127.0.0.1:3000` to check the public routes.
