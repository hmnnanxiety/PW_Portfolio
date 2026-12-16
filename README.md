# dimeees portfolio

Dimas Satria Widjatmiko’s portfolio brings software engineering, data science, interface design and event media into a filterable project catalog. It uses the Next.js App Router, TypeScript, local Eudoxus Sans, and SQLite.

## Homepage

The homepage uses four layers. Start in [page.tsx](src/app/page.tsx) for the section order and [home-stack.css](src/styles/home-stack.css) for positioning and shadows.

| Layer | Interaction |
| --- | --- |
| Hero and introduction | The Infrared Heatwave responds to the pointer. Scrolling opens the rose and reveals the statement. The base recedes as the next section covers it. |
| What I Do | Hover or focus the folder to preview four capabilities. Click or tap to keep it open. Only the “selected works!” marquee skews with scroll speed. |
| Project catalog | Two columns move in opposite directions. Use Pause motion to browse at rest or open [/work](src/app/work/page.tsx) for category filters. |
| Contact | The catalog lifts to reveal the amber footer. Drag the falling pills to move them or click a link to follow it. |

The footer stays in normal flow on short screens and when reduced motion is enabled. To adjust the Infrared palette, keep [semantic-theme.css](src/styles/semantic-theme.css) and the fallback stops in [colorama-ramp.ts](src/lib/colorama-ramp.ts) in sync. Adapted React Bits components and their [license](src/components/reactbits/LICENSE.md) live in `src/components/reactbits`.

## Run locally

Use Node.js 24 and install the locked dependencies with `npm ci`. Copy `.env.example` to `.env.local` and set a private `PORTFOLIO_OWNER_PASSWORD`. Run `npm run dev` and open the local address printed by Next.js.

## Update projects

Open `/dev` and sign in with the owner password. Add a project or open an existing one. Choose its categories, upload a cover, add gallery images or YouTube clips, and enter the links visitors should see. Use the preview to check the public card. Save as a draft while preparing it, or publish it to add it to the catalog. The homepage lists all published projects, with numbered featured entries first.

The published catalog starts with records in `src/content/projects/records.ts`. Changes from the editor override individual records, so future code releases can add new projects. Drafts are available in the owner studio. Git does not track the local password, uploads, or editing database.

## Run in production

Run `npm run build` and `npm start` on a Node.js 24 server. Set `SITE_URL` to the public origin, configure the owner password, and serve over HTTPS. Mount a persistent writable directory at `PORTFOLIO_DATA_DIR` so the SQLite database and uploaded images survive restarts and deployments. The default directory is `.portfolio-data` in the project root. Back up this directory using a SQLite-aware backup or while the app is stopped.

## Verify

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. With the app running, use `npm run test:http -- http://127.0.0.1:3000` to check the public routes.
