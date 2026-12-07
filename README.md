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

## Pre-release checks

```bash
npm run build
npx playwright install chromium firefox webkit # first run only
npm run test:e2e
```

The suite starts a production server on port 3100 (`npm start` = the standalone
build) and checks Arabic/English at
320, 375, 390, 768, 860, 1024 and 1440px in Chromium, Firefox and WebKit. It also
checks navigation, filters, the services game, contact/game-plan validation and
delivery states, images, video controls, live articles, accessibility, redirects
and API validation. Lead submissions are intercepted in the browser tests;
the suite does not send email or change production data.

To test the Docker stack instead (real database and media), start it and run
`QA_BASE_URL=http://localhost:3010 npm run test:e2e`.

Use `npm run test:responsive` for the viewport checks only. The HTML results are
written to `playwright-report/index.html`; failed tests include screenshots and
traces in `test-results/`. These outputs are ignored by Git. A successful suite
does not confirm SMTP delivery: verify the sending mailbox credentials separately
and configure the SMTP variables listed in `.env.example` on the deployment host.

## Application security

Run `npm run test:security` for sanitizer, URL, request-size, origin and limiter
tests. `npm run test:e2e` also verifies response headers and that browsers block
an injected script and event handler on an actual article page.

Article HTML and FAQ answers are sanitized on every API read. Embedded video is
limited to HTTPS YouTube, Vimeo and TikTok hosts and runs in a sandbox. Pages
have CSP, anti-framing, MIME-sniffing, referrer, permissions and HSTS headers.
The already-dynamic article routes use a fresh CSP nonce per response; their
policy blocks arbitrary inline scripts. Article links perform document navigation
so the stricter policy takes effect. Other routes retain static generation and
need inline Next.js hydration scripts, so their compatibility CSP allows
inline script elements while blocking inline event handlers. It is a partial
defense, not a replacement for sanitization. Removing that exception everywhere
would require dynamic rendering with nonces or a separately managed hash policy.

The lead API accepts JSON only, rejects cross-site browser requests, limits the
actual streamed body to 32 KiB, validates field types, and limits attempts to
3 per normalized phone and 60 total per 10 minutes per server process. Counters
are memory-local and reset on restart; configure shared rate limiting/bot and
DDoS protection in the hosting WAF before production. Do not expose the origin
server through a route that bypasses that WAF. Logs omit lead contact details.
SMTP requires encrypted transport and cannot load files or URLs as mail content.

Keep `.env*` credentials server-only, use a least-privilege database role for
the site, keep deployment/account MFA enabled, and rotate any exposed keys.
These code controls do not audit the external blog backend, hosting account,
database permissions, or production WAF configuration.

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

## Deploying (Docker on our server)

Everything runs on our own server with `docker compose` (Podman on the WHM box works the same way):

| Service | What it does |
| --- | --- |
| `db` | Postgres 16. Holds `work_projects` + `work_media` (volume `pgdata`) |
| `web` | The site (Next.js standalone). Listens on `127.0.0.1:${WEB_PORT}` (default 3010) |
| `worker` | ffmpeg media worker. Applies the schema on start, then compresses uploads as they arrive |

Data lives in named volumes (`pgdata`, `media` = processed files served at `/media`,
`originals` = dashboard uploads), so rebuilding or updating never touches it.

### First install

1. `git clone` the repo on the server, `cp .env.example .env` and fill it in.
   For the dashboard password: `npm run admin:hash -- "a long password"` (on any machine
   with Node) and paste the printed line into `.env`.
2. `docker compose up -d --build`
3. Point the domain at the site. Apache (cPanel) keeps ports 80/443 and AutoSSL; add an
   include for the domain, e.g. `/etc/apache2/conf.d/userdata/ssl/2_4/<cpuser>/mila-knight.com/proxy.conf`
   (and the same under `std/` for plain http):

   ```apache
   ProxyPreserveHost On
   ProxyPass /.well-known !
   ProxyPass / http://127.0.0.1:3010/
   ProxyPassReverse / http://127.0.0.1:3010/
   RequestHeader set X-Forwarded-Proto "https"
   ```

   then `/scripts/rebuildhttpdconf && systemctl restart httpd`.
4. Check `https://mila-knight.com/api/work` returns projects, then sign in at `/admin`.

### Updating

```bash
git pull && docker compose up -d --build
```

### Moving off Neon (one time)

On a machine that still has the Neon `.env.local`:

1. `npm run migrate:neon` writes `migration/work.sql` and checks that every media file
   is in `public/_cdn` (downloading any missing one from the Neon bucket).
2. Copy `migration/work.sql` and the `public/_cdn` folder to the server, then:

   ```bash
   docker compose exec -T db psql -U mila -d mila < migration/work.sql
   docker cp _cdn/. milaknight-web-1:/data/media/
   docker compose exec -u root web chown -R node:node /data/media
   docker compose restart worker      # refreshes the site's cached pages
   ```

After that, `scripts/migrate-from-neon.mjs`, the `migrate:neon` script and the
`@aws-sdk/client-s3` dev dependency can be deleted.

## Works dashboard (`/admin`)

Single admin login (`ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` in `.env`).

- Create, edit, hide, order and delete projects (name EN/AR, slug, category, sector, summary).
- Upload images and videos (drag and drop, sent in 8 MB chunks). The worker compresses them
  and they appear on the site when ready; the page shows progress and lets you retry failures.
- Per file: order, cover, alt text, collection, hide, delete (files are removed from disk too).
- Every change refreshes the public pages right away.

## Work media pipeline

```
dashboard upload ──▶ originals volume ──▶ worker (ffmpeg) ──▶ media volume ──▶ /media/<key>
                         NOTIFY work_media      │              work/<slug>/<hash>/…
                                                ▼
                                       Postgres (db container) ◀── Next.js pages
```

- **DB:** `db/schema.sql`: `work_projects` + `work_media` (status queue, variants as JSON). Only file keys are stored; URLs are built from `CDN_BASE_URL` (`/media`).
- **Worker:** `scripts/media/`, run by the `worker` container (`cli.mjs watch`).
  - Images → AVIF + WebP at 480/960/1600/2400 (no upscaling), blur placeholder. Transparent PNGs → WebP only.
  - Videos → H.264 MP4 (faststart, ≤30fps) at 1920 + 960 long side, WebP posters.
  - PDFs → kept as-is, imported **unpublished**.
  - Files are content-hashed: duplicates in a project are skipped.
- **Bulk import (optional):** put a folder `<Category>/<Client>/<sub-folders>/file` in the worker container at `/data/import` and run
  `docker compose exec worker node scripts/media/cli.mjs sync`. Sub-folders become `collection` ids; client folder → slug via `scripts/media/work-map.json`.
- `docker compose exec worker node scripts/media/cli.mjs status` / `retry` for the queue.

### API

| Endpoint | Returns |
| --- | --- |
| `GET /api/work[?category=FMCG]` | projects with cover + media counts |
| `GET /api/work/:slug` | project + `collections[{id, media[]}]` |
| `POST /api/revalidate` (Bearer secret) | refreshes cached work data (the worker calls it) |
| `GET /media/<key>` | a processed media file (immutable, supports Range for video) |

Server components can skip HTTP and call `getWorkProjects()` / `getWorkProject(slug)` from `lib/work/queries.js`.
Images come back as `{src, sources:[{type, srcSet}], width, height, blur}` (render with `<picture>`), videos as `{poster, sources:[{src, width, height}], duration}`.
