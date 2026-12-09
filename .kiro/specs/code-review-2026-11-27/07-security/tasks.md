# Phase 7 Tasks: Security Headers, CSP and Audit

Implements `design.md`. Requirement references are in brackets. Tasks marked **(ask first)** need user confirmation before running. Tasks marked **(needs deploy)** can't be done in the agent's session. They need a Netlify deploy preview or production, and the user runs them or reports the result.

Files in scope:
- Config: `netlify.toml`.
- Docs: `kiro-notes.md` (audit, scan, header check, CSP decisions), `README.md` (one line in "Adding a page").
- HTML: `src/*.html`, only if the link check finds a missing `rel`.

Evidence checked in the repo while writing these tasks (2026-12-09):
- `netlify.toml` has redirects and cache headers for `/*.js`, `/*.css` and `/fonts/*`. It has no security headers.
- `target="_blank"` and `rel="noopener noreferrer"` counts match in every file: consultations 3/3, eating-disorders 1/1, nutritional-therapy 3/3, qualifications 6/6, all others 0/0. Task 5 re-checks this, because the design says to compare counts.
- The working tree is on `main`. `07-security/design.md` is untracked.

- [x] 1. Baseline
  - [x] 1.1 Run `git status`. Leave uncommitted `.kiro/` files alone unless you agree to commit them. Keep code commits to `netlify.toml`, `README.md` and `kiro-notes.md`.
  - [x] 1.2 Create branch `phase-7-security`. The report-only commit and the enforce commit must be revertable alone.
  - [x] 1.3 Read `kiro-notes.md` to match its heading and date style before adding to it.

- [x] 2. Secrets scan [R3.1, R3.4]
  - [x] 2.1 Run the three commands from design section 4: the `git grep` for key patterns, `git ls-files | grep -i -E '\.env|\.pem$|id_rsa'`, and `git log --all -S'SITE_RECAPTCHA' --oneline`.
  - [x] 2.2 For each hit, say whether it is a real secret or a false match (for example a CSS `token` word). Do not print a real secret value into `kiro-notes.md`. Name the file and line only. If a real secret is found, stop and report it (**ask first** before any history rewrite).
  - [x] 2.3 Record the commands, date and result under a "Security audit" heading in `kiro-notes.md`.

- [x] 3. External link check [R3.2, R3.3]
  - [x] 3.1 Run `grep -c 'target="_blank"' src/*.html` and `grep -c 'rel="noopener noreferrer"' src/*.html`. Counts must match per file.
  - [x] 3.2 Read `eating-disorders.html` line 75 and the multi-line anchors in `qualifications.html`. Confirm each `target="_blank"` anchor has its own `rel`, not just that the counts match.
  - [x] 3.3 If one is missing, add `rel="noopener noreferrer"` and commit: `Add rel to external link`. Do not touch the email address or phone number.
  - [x] 3.4 Record the counts in `kiro-notes.md`.

- [x] 4. Dependency audit [R2]
  - [x] 4.1 Check `node -v` against `NODE_VERSION = "26"` in `netlify.toml`. If they differ, say so in the record.
  - [x] 4.2 Run `npm ci && npm audit`. Save the full output outside the repo (for example `/tmp/phase7-audit.txt`).
  - [x] 4.3 Under "Security audit" in `kiro-notes.md`, record the date, the summary line and each advisory (package, severity, fix available). Mark each as build-time or dev-server only. All packages are in `devDependencies`, so none ship to visitors.
  - [x] 4.4 **(ask first)** Propose fixes. Run `npm audit fix` only if you agree. Never run `npm audit fix --force` without explicit approval.
  - [x] 4.5 If a fix ran, run `npm run build-prod` and compare `wc -c dist/*.js dist/*.css` with a build taken before the fix. Commit lockfile changes alone: `Update dependencies per npm audit`.

- [x] 5. Add the report-only headers [R1.1 to R1.4]
  - [x] 5.1 Append the `[[headers]]` rule for `/*` from design section 1 to `netlify.toml`, after the `/fonts/*` rule. Use `Content-Security-Policy-Report-Only`, not the enforcing name. Copy the policy string exactly. Do not list Google Fonts [R1.3].
  - [x] 5.2 Check the file parses: `python3 -c "import tomllib;tomllib.load(open('netlify.toml','rb'))"`. Expected: no error.
  - [x] 5.3 Run `npm run build-prod`. Expected: exit 0 (headers are not part of the build, this only confirms nothing else broke).
  - [x] 5.4 Commit: `Add security headers and report-only CSP`.
  - [x] 5.5 **(ask first)** Push the branch to get a Netlify deploy preview. Pushing is outside what I do without your say-so.

