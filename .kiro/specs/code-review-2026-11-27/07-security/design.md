# Phase 7 Design: Security Headers, CSP and Audit

Covers R1 to R3 in `requirements.md`. Checked against the repo on 2026-12-09, after Phase 5 and 6.

## What I found in the repo

| Area | Finding | Evidence |
|---|---|---|
| Security headers | None set. `netlify.toml` has only cache headers for `/*.js`, `/*.css`, `/fonts/*` | `netlify.toml` |
| Inline scripts | Only `<script type="application/ld+json">` blocks (index, about, consultations, qualifications, contact). These are data blocks. Browsers do not execute them and CSP `script-src` does not apply to them | `grep '<script' src/*.html` |
| Inline `<style>` and `style=""` | None in `src/*.html` | same grep |
| Inline event handlers (`onclick=`) | None | same grep |
| Inline styles from JS | `scripts.js:32` sets `arrow.style.display`. This uses the CSSOM, which `style-src` does not block | `grep '\.style\.' src` |
| Production CSS | Extracted to files by `MiniCssExtractPlugin`. No `style-loader` in `webpack.prod.config.js`, so no injected `<style>` tags | `webpack.prod.config.js` |
| External resources | Spotify iframe (`https://open.spotify.com/embed/...`, `podcast.html:55`). reCAPTCHA, injected by Netlify at deploy time (not in the source). Everything else is same-origin: fonts (`/fonts/open-sans-latin.woff2`), images, favicons, manifest | grep for `https?://` in `src/*.js`, `src/*.css`; Phase 5 hand-off |
| Form | `action="/thank-you"`, same origin. Plain HTML POST, no `fetch` | `contact.html:70` |
| External links | Every `target="_blank"` link seen in the grep has `rel="noopener noreferrer"`. The `eating-disorders.html:75` and multi-line anchors in `qualifications.html` need the check in R3 below | grep |
| Third-party CSS or fonts | None (Phase 3 and 5) | Phase 5 hand-off |

Consequence: the policy can be strict. No `unsafe-inline` is needed for scripts, and none is expected for styles. R1.6 should end with an empty list of inline scripts and styles, apart from JSON-LD.

## Unknowns

