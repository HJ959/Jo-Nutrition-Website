# Project Summary: Jo-Nutrition-Website

Static, multi-page marketing site for Joanna Oates (nutritional therapist and psychotherapist, eating disorders specialist). Live domain: `https://joannaoates.com`. Plain HTML/CSS with a small amount of vanilla JS, bundled by Webpack 5. No framework.

## Stack
- Node + npm (README says `nvm use node`, then `npm i`).
- Webpack 5, `html-webpack-plugin`, `babel-loader` with `@babel/preset-env` (targets from `browserslist` in `package.json`).
- Dev: `style-loader` injects CSS via JS. Prod: `mini-css-extract-plugin` emits hashed `.css` files.
- `sharp` (devDependency) is used by `scripts/optimise-images.js`, run with `npm run images`. `css-minimizer-webpack-plugin` minifies CSS in the prod build.
- Node 26 locally (v26.5.0) and on Netlify (`NODE_VERSION = "26"` in `netlify.toml`). There is no `.nvmrc`.
- Hosted on Netlify. Netlify builds on every push to `main`. `netlify.toml` sets `command = "npm run build-prod"` and `publish = "dist"`, and overrides the dashboard, which still shows "Build command: Not set". Pushes to other branches are not built: Deploy Previews need a pull request, and branch deploys are off.
- The contact form uses Netlify Forms (`netlify-honeypot`). Netlify detects it in the built `dist/contact.html`. There is no `_redirects` file. `netlify.toml` has 8 forced 301 redirects from `/<page>.html` to the extensionless URL, and immutable cache headers for `/*.js` and `/*.css`. Netlify serves `dist/404.html` for unknown URLs.
- Open Sans is self-hosted (`src/fonts/open-sans-latin.woff2`, variable 400 to 700, OFL licence in `src/fonts/LICENSE.md`, preloaded on every page). Lexend was unused and is removed. Material Symbols Outlined still comes from Google Fonts (Phase 5).

## Commands
| Command | What it does |
|---|---|
| `npm start` | `build-dev`, then webpack dev server on `0.0.0.0:8080` (HMR, polling 1s, watches `src/**/*.html`) |
| `npm run build-dev` | Copies `src/media` and `src/favicon_io` into `dev/`, then builds with `webpack.dev.config.js` |
| `npm run build-prod` | Builds with `webpack.prod.config.js` (content-hashed JS/CSS, minified HTML), then copies media, favicons, `robots.txt` and `sitemap.xml` into `dist/`. The copies must run after webpack, because `output.clean: true` empties `dist/` first. This is the command Netlify runs |
| `npm run build-all` | `clean`, then prod, then dev |
| `npm run images` | `scripts/optimise-images.js`: WebP files from `src/originals/` into `src/media/`. Outputs are committed |
| `npm run clean` | `rm -R dist/* && rm -R dev/*`, then recreates the media folders (destructive, ask before running). It fails if `dist/` or `dev/` doesn't exist |

## Layout
```
.
├── src/                    Source of truth
│   ├── *.html              9 pages (8 plus 404.html, templates for HtmlWebpackPlugin)
│   ├── *.js                One entry per page + shared scripts.js
│   ├── *.css               normalize.css, main.css (global), one CSS file per page
│   ├── media/              WebP photos and venue images, accreditation logos (committed outputs)
│   ├── originals/          Source JPG/PNG for the photos, room images and venue map. Not built or served
│   ├── fonts/              Open Sans WOFF2 + LICENSE.md
│   ├── favicon_io/         Favicons, site.webmanifest
│   ├── robots.txt
│   └── sitemap.xml
├── dev/                    Dev build output (git-ignored, created by build-dev)
├── dist/                   Prod build output (git-ignored, built by Netlify on deploy)
├── scripts/                optimise-images.js, make-og-image.js, make-venue-map.js (one-offs), clean.js
├── .kiro/specs/            Specs and tasks for reviews (ASA text rewrite rounds)
├── netlify.toml            Build command, publish dir, Node version
├── webpack.dev.config.js   Explicit per-page plugin list
├── webpack.prod.config.js  `pages` array drives entries and HTML plugins
├── .babelrc
└── README.md
```

## Pages
Each page has `src/<name>.html`, `src/<name>.js` and `src/<name>.css` (except where noted).

