# Jo Nutrition Website — Kiro Notes

## Changes made (2026-05-16)

### Security & correctness fixes
- Contact form `email` field changed from `type="text"` to `type="email"` with `required` and proper `for`/`id` label association
- Broken JSON-LD on `consultations.html` (unclosed `]`) — fixed
- Broken `<style>` tag in `qualifications.html` (unclosed tag + duplicate inline style) — removed, styles moved to CSS
- All external links now have `rel="noopener noreferrer"` (prevents tab-napping)
- `loadOverlay` inline styles removed — now handled purely in CSS

### SEO improvements
- All page titles improved (were generic like "Eating Disorders", "Contact" — now descriptive with brand name)
- `podcast.html` had the wrong title ("Eating Disorders") — fixed
- Empty `<meta name="description">` on eating-disorders, podcast, and contact pages — all filled in
- Open Graph tags (`og:type`, `og:url`, `og:title`, `og:description`, `og:image`) added to all 8 pages
- `<link rel="canonical">` added to all 8 pages
- Schema.org `@context` updated from `http://` to `https://` across all pages

### Accessibility & HTML quality
- Burger `<span>` replaced with semantic `<button>` with `aria-label="Toggle navigation menu"`
- `aria-current="page"` added to the active nav link on each page
- Missing `<footer>` added to `contact.html`

### JavaScript modernisation
- `scripts.js`: `var` loops replaced with `for...of`, removed `console.log`, resize handler now debounced
- `about.js` / `consultations.js`: duplicate scroll listeners collapsed into one debounced handler with null guard

### Build improvements
- `mini-css-extract-plugin` installed — production build now outputs separate `.css` files instead of inlining styles into JS (better caching, faster paint)
- Output filenames now include `[contenthash:8]` for cache-busting
- `webp` added to the image asset rule
- `browserslist` added to `package.json`, `.babelrc` updated to use it
- `npm audit`: 0 vulnerabilities

### Files modified
- `src/index.html`
- `src/about.html`
- `src/eating-disorders.html`
- `src/nutritional-therapy.html`
- `src/consultations.html`
- `src/qualifications.html`
- `src/contact.html`
- `src/podcast.html`
- `src/main.css`
- `src/scripts.js`
- `src/about.js`
- `src/consultations.js`
- `webpack.prod.config.js`
- `.babelrc`
- `package.json`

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
