# Syntex website

The site of Syntex at syntex.group, in Persian and English, with its own CMS.

Next.js 16, Tailwind 4, GSAP, Lenis and raw WebGL2 for the dots. The CMS is Payload, inside the same app at `/admin`, with a SQLite database.

## Run it

```bash
npm install
cp .env.example .env    # then fill it in
npm run setup           # creates the database and adds the first projects
npm run dev
```

The site is at http://localhost:3000 and the CMS at http://localhost:3000/admin.

| Command | What it does |
| --- | --- |
| `npm run build`, `npm start` | Production build and server |
| `npm run typecheck`, `npm test` | Checks |
| `npm run migrate` | Brings the database up to date. Also runs by itself when the production server starts |
| `npm run generate:types` | Run after changing a collection, then `npx payload migrate:create name` |

## How a project gets on the site

1. In the CMS, open Screens and upload a flat screenshot, without a phone or laptop around it.
2. Move the focal point onto the most important part. That part becomes the gold one. The preview under the form shows the result.
3. Open Projects, add the text in both languages, pick the screens and what they turn into: layers, a skyline or a ring.
4. Publish. The pages update on the next visit. Drafts stay private.

Visitors never receive the original screenshot, only the dots made from it (`src/cms/dots.ts`).

## Where things are

| Path | What it is |
| --- | --- |
| `src/content/home.ts`, `copy.ts` | Every word on the site, in both languages |
| `src/content/marks.ts` | The department logos, exactly as exported from Figma |
| `src/content/pixel.ts` | The pixel logo from Figma, square by square |
| `src/components/home` | The scenes of the home page: the opening (ring, outlines, folding logos), slabs of light, process demo, the pixels that become the logo, the gold circle that rises for the contact |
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

The CMS needs `PAYLOAD_SECRET` and a disk that persists, because the database and the uploads are files. Without them `/admin` and `/api` stay closed (`src/cms/on.ts`). To run it on Vercel, switch to a hosted database and object storage first (Payload has adapters for both).
