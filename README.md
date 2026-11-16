# Mila Knight — Next.js

Next.js 16 (App Router) + React 19, plain JavaScript. A port of the single-file
`mila-knight-the-unexpected-move.html`: same content, same styles, same images
and animations, now with one statically generated page per route.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all 31 pages are prerendered)
npm start        # serve the production build
```

## Routes

| URL | Page |
| --- | --- |
| `/` | Home |
| `/work`, `/work/sector/[sector]` | Portfolio with sector filter |
| `/work/[slug]` | Case study (7) |
| `/services`, `/services/[problem]` | Services game (optionally opened on a problem) |
| `/approach` | About / approach |
| `/playbook`, `/playbook/[slug]` | Blog index + articles (6) |
| `/contact` | Brief composer |

The old hash URLs (`/#/work/dr-alsaigh`) still work: they're redirected client-side.
`/insights/*` redirects to `/playbook/*`, as in the original router.

## Structure

```
app/                 routes, layout (fonts, metadata), globals.css
components/
  Shell.jsx          header, page-wipe transition, lightbox, cursor, intro, reveal-on-scroll
  Link.jsx           next/link + the wipe transition
  Img.jsx            optimised <img> (AVIF/WebP + srcset) for an asset key
  home/ pages/       page sections
  chess/             board, pieces, knight animation, services game, nav board
  mockups/           laptop / phone / stage
  motion/            marquee, split text, count-up, rotator, parallax, intro, reveals
lib/
  data.js            all site content (services, projects, problems, articles…)
  clients.js         partner logos and client names
  gameplan.js        game-plan tool questions and templates
  chess.jsx          board geometry + piece artwork
  assets.js          asset key -> /public/mila-knight-images/* file
  routes.js          titles, descriptions and page keys per URL
public/mila-knight-images/   all 54 original images, unchanged
```

To edit copy, change `lib/data.js`. To swap an image, replace the file in
`public/mila-knight-images` (keep the `NN_WIDTHxHEIGHT.ext` naming) or point the key
in `lib/assets.js` at a new file.

## Performance changes vs. the single file

- **Server-rendered HTML.** Every page is prerendered, so content paints before any JS
  runs (Lighthouse mobile: First Contentful Paint 5.4 s → 1.5 s, Speed Index 6.1 s → 4.9 s).
- **Half the bytes on first load** (≈954 KB → ≈494 KB). Scripts, CSS and fonts are separate
  files cached across pages, not inlined into one HTML file.
- **Images** go through the Next.js optimiser: AVIF/WebP, sized per device via `srcset`,
  lazy where the original was lazy, high priority for the hero.
- **Fonts** are self-hosted with `next/font` (same families and weights), so there's no
  render-blocking Google Fonts request.
- **CSS**: the ~125 KB of unused Tailwind/shadcn utilities the artifact platform injected
  were dropped. Only the preflight reset and the site's own stylesheet remain (verbatim),
  without the ~40 `--tw-*` variables that were set on every element.
- **Idle pages do no work**: the cursor, parallax and scroll-skew loops stop once they
  settle, instead of running `requestAnimationFrame` forever. `--vel` is written only to
  the footer marquee that uses it, not to `<html>` every frame (which restyled the whole
  document).
- **Normal document scrolling** instead of a `100dvh` scrolling `#root` div.
- **Hydration in chunks**: each home section has its own `<Suspense>` boundary, so React
  yields to the browser between sections.
- **Instant navigation**: links are real `href`s, prefetched by Next.js. The page wipe
  waits for the next page if it isn't ready, so it never uncovers a stale page.

## Deploying

Works on Vercel or any Node host (`npm run build && npm start`). The image optimiser
needs a server. For a purely static host, add `output: 'export'` and
`images: { unoptimized: true }` to `next.config.mjs`; the site still works, but serves
the original image files.

## Work media backend

Images and videos for `/work` live in Postgres + a CDN, not in the repo.

```
originals folder ──▶ media worker (ffmpeg) ──▶ R2 bucket ──▶ cdn.mila-knight.com
 (public/work)        npm run media:sync        work/<slug>/<hash>/…
                            │
                            ▼
                       Postgres (Neon) ◀── Next.js /api/work  (read-only, Vercel)
```

- **DB:** `db/schema.sql` — `work_projects` + `work_media` (status queue, variants as JSON). Only object keys are stored; URLs are built from `CDN_BASE_URL`.
- **Worker:** `scripts/media/` — runs wherever ffmpeg is installed (your machine, VPS, `Dockerfile.media-worker`). Never on Vercel.
  - Images → AVIF + WebP at 480/960/1600/2400 (no upscaling), blur placeholder. Transparent PNGs → WebP only.
  - Videos → H.264 MP4 (faststart, ≤30fps) at 1920 + 960 long side, WebP posters.
  - PDFs → uploaded as-is, imported **unpublished**.
  - Files are content-hashed: re-running only processes new/changed files; duplicates are skipped.
- **Folder layout:** `<Category>/<Client>/<any sub-folders>/file`. Sub-folders become `collection` ids (`فيديوهات` → `videos`, `كاروسيل` → `carousel`, …). Client folder → project slug via `scripts/media/work-map.json`.

### Setup

1. Copy `.env.example` → `.env.local` and fill in `DATABASE_URL`, the `S3_*` keys and `REVALIDATE_SECRET`.
2. `npm run db:migrate`
3. `npm run media:sync` (import + compress + upload). `-- -c 4` for more parallel workers.
4. `npm run media:status` / `npm run media:retry`.
5. On Vercel set `DATABASE_URL`, `CDN_BASE_URL`, `REVALIDATE_SECRET`.

### API

| Endpoint | Returns |
| --- | --- |
| `GET /api/work[?category=FMCG]` | projects with cover + media counts |
| `GET /api/work/:slug` | project + `collections[{id, media[]}]` |
| `POST /api/revalidate` (Bearer secret) | refreshes cached work data (worker calls it automatically) |

Server components can skip HTTP and call `getWorkProjects()` / `getWorkProject(slug)` from `lib/work/queries.js`.
Images come back as `{src, sources:[{type, srcSet}], width, height, blur}` (render with `<picture>`), videos as `{poster, sources:[{src, width, height}], duration}`.