| Page | Webpack chunk | Notes |
|---|---|---|
| `index.html` | `index` | Hero photo, intro, "Book a discovery call" footer link |
| `about.html` | `about` | Scroll listener hides `#arrow` |
| `eating-disorders.html` | `eatingDisorders` | JS/CSS files are `eating-disorders.*` |
| `nutritional-therapy.html` | `nutritionalTherapy` | JS/CSS files are `nutritional-therapy.*`. Location section (two sites, each with map and carousel). Same markup as consultations |
| `consultations.html` | `consultations` | Largest page, Location section, JSON-LD (`availableChannel` with two Greenhouse Places; no personal address), scroll listener |
| `qualifications.html` | `qualifications` | Accreditation logos (BANT, NCFED, CNHC, Beeleaf) |
| `podcast.html` | `podcast` | Lazy-loaded Spotify iframe (no `frameBorder`, `border: 0` in CSS), description in 5 paragraphs. The "Memorable Quotes" section and `.quote` CSS were removed for ASA (2026-12-09). No `h2` |
| `contact.html` | `contact` | Netlify form with honeypot |

The chunk name (camelCase) differs from the file name (kebab-case) for two pages. The mapping lives in `webpack.prod.config.js`, where the entry path uses a ternary, and in `webpack.dev.config.js`. A new page must be added to both configs.

## Location section (consultations and nutritional-therapy)
- The markup is duplicated, not shared. An HTML comment above it says to change both pages together. Check with a diff of the two sections.
- Order: `h2` "Location", one sentence naming Chiswick, Richmond and Zoom, a Contact page link (new tab), then one `div.locationSite` per site (Chiswick first). Each has `h3`, a travel note ("Near Turnham Green tube station", "Five minutes' walk from Richmond station", from the Greenhouse Contact page), `figure.venueMap`, and a three-photo carousel. No street address or postcode is shown on the page.
- The venue is always named "The Greenhouse Therapy Rooms" (`alt`s, `aria-label`, JSON-LD).
- Each map is a static OpenStreetMap image (640x427): `venue-map-chiswick.webp` (30.2 KB) and `venue-map-richmond.webp` (58.9 KB), made by `node scripts/make-venue-map.js` (needs network, polite one-off tile fetch; tiles are desaturated and tinted navy before the pin is added; coordinates and their sources are in the script header). Each links to a Google Maps search URL (place name and address in the `href` only) and has a visible "© OpenStreetMap contributors" caption, which must stay. CSS is `.venueMap` and `.locationSite` at the end of `carousel.css`, imported only by these two pages. `initCarousels()` handles both carousels.
- Richmond photos come from the Greenhouse's Richmond page (credited there to a photographer, no credit shown on our page). Two are 600 px wide, so they are not upscaled and use `width="600" height="400"`. If the Greenhouse objects, delete the Richmond `div.carousel` and its three images on both pages.
- JSON-LD in `consultations.html`: `serviceLocation` is an array of two Places (name, `url`, `addressLocality` only).
- If the map is soft on 2x screens: zoom 18, 1280x854, update `width`/`height` on both pages.

## JavaScript
- `scripts.js` (shared): hides `#loadOverlay` on `window.load`. Exports `navMenuMover` (burger toggle, sets inline `display` on `.collapsable` links) and `bigWindowMenuShower` (debounced, shows the nav above 900px).
- Each page entry imports `normalize.css`, `main.css` and its own CSS, then wires up the burger and the resize handler. This block is copy-pasted per page.
- Each entry includes a `module.hot.accept()` block for dev HMR. It is stripped from the prod bundle (checked in `dist/index.*.js`).

## CSS
- `main.css` holds the palette as custom properties (`--green`, `--purple`, `--navy`, `--grey`, `--white`, `--black`, plus `-fade` variants), the load overlay, base typography, and shared helper classes (`.dropShadow`, etc.).
- Per-page CSS is small (0.5 to 2 KB each).
- Class names are camelCase (`.joImageAbout`, `.venueSlide`, `.consultLists`).