- **What Netlify injects for reCAPTCHA.** The source has only `<div data-netlify-recaptcha="true">`. Netlify replaces it at deploy time. The CSP cannot be tested with `npm start`, only on a deploy preview or production. Google documents the allowances as `script-src https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/` and `frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/` ([FAQ](https://developers.google.com/recaptcha/docs/faq)). I could not confirm from Netlify's docs whether their injection adds an inline script or style. The report-only stage answers this.
- **Whether the reCAPTCHA widget needs inline styles on the host page.** If the console shows a `style-src` violation, see "If styles are blocked" below.
- **Spotify.** The embed loads inside its own iframe, so its internal requests are governed by Spotify's headers, not ours. Our policy only needs `frame-src https://open.spotify.com`. Spotify's own CSP can show errors for logged-in users (it refuses to frame `accounts.spotify.com`). Those are not caused by this site's policy.

## Design

### 1. Headers (R1.1, R1.2)

One rule in `netlify.toml`, after the existing cache rules:

```toml
# Security headers. Applies to every path, including the 404 and thank-you pages.
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Content-Security-Policy-Report-Only = "default-src 'self'; script-src 'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; frame-src https://open.spotify.com https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
```

Why each directive:

| Directive | Value | Reason |
|---|---|---|
| `default-src` | `'self'` | Fallback for anything not listed (manifest, media, workers) |
| `script-src` | self, two reCAPTCHA paths | Own hashed bundles, plus reCAPTCHA `api.js` and its second script from gstatic. No `unsafe-inline` |
| `frame-src` | Spotify, two reCAPTCHA hosts | The podcast iframe and the reCAPTCHA challenge frames |
| `style-src` | `'self'` | Extracted CSS files only |
| `img-src` | `'self' data:` | Own WebP and favicons. `data:` is for the reCAPTCHA badge and any small inline icons. Remove it if the report-only stage shows it is unused |
| `font-src` | `'self'` | Self-hosted WOFF2 only. Google Fonts is not listed (R1.3) |
| `connect-src` | `'self'` | No `fetch` or XHR in the site code |
| `object-src` | `'none'` | No plugins |
| `base-uri` | `'self'` | Blocks injected `<base>` tags |
| `form-action` | `'self'` | The form posts to `/thank-you` on this origin |
| `frame-ancestors` | `'none'` | Nobody can embed the site in a frame. Replaces `X-Frame-Options`. Not honoured in `<meta>`, so it must be a header |

Choices I made that you can change:

- **`Referrer-Policy: strict-origin-when-cross-origin`.** Matches the example in R1.1. Outbound links to the therapy rooms, Google Maps and Spotify get the site origin only. Same-site navigation keeps the full path.
- **Header on `/*`, not only HTML paths.** The headers are small and harmless on assets. Netlify's path matching has no clean "HTML only" form with extensionless URLs, so a single rule is simpler. This also means R1.7 can be checked on any page.
- **No `Permissions-Policy`, `Cross-Origin-*` or `report-uri`.** Not in the requirements. The site uses no camera, location or similar APIs, and a report endpoint needs a service. The browser console is enough at this size. Say so if you want them.
- **HSTS.** Netlify sends `Strict-Transport-Security` on its HTTPS domains already. I will note that in the check and not add a rule.

### 2. Rollout (R1.4, R1.5, R1.7, R1.8)

Two commits so the enforcing switch can be reverted alone.

1. **Report-only.** Commit the rule above (with `Content-Security-Policy-Report-Only`) on a branch. Push it, and open the Netlify deploy preview.
2. **Check on the preview.**
   - `curl -sI <preview-url>/ | grep -i -E 'content-security|x-content|referrer'` for `/`, `/contact` and `/thank-you`. Record the output (R1.7). If no preview is available, record "not checked on a live deployment".
   - Open every page in the sitemap, plus `/thank-you` and a bad URL for the 404. Check the console for `[Report Only] Refused to ...` messages. The pages are index, about, eating-disorders, nutritional-therapy, consultations, qualifications, podcast, contact.
   - On `/contact`, confirm the reCAPTCHA checkbox renders and the challenge opens. Submit a test message and confirm the redirect to `/thank-you`. Confirm the submission arrives in Netlify Forms.
   - On `/podcast`, confirm the Spotify player loads and plays.
   - Test mobile width and one private window with extensions off, because extensions add their own console noise.
3. **Fix violations.** For each message, decide: add the source, remove the cause, or ignore (extension noise). Record each decision in `tasks.md`.
4. **Enforce.** Rename the key to `Content-Security-Policy`. Do not keep both. Repeat the page, form and podcast checks once on the preview, then merge.
5. **Production check.** After merge, repeat the header check and one form submission on production. This is needed because the reCAPTCHA injection is the part that cannot be tested locally.

Rollback: delete the line or put it back to `Content-Security-Policy-Report-Only`. Netlify applies it on the next deploy.

### If styles are blocked

Only act if the console shows it. Options in order of preference:

1. Add the exact blocked source to `style-src` if it is a URL (for example a Google `https://www.gstatic.com/recaptcha/` path).
2. If the violation is an inline `style` attribute set by the reCAPTCHA script, add `style-src-attr 'unsafe-inline'`. This covers attributes only, not `<style>` blocks or scripts, and the requirement bans `unsafe-inline` only for scripts.
3. If `<style>` blocks are injected by Netlify's own injection, stop and ask. A hash would break when Netlify changes the block.

### If scripts are blocked

`unsafe-inline` for scripts is not an option (R1.6). If Netlify injects an inline script, the choices are a hash of that exact script, or Netlify's nonce-based CSP integration ([docs](https://docs.netlify.com/manage/security/content-security-policy/)). The nonce integration needs a Netlify plan feature and an edge function. Treat it as a separate decision if it comes up.

### 3. Dependency audit (R2)

1. `npm ci && npm audit`. Run from the repo root on the Node version in `netlify.toml` (26).
2. Record the date, `npm audit` summary line and the list of advisories under a new "Security audit" heading in `kiro-notes.md`. The README is a setup guide, so the log is the better place.
3. For each advisory, say whether the package is a build-time dev dependency or ships to visitors. Every dependency in `package.json` is in `devDependencies`, so nothing ships to visitors. The risk is the build machine and the dev server, not the site.
4. Propose fixes. `npm audit fix` (without `--force`) can be run if the user agrees. `--force` is never run without approval.
5. Run `npm run build-prod` after any fix and compare the file sizes in `dist/`.

### 4. Secrets and links (R3)

Run and record the output of:

```sh
# R3.1: common key patterns in tracked files
git grep -n -I -E 'AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|sk_(live|test)_|ghp_[0-9A-Za-z]{36}|xox[baprs]-|-----BEGIN [A-Z ]*PRIVATE KEY|(api[_-]?key|secret|token|passw(or)?d)\s*[:=]'
git ls-files | grep -i -E '\.env|\.pem$|id_rsa'
git log --all -S'SITE_RECAPTCHA' --oneline

# R3.2: every target="_blank" has rel="noopener noreferrer" (multi-line anchors included)
grep -c 'target="_blank"' src/*.html
grep -c 'rel="noopener noreferrer"' src/*.html
```

- The counts for `target="_blank"` and `rel="noopener noreferrer"` must match per file. Mismatches are fixed by adding `rel`. Several anchors span two lines, so the check compares counts and does not rely on one-line matches.
- The reCAPTCHA keys: Netlify's built-in reCAPTCHA needs no keys in the repo. If the site later uses its own keys, they go in Netlify environment variables (`SITE_RECAPTCHA_KEY`, `SITE_RECAPTCHA_SECRET`) and never in `netlify.toml` (R3.4). The grep above checks for this.
- R3.3: no edit to the email address or phone number. They are public.

## Files changed

| File | Change |
|---|---|
| `netlify.toml` | New `[[headers]]` rule for `/*` |
| `kiro-notes.md` | Audit result, scan result, header check, CSP decisions |
| `src/*.html` | Only if the link check finds a missing `rel` |

No source, webpack or build-script changes are planned.

## Verification

Maps to the Verification list in `requirements.md`:

- Header output from the preview for `/`, `/contact` and `/thank-you`, or "not checked on a live deployment".
- Console check per page, with the result of each (clean or the decision taken).
- Contact form test on the preview and again on production. Spotify playback check.
- `npm audit` output with date.
- Secret-scan and link-count output.

## Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Netlify's reCAPTCHA injection needs a source not in the policy | Form shows no CAPTCHA, so submissions fail | Report-only first. Check on the preview. One-line rollback |
| `frame-ancestors 'none'` blocks a legitimate embed of the site | None known | The site is not embedded anywhere. Confirm with the owner |
| Browser extensions add console noise | False violations | Check in a clean private window |
| A later page adds an inline script or an external image | Blocked in production | Add a line to the README "Adding a page" list: check the console for CSP violations |