- [x] 6. Check the preview [R1.4, R1.7, R1.8] **(needs deploy)**
  - [x] 6.1 Run `curl -sI <preview-url>/ | grep -i -E 'content-security|x-content|referrer'` for `/`, `/contact` and `/thank-you`. Record the output in `kiro-notes.md`. If no preview exists, record "not checked on a live deployment".
  - [x] 6.2 Open the pages `/`, `/about`, `/eating-disorders`, `/nutritional-therapy`, `/consultations`, `/qualifications`, `/podcast`, `/contact`, plus `/thank-you` and a bad URL for the 404. In a private window with extensions off, check the console for `[Report Only] Refused to ...`. Do this at mobile and desktop width.
  - [x] 6.3 On `/contact`: the reCAPTCHA checkbox renders and the challenge opens. Submit a test message. It redirects to `/thank-you` and appears in Netlify Forms.
  - [x] 6.4 On `/podcast`: the Spotify player loads and plays. Ignore errors from inside the Spotify frame.
  - [ ] 6.5 Confirm with the owner that nothing embeds the site in a frame (not confirmed) (`frame-ancestors 'none'`).
  - [x] 6.6 Send me the console messages. I will not guess at them.

- [x] 7. Fix violations [R1.6]
  - [x] 7.1 For each message, choose: add the source, remove the cause, or ignore (extension noise). Record each decision in this file under "CSP decisions" below and in `kiro-notes.md`.
  - [x] 7.2 Style violations: follow "If styles are blocked" in the design, in order. If Netlify injects `<style>` blocks, stop and ask.
  - [x] 7.3 Script violations: no `unsafe-inline` for scripts. Use a hash of the exact script, or treat Netlify's nonce integration as a separate decision.
  - [x] 7.4 If `img-src data:` shows as unused, remove it.
  - [x] 7.5 List any inline scripts or styles that remain. The expected list is empty, apart from JSON-LD blocks.
  - [x] 7.6 Commit each policy change alone, for example `Allow <source> in CSP`.

- [x] 8. Enforce [R1.5, R1.8]
  - [x] 8.1 Rename `Content-Security-Policy-Report-Only` to `Content-Security-Policy` in `netlify.toml`. Keep one key only.
  - [x] 8.2 Commit: `Enforce Content-Security-Policy`. This commit is the one to revert if production breaks.
  - [x] 8.3 **(needs deploy)** On the new preview, repeat 6.1 to 6.4: headers, no blocked requests, reCAPTCHA, form submission, Spotify.

- [x] 9. README [design "Risks"]
  - [x] 9.1 In `README.md` under "Adding a page", add a step: "Open the page with the dev tools console and check for CSP violations on the deploy preview." Keep the numbering.
  - [x] 9.2 Commit: `Note CSP check in Adding a page`.

- [x] 10. Merge and production check **(ask first, needs deploy)**
  - [x] 10.1 Merge to `main` only with your approval. Netlify then deploys.
  - [x] 10.2 Repeat the header check from 6.1 on production, and submit one contact form. Netlify already sends `Strict-Transport-Security` on its HTTPS domains, so check it appears in the output and note it. No rule is added.
  - [x] 10.3 Rollback if the form or podcast breaks: set the header back to `Content-Security-Policy-Report-Only` or delete the line, then deploy.

- [x] 11. Final report
  - [x] 11.1 Report: header output (or "not checked on a live deployment"), console result per page, form and Spotify results, `npm audit` output with date, secret-scan and link-count output.
  - [x] 11.2 State what was not run: Lighthouse and a browser, and any step still waiting on a deploy.

## CSP decisions
Filled in during task 7. Empty until the report-only check has run.

| Message | Decision | Reason |
|---|---|---|
| `Refused to connect` to `https://www.google.com/recaptcha/api2/clr` (after solving the CAPTCHA, Chrome, production) | Added `https://www.google.com/recaptcha/` to `connect-src` | reCAPTCHA's script calls it from the page. Same path already allowed in `script-src` and `frame-src`. Gone on re-check |
| Firefox: Spotify `allow` values, cookie partitioning, Google frames' `strict-dynamic` warnings, `longtask` | Ignore | Come from the Spotify and Google frames, not this policy |
| Firefox: font preload on `/podcast` not used | Ignore here | Not a CSP message. Not investigated |

## Decisions already made (design.md, 2026-12-09)
1. One `[[headers]]` rule for `/*`, not HTML-only paths.
2. `Referrer-Policy: strict-origin-when-cross-origin`.
3. No `Permissions-Policy`, `Cross-Origin-*` or `report-uri`.
4. No HSTS rule. Netlify sends it.
5. Report-only first, then enforce in a separate commit.

## Outcome (2026-12-09)
- Done on production: headers, enforcing CSP, `connect-src` fix, `npm audit fix`, secrets scan, link check, README step.
- Deviations: no deploy preview was used. The report-only PR was merged to `main`, then checked on production. Task 6.2 was checked in Chrome on `/contact` and `/podcast` only. Not every page was checked in the console.
- Not done: 6.5 (frame embedding not confirmed with the owner). `sharp` upgrade left, since it only affects local image scripts (owner: ignore). Lighthouse and a browser run by me were not available.
