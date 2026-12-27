# Syntex website

The site of Syntex at syntex.group, in Persian and English, with its own CMS.

Next.js 16, Tailwind 4, GSAP, Lenis and raw WebGL2 for the dots. The CMS is Payload, inside the same app at `/admin`, with a SQLite database.

## Run it

```bash
npm install
cp .env.example .env    # then fill it in
npm run setup           # creates the database, the first account and the first texts
npm run dev
```

The site is at http://localhost:3000 and the CMS at http://localhost:3000/admin.

| Command | What it does |
| --- | --- |
| `npm run build`, `npm start` | Production build and server. The build first runs `prepare:cms`, which updates the database, makes the first account and adds missing texts |
| `npm run typecheck`, `npm test` | Checks |
| `npm run migrate` | Brings the database up to date. Also runs by itself when the production server starts |
| `npm run generate:types` | Run after changing a collection, then `npx payload migrate:create name` |

## Changing the text

Sign in at `/admin` and open Website text. Choose Persian or English at the top, change the text and press Save. The site shows it on the next visit. Versions keeps the last 30 saves.

The tab Booking and contact has the email, the phone number and the booking link:

1. In Google Calendar, create an appointment schedule and press Share.
2. Paste the link in Booking calendar link. "Book a consultation" then opens the free days and times in a window. Until then the window shows the email and the number.

The texts the site starts with are in `src/content/text.ts`. A build never changes a text that was saved in the CMS. To add a text, add it to `text.ts` in both languages and to `src/globals/Site.ts`, then run `npm run generate:types` and `npx payload migrate:create name`. `npm test` says when the two do not match.

## How a project gets on the site

Projects are off for now (`SHOW_PROJECTS` in `src/content/site.ts`), and hidden in the CMS too.

1. In the CMS, open Screens and upload a flat screenshot, without a phone or laptop around it.
2. Move the focal point onto the most important part. That part becomes the gold one. The preview under the form shows the result.
3. Open Projects, add the text in both languages, pick the screens and what they turn into: layers, a skyline or a ring.
4. Publish. The pages update on the next visit. Drafts stay private.

Visitors never receive the original screenshot, only the dots made from it (`src/cms/dots.ts`).

## Where things are

| Path | What it is |
| --- | --- |
| `src/content/text.ts` | Every word the site starts with, in both languages |
| `src/globals/Site.ts` | The same texts as fields in the CMS |
| `src/cms/site.ts`, `prepare.ts` | Reads the saved texts, and fills an empty database during the build |
| `src/components/Speak.tsx`, `src/stage/pixeltext.ts` | The language change in place: the text breaks into pixels and comes back in the other language |
| `src/components/Talk.tsx`, `src/content/booking.ts` | The contact and booking windows |
| `src/content/marks.ts` | The department logos, exactly as exported from Figma |
| `src/content/pixel.ts` | The pixel logo from Figma, square by square |
| `src/components/home` | The scenes of the home page: the opening (ring, outlines, folding logos), slabs of light, the pixels that become the logo, the gold circle that rises for the contact. In the opening every turn follows the scroll (`SCROLL` in `Opening.tsx` is its length). In the sections after it a short scroll starts a scene, and the scene then plays at its own speed (`src/stage/play.ts`). The process and the pixel logo play once by themselves. The page scrolls freely. `src/stage/guide.ts` only takes the edge off a wild flick and keeps the page from leaving the opening, the services and the pixel logo halfway. |
| `src/content/site.ts` | `SHOW_PROJECTS` puts client projects from the CMS on the public site. Off for now |
| `src/collections`, `src/cms` | The CMS and the screenshot to dots converter |
| `src/stage/director.ts` | Case studies: scroll position to scene, and the journey of the dots between pages |
| `src/stage/forms.ts` | The shapes the dots can take |
| `src/stage/poses.ts` | Camera, size and light for each scene |
| `src/stage/shaders.ts`, `engine.ts` | WebGL |
| `src/seed` | First content of the CMS |

A section drives the stage with `cues([...])`: which form, which pose, and where in the section it holds still.

## Not in this repository

- `data/`: the CMS database and the original screenshots. Back it up.
- `public/fonts/licensed/`: Peyda, which needs a licence from Fontiran. Add `Peyda-Medium.woff2` and `Peyda-SemiBold.woff2` and rebuild. Until then Persian text uses Vazirmatn.
- `src/seed/originals/`: product screenshots for the first run. Without them the seed uses the dot versions in `src/seed/dots`.

Rooyin, the dotted display face, is under the SIL Open Font License. See `public/fonts/rooyin-license.txt`.

## Hosting

The public site runs anywhere Next.js does, with no settings. Vercel deploys every push to the default branch.

The CMS needs a database that keeps what is saved. Without one `/admin` and `/api` stay closed (`src/cms/on.ts`) and the site shows its starting texts. On Vercel:

1. In the project, open Storage, create a Turso database and connect it. This adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
2. In Settings, Environment Variables, add `ADMIN_EMAIL` and `ADMIN_PASSWORD`. They make the first account.
3. Deploy again. The build prepares the database. Then sign in at `/admin`.

On a server with its own disk, set `PAYLOAD_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` instead. The database is then a file in `data/`.

Uploaded screenshots are files, so showing projects on Vercel needs object storage first (Payload has adapters for it).