## Page template conventions
- Landmarks (Phase 4, all 9 files including `404.html`): first child of `<body>` is `<a class="skipLink" href="#main">Skip to main content</a>`. The nav sits inside `<header>`. Page content is `<main id="main" tabindex="-1" class="container ...">` (the former `div.container`, same classes). `<footer>` stays outside `<main>` (the 404 has no footer).
- Skip link CSS is in `main.css` after `.hidden`: off-screen via `transform` until focused, `z-index: 10` so it shows over the fixed nav (`z-index: 5`). `main:focus` has no outline.
- `footer` is styled by element selector as a fixed bar in `main.css`. Do not use `<footer>` inside content (use `<figcaption>` for quote attributions).
- Each page has exactly one `<h1>`, with `h2` below it and no skipped levels. `qualifications` and `contact` gained a visible `<h1 class="center">` plus `<div class="purpleLine">`. "Location" on `nutritional-therapy` and `consultations` is an `h2`.
- `<nav class="topnav">` with a `<button id="burger">` and 8 `a.collapsable` links. The current page has `class="active"` and `aria-current="page"`.
- `#loadOverlay` white div covers the page until `load` fires.
- Each page has a unique title, meta description, canonical URL, Open Graph tags and a JSON-LD block.
- Internal links are root-relative and extensionless (`/about`, `/` for home). Canonical and `og:url` use the same form. Every page has favicon, manifest, `og:image` (`/media/og-image.jpg`, 1200x630, 41.6 KB), `og:site_name` and `twitter:card` tags. Images use relative `media/...` paths.

## SEO files
- `sitemap.xml`: 8 URLs, last modified 2026-11-27, generated at xml-sitemaps.com (per README).
- `robots.txt`: `User-agent: *`, `Allow: /` and `Sitemap: https://joannaoates.com/sitemap.xml`. Live since 2026-11-27. Before that, the build never shipped it.

## Build output
- `dist/` (see `find dist -type f`): 9 minified HTML pages, `<chunk>.<hash>.js` (about 1.6 to 1.8 KB each, includes a chunk-loader runtime), one `shared.<hash>.css` (5.8 KB minified: normalize + main), `<chunk>.<hash>.css` per page (0.3 to 1.4 KB), `media/` (15 files), `fonts/` (2 files), 6 favicons, `site.webmanifest`, `robots.txt`, `sitemap.xml`. Two consecutive builds give the same file list.
- `dev/`: unminified bundles (about 55 KB each).
- `.gitignore` lists `node_modules`, `.DS_Store`, `dist/` and `dev/`. Build output was untracked on 2026-11-27 (`d1eef37`) and is still in git history.
- Live checks (2026-11-27): all 8 pages, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/site.webmanifest` and `/media/` images return 200. `site.webmanifest` is served as `application/octet-stream`.

## Observations (not acted on)
These were noticed while mapping. None have been changed.

1. **Sitemap and canonical mismatch.** Fixed in Phase 2: all use extensionless URLs. Netlify's Pretty URLs setting may still interact with the redirect rules. Check on the deploy preview.
2. ~~**`robots.txt` blocks `/media/`.**~~ Fixed 2026-11-27 (`5f0e64b`): it now allows everything and lists the sitemap.
3. **Viewport `maximum-scale=1.0`** on `index.html` (check the other pages) stops pinch zoom, which fails WCAG 1.4.4.
4. ~~**Unoptimised images.**~~ Fixed in Phase 3: portraits are 800 and 1200 px WebP with `srcset`, `sizes`, `width`/`height`; the hero has `fetchpriority="high"`; venue images and logos are lazy. Originals live in `src/originals/`. To change an image: edit the original, run `npm run images`, commit the WebP. Phase 3 is merged to `main`; the user checked the pages on 2026-11-27 and they look good (Lighthouse not run).
5. **Render-blocking third-party CSS.** Open Sans and Lexend are fixed in Phase 3. The Material Symbols stylesheet (full font for one menu icon) still loads on every page.
6. **Load overlay hides content until `window.load`.** This delays visible content until all images are fetched, which hurts LCP. If JS fails, the overlay never hides. `index.html` also inlines the overlay style, duplicating `main.css`.
7. **Duplicated per-page JS.** The burger and resize wiring is repeated in all 8 entries.
8. **Webpack config duplication.** The dev config lists pages by hand, while the prod config uses a `pages` array. They can drift apart.
9. **Dev build lacks `robots.txt` and `sitemap.xml`**, (the dev image rule now includes `webp`).
10. ~~**Committed build output.**~~ Fixed 2026-11-27 (Phase 0): `dist/` and `dev/` are git-ignored, and Netlify builds `dist/`.
11. ~~**No custom 404 page.**~~ `src/404.html` exists (built to `dist/404.html`, served by Netlify for unknown URLs).
13. **Landmarks, headings and podcast text.** Fixed in Phase 4 (branch `phase-4-landmarks-and-content`, 4 commits). Checked by grep and build; the user checked visuals, Tab/skip link, the Spotify widget and the screen reader on 2026-11-27 and all looked good. Merge and push to `main` still pending the user's go-ahead. Lighthouse not run. Prod build after Phase 4: HTML files grew 100 to 291 bytes each, `shared.css` 5920 to 6195 bytes, `podcast.css` 446 to 540 bytes, JS unchanged.
14. **ASA text rewrite round two** (branch `asa-text-rewrite-two`, 6 commits, not pushed, spec in `.kiro/specs/ASA-text-rewrite-two/`). Eating disorders and podcast copy reworded, quotes removed, Location section rebuilt, meta descriptions on those two pages changed (no "Specialist", no "expert insights"). Checked by grep and build only. Owner still needs to check the map pin, map legibility on a phone, caption contrast, carousel and layout on the Deploy Preview. Q8 (curly quotes) unanswered: only ‘yes’ is curly.
15. **Two-site Location section** (branch `tweak-to-location-section`, merged to `main` 2026-12-10, spec in `.kiro/specs/tweak-to-location-section/`). Chiswick (86A Chiswick High Road) and Richmond (36 Paradise Road) blocks, two navy-tinted maps, three Richmond photos, JSON-LD with two Places. The old single `venue-map` files and `kiro-notes.md` were removed. Checked by build, grep, JSON parse, section diff and link fetches (all 200; a 200 does not prove the Google listing is right). The owner checked 320 px layout, tab order, map pins and legibility, carousels and the console on the Deploy Preview. Schema.org validator on the live page: 0 errors, 1 warning (top-level `address`, not valid on `Service`). The 1A Belmont Road address was then removed from the JSON-LD at the owner's request (2026-12-10). Not verified: Lighthouse.
12. **Typos in copy and class names**: "Joanna oates" (lowercase "o") on `index.html`, `.affilatesLogo`.

## Working agreements for future changes
- Edit `src/` only. Do not hand-edit `dev/` or `dist/`, and do not commit them.
- A push to `main` deploys to production, so ask before pushing. To check a change before it goes live, open a pull request and use its Netlify Deploy Preview.
- Keep plain HTML/CSS/vanilla JS. Ask before adding a dependency or framework.
- Adding a page means: new `src/<name>.{html,js,css}`, an entry in `webpack.pages.js` (shared by both configs), a redirect rule in `netlify.toml`, a nav link on every page, a `sitemap.xml` entry, and a build check.
- After changes, run `npm run build-prod` and report asset sizes. Lighthouse and a browser are not available in this environment unless confirmed otherwise.
- Text and claims on the site are under ASA review: don't add testimonials, outcome claims or words like "specialist" or "expert" without asking.
- Ask before running `npm run clean`, `npm audit fix --force`, or anything that deletes files.
- Two `css-loader` configs (dev and prod) skip `/fonts/` URLs (`url.filter`). Font files are copied by the build scripts, so keep any new font URL root-relative under `/fonts/`.

## Security audit (2026-12-09)

Phase 7. Nothing here ships to visitors: every package is in `devDependencies`.

### Secrets scan
- `git grep` for key patterns (AWS, Google, Stripe, GitHub, Slack, private keys, `api_key|secret|token|password` assignments), excluding `package-lock.json`: no matches.
- `git ls-files | grep -i -E '\.env|\.pem$|id_rsa'`: no matches.
- `git log --all -S'SITE_RECAPTCHA' --oneline`: no matches.
- Result: no secrets found.

### External links
`grep -c 'target="_blank"'` and `grep -c 'rel="noopener noreferrer"'` per file match: consultations 3/3, eating-disorders 1/1, nutritional-therapy 3/3, qualifications 6/6, all other pages 0/0. Anchors in `eating-disorders.html:75` and `qualifications.html:73-98` were read and each has its own `rel`. No edits needed.

### Dependency audit
- Local Node: v27.0.0-alpha.0.2.0. `netlify.toml` uses `NODE_VERSION = "26"`. The audit ran on a different Node major from the build.
- `npm ci && npm audit`: **25 vulnerabilities (1 low, 6 moderate, 14 high, 4 critical)**. Earlier note of "0 vulnerabilities" (2026-05-16) is out of date. Full output: `/tmp/phase7-audit.txt` (not in repo).
- Dev-server only (`npm start`, not run on Netlify): body-parser, compression, follow-redirects, http-proxy-middleware, launch-editor, node-forge, proxy-addr, qs, shell-quote, sockjs/uuid, webpack-dev-middleware, webpack-dev-server, websocket-driver, ws.
- Build-time (run on Netlify and locally): @babel/core (moderate/low), baseline-browser-mapping (moderate), browserslist (high), cross-spawn (critical, Windows only), fast-uri (high), nanoid (high), postcss (high), source-map-js (high), terser (moderate).
- Image script only (`npm run images`, run locally): sharp (high). Fix is `npm audit fix --force`, which installs sharp 0.35.6, a breaking change.
- All except sharp: "fix available via `npm audit fix`".
- Fixes applied: none yet. Pending user decision.
- Build baseline before any fix: `npm run build-prod` exit 0.

### Dependency fix (2026-12-09)
- Ran `npm audit fix` (no `--force`). Lockfile only, `package.json` unchanged. 25 vulnerabilities reduced to 7 (1 critical, 2 high, 4 moderate).
- Remaining: `sharp` (image scripts only), and `qs`, `uuid`, `websocket-driver`, `sockjs`, `webpack-dev-server` (dev server only). Fixes need `--force` (breaking changes), so they were left.
- `npm run build-prod` exit 0. Total size of `dist/*.js` and `dist/*.css` is 32984 bytes before and after, with identical per-file sizes.

### CSP report-only check (2026-12-09)
- Production headers on `/`, `/contact`, `/thank-you` (curl): `content-security-policy-report-only`, `referrer-policy: strict-origin-when-cross-origin`, `x-content-type-options: nosniff`, `strict-transport-security: max-age=31536000` (sent by Netlify).
- Firefox does not report violations of a report-only policy without `report-uri`, so its console proves nothing about the policy. Messages seen there (Spotify `allow` values, Spotify and Google cookie partitioning, Google frames' own `strict-dynamic` warnings, `longtask`) come from the third-party frames, not this policy.
- Chrome, private window, console: no `[Report Only]` messages, as reported by the site owner. Not recorded per page. Contact form submission and Spotify playback results not reported.
- CSP decisions: none needed. Policy unchanged. `img-src data:` was not tested as unused, so it stays.
- Open Sans preload warning on `/podcast` in Firefox is unrelated to CSP and was not investigated.
- Policy switched to enforcing in the next commit.

### CSP decision after enforcing (2026-12-09)
- Contact form on production, Chrome: after solving the CAPTCHA, the console showed `Refused to connect` (`Fetch API cannot load https://www.google.com/recaptcha/api2/clr?k=...`), four times, from `recaptcha__en.js`. The form still submitted. Spotify player plays.
- Decision: add `https://www.google.com/recaptcha/` to `connect-src`. Reason: reCAPTCHA's script calls this endpoint from the page, so `connect-src 'self'` blocks it. Source added is the same path already allowed in `script-src` and `frame-src`.

### Contact page footer (2026-12-09)
- Reported: at about 1130px width the reCAPTCHA could not be clicked until the page was scrolled. Likely cause (not reproduced, no browser available): the fixed footer (`main.css`, `z-index: 5`) covers the CAPTCHA.
- Change: removed the footer from `contact.html` (its only link pointed to `/contact`) and set `body.contactPage` bottom padding to 2rem. Needs a check at 1130px on the deploy preview.

### Phase 7 close-out (2026-12-09)
- Enforcing CSP and security headers are live on production. Contact form submits and Spotify plays under the enforcing policy. The reCAPTCHA `connect-src` errors are gone after the fix.
- `sharp` upgrade (`npm audit fix --force`) not done. It only affects local image scripts, and the owner chose to ignore it. 7 vulnerabilities remain (1 critical, 2 high, 4 moderate): `sharp`, plus `qs`, `uuid`, `websocket-driver`, `sockjs`, `webpack-dev-server` (dev server only).
- Not confirmed: that nothing embeds the site in a frame (`frame-ancestors 'none'`).
- Rollback if needed: revert `78ae3d3`, or rename the header back to `Content-Security-Policy-Report-Only`.
