# Phase 6 Design: Code Tidy-up

Covers R1 to R4 in `requirements.md`. Behaviour-preserving clean-ups. Checked against the repo on 2026-12-09, after Phase 5.

## What I found in the repo

Status of each acceptance criterion today:

| Req | Status | Evidence |
|---|---|---|
| R1.1 one `#burger` block | **Done by Phase 5** | `main.css` has one `.burger` block. No `#burger` CSS rule remains (the `id="burger"` stays in HTML for `scripts.js`) |
| R1.2 `float: left` on `.topnav a` | **Open** | `main.css:78`. Two `float: none` overrides remain in the mobile and tablet media blocks |
| R1.3 `.arrow` in one place | **Open** | Full copies in `about.css`, `consultations.css`, `nutritional-therapy.css` (identical apart from blank lines). `main.css` also has `.arrow { pointer-events: none; }` |
| R1.4 rename `.hidden` | **Open** | `main.css:115`. One use: `contact.html:73`, the honeypot `<p>` |
| R1.5 `.affilatesLogo` | **Open** | `qualifications.css:20`, `qualifications.html:69` (one `<img>`). The grep shows only one HTML use, so check for more `<img>` tags with the same class when editing |
| R1.6 `--navy` unchanged | Constraint | No edit planned |
| R1.7 footer `color` | **Open, decision below** | `main.css` `footer { color: var(--white) }` |
| R2.1 one `init()` | **Done by Phase 5** | `scripts.js` exports `init()`. All page entries call it on `DOMContentLoaded` |
| R2.2 no unused global | **Done by Phase 5** | grep finds no `navMenuMover` or `window.` assignment in `src/` |
| R2.3 shared arrow handler | **Open** | Three different copies (below) |
| R2.4 passive scroll listeners | **Open** | The three arrow listeners have no options. `carousel.js` already uses `{ passive: true }` |
| R2.5 JS size | Open | Measure before and after |
| R3.1 `clean` script | **Open** | `rm -R dist/* && rm -R dev/*` fails on an empty folder and on Windows |
| R3.2 dev server host | **Open** | `webpack.dev.config.js` has `host: '0.0.0.0'` |
| R3.3 `sharp` | **Keep** | `scripts/optimise-images.js` and `scripts/make-og-image.js` need it. Check `make-og-image.js` too before closing |
| R3.4 `build-all` from clean checkout | **Open** | `clean` fails if `dist/` or `dev/` is missing, which is the state of a clean checkout |
| R4 README | **Open** | README still has the original setup text only |

Three things worth knowing before choosing the approach:

- **The three arrow scroll handlers differ.**
  - `about.js` and `consultations.js`: hide the arrow 150 ms after scrolling stops. They guard against a missing element.
  - `nutritional-therapy.js`: hides the arrow on the **first** scroll event, and also runs the debounced hide. It has no null guard.
  - `nutritional-therapy.html` already has `#arrow`, so R2.3's "only if that page has an `#arrow`" is satisfied. No new behaviour is being added there.
- **The arrow only matters briefly.** The animation runs 2 iterations of 2 s (about 4 s), so hiding on scroll is a courtesy. The difference between "hide at first scroll" and "hide 150 ms after scrolling stops" is small.
- **The `.arrow` rules are not quite "shared styles redefined".** The three page copies are identical, so they move to `main.css` cleanly. The `transform: translate(...)` line followed by `transform: rotate(0deg)` means the first declaration is dead (the second overrides it). Removing the dead line does not change rendering.

## Design

### 1. CSS (R1)

All edits are in `src/`. One commit per sub-item so each can be reverted alone.

**1.1 Remove `float: left` (R1.2).**
- `.topnav` is `display: flex`, so `float` on its children has no effect. Delete `float: left;` from `.topnav a`.
- Delete the two `float: none;` lines in the mobile and tablet blocks. They only exist to undo the float.
- Keep `text-align: left` in those blocks.

**1.2 Merge `.arrow` into `arrow.css` (R1.3). Decided: you chose a separate file.**
- Create `src/arrow.css` holding one copy of `.arrow` (with the `pointer-events: none` from `main.css` folded in), `.arrow span`, the reduced-motion block, the `nth-child` delays and `@keyframes animate`.
- Delete the copies from `about.css`, `consultations.css` and `nutritional-therapy.css`, and the `.arrow` rule from `main.css`.
- Drop the dead `transform: translate(-50%, -50%);` line.
- `about.js`, `consultations.js` and `nutritional-therapy.js` each add `import './arrow.css'`, next to their other CSS imports (the same pattern as `carousel.css`). Other pages do not load it, so `shared.css` does not grow.
- Cascade check: `.arrow` is positioned by these rules only, and no page CSS overrides it after the move. Import order puts `arrow.css` after `main.css`, as the old page CSS was.

**1.3 Rename `.hidden` to `.honeypot` (R1.4).**
- `main.css`: `.hidden` becomes `.honeypot`. Same `display: none`.
- `contact.html:73`: `class="hidden"` becomes `class="honeypot"`.
- Netlify's honeypot works on the field name (`bot-field`), not the class, so spam filtering is unaffected.
- `normalize.css` has `[hidden]`. That is the HTML attribute and is unrelated. Leave it.

**1.4 Rename `.affilatesLogo` to `.affiliatesLogo` (R1.5).** `qualifications.css` and every `<img>` in `qualifications.html`, using a replace-all on the source files, then grep to confirm zero hits.

**1.5 Footer `color` (R1.7).**
- `footer { color: var(--white) }` sets white text on a near-white (0.85 alpha) background. The only content is `<p><a>`. The `a` sets its own colour in `footer a`, so nothing visible inherits the footer colour.
- Still to check: `p` has no colour rule, so the `<p>` inherits white but has no text of its own. The same footer markup is on all pages (404 has none, `thank-you` was not checked).
- Plan: grep every `<footer>` for text outside an `<a>`. If none, delete the declaration. If one is found, keep it and note the reason in the commit.

**1.6 `--navy` (R1.6).** Not touched. The final grep confirms `--navy: rgb(78, 109, 179)`.

**1.7 Visual check (R1.8).** No browser here. Before and after, I will build `dist/` and diff the minified CSS for the rules I touched, which shows the change is only the intended removals. Pixel equality is **not visually verified**. You check `about`, `consultations`, `nutritional-therapy` (arrow), `contact` (honeypot hidden) and `qualifications` (logos), at mobile, tablet and desktop widths.

### 2. JavaScript (R2)

**2.1 Shared arrow hider (R2.3, R2.4).** Add to `scripts.js` next to `init()`:

```js
export function initScrollArrow() {
  const arrow = document.getElementById('arrow');
  if (!arrow) return;
  let timer;
  document.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { arrow.style.display = 'none'; }, 150);
  }, { passive: true });
}
```

`about.js`, `consultations.js` and `nutritional-therapy.js` import it and call it in their existing `DOMContentLoaded` handler. Their module-level scroll code is deleted.

Options for the shared function:

| Option | Pros | Cons |
|---|---|---|
| A. Separate `initScrollArrow()`, called by the 3 pages (recommended) | `init()` stays small. Pages without an arrow load the code but do not call it | Each of the 3 entries has one more call |
| B. Fold it into `init()` so every page runs it | No per-page call | `init()` does two jobs. It exits early when there is no `#arrow`, so it is harmless but implicit |

One behaviour change: `nutritional-therapy` no longer hides the arrow on the very first scroll event. It hides 150 ms after scrolling stops, like `about` and `consultations`. This is a small difference in a 4 s animation. If you want the old behaviour exactly, I can pass an option, but that adds code for little value. Please confirm.

**2.2 Wiring.** Move the `init()` call so each page entry has the same shape:

```js
import { init, initScrollArrow } from './scripts';
document.addEventListener('DOMContentLoaded', () => { init(); initScrollArrow(); });
```

The other 5 pages keep `document.addEventListener('DOMContentLoaded', init)`. I will not add a further shared wrapper. The hand-off note says the repeated `DOMContentLoaded` block is small, and a shared entry file would change the webpack setup, which is out of scope.

**2.3 Size (R2.5).** `wc -c` on each `dist/*.js` before the first edit and after the last one. The expected result is that the three arrow pages shrink by about 100 to 250 bytes each, and `scripts.js` code (included in each page chunk) grows by about 150 bytes. Since the shared code is bundled into each page, the other pages grow slightly. If a page ends up larger, I will report it. R2.5 says "under its current size", so growth on non-arrow pages is a conflict. Resolution: B above would cost every page; A costs pages that do not call `initScrollArrow()` only the unused export, and webpack's production tree shaking should drop it. I will confirm this in the built files.

### 3. Scripts and tooling (R3)

**3.1 `clean`.** Replace with a short Node script, no new dependency:

```js
// scripts/clean.js: empties dist/ and dev/, recreating them if missing.
const fs = require('fs');
const path = require('path');
for (const dir of ['dist', 'dev']) {
  const p = path.join(__dirname, '..', dir);
  fs.rmSync(p, { recursive: true, force: true });
  fs.mkdirSync(path.join(p, 'media'), { recursive: true });
}
```

`package.json`: `"clean": "node scripts/clean.js"`.

| Option | Pros | Cons |
|---|---|---|
| A. `scripts/clean.js` (recommended) | No dependency. `force: true` ignores a missing folder. Works on Windows | A file to maintain, about 8 lines |
| B. `rimraf` | Familiar | A new devDependency for one command. Needs your approval first (project rule) |

`clean` is destructive, so I will run it only with your approval, and only after you agree this is the version to run. It only touches `dist/` and `dev/`, which are git-ignored.

**3.2 Portability limit.** `build-prod` and `build-dev` still use `cp -r`, which does not run in Windows `cmd`. R3.1 only asks for `clean`. Making the whole build Windows-safe means a `scripts/copy-static.js` replacing the `cp` chain. That fixes a second issue: `build-dev` runs `cp -r src/fonts dev/fonts` without a clean, so a second run can nest `dev/fonts/fonts`. I recommend leaving this out of Phase 6 unless you use Windows. Say if you want it.

**3.3 Dev server (R3.2).** `host: '0.0.0.0'` becomes `host: process.env.HOST || 'localhost'`. Phone testing: `HOST=0.0.0.0 npm start` (documented in README). `open: true` stays. Note that `HOST=... npm start` syntax is for macOS and Linux. On Windows use `set HOST=0.0.0.0 && npm start`. I will document both.

**3.4 `sharp` (R3.3).** Keep. Both scripts under `scripts/` `require('sharp')`.

**3.5 `build-all` from a clean checkout (R3.4).** With 3.1, `clean` creates the folders it needs, so `build-all` runs from a state where `dist/` and `dev/` do not exist. Test by running `node scripts/clean.js` after temporarily moving nothing: simulate a clean checkout with `git clone` into `/tmp`, then `npm ci && npm run build-all`. This does not touch the working copy.

### 4. README (R4)

Add these sections to `README.md`, keeping the existing setup text:

- **Deploying.** Netlify builds on every push to `main` with `npm run build-prod`, publishes `dist/`, and reads `netlify.toml` (build command, Node 26, redirects, cache headers). Pushes to other branches are not built. A pull request gets a Deploy Preview.
- **Dev server.** `npm start`, default `localhost:8080`. `HOST=0.0.0.0 npm start` for a phone on the same network.
- **Images.** Put the original in `src/originals/`, add a job in `scripts/optimise-images.js`, run `npm run images`, commit the WebP output.
- **Adding a page.** Create `src/<name>.{html,js,css}`, add an entry in `webpack.pages.js`, add a redirect in `netlify.toml`, add a nav link on every page, add a `sitemap.xml` entry, run `npm run build-prod`.
- **Project notes.** `kiro-notes.md` is a log of earlier changes. `.kiro/` holds steering notes (`steering/`) and the specs for the 2026-11-27 code review (`specs/`).
- **Scripts.** One line per npm script, including `clean` (deletes `dist/` and `dev/`).

I will check the Phase 2 text in `netlify.toml` before writing, so the README matches the file.

## Order of work

1. Record baseline: `npm run build-prod`, then `wc -c dist/*.js dist/*.css`.
2. R1 in the order 1.1, 1.3, 1.4, 1.2, 1.5. Build after each.
3. R2.
4. R3.1 and R3.3, then `git clone` test for R3.4.
5. R4.
6. Final build, size comparison, verification greps.

## Verification

- `npm run build-all` passes, and also from a fresh `git clone` and `npm ci`.
- `grep -rn "affilates\|navMenuMover\|\.hidden" src/` returns nothing (apart from `overflow-x: hidden` and `[hidden]` in `normalize.css`, which are unrelated).
- `grep -rn "float" src/*.css` shows no float on `.topnav a`.
- `grep -rn "@keyframes animate" src/` shows one hit, in `arrow.css`.
- `grep -rn "addEventListener(.scroll" src/` shows only passive listeners.
- Size table of `dist/*.js` and `dist/*.css`, before and after.
- Manual (you): the pages listed in 1.7, the arrow on the three pages, the honeypot on the contact form, and `HOST=0.0.0.0 npm start` from a phone if you use it.
- Not run here: Lighthouse and a browser.

## Decisions (2026-12-09)

1. Arrow CSS goes in a new `src/arrow.css`, imported by the three arrow pages.
2. `nutritional-therapy` hides its arrow 150 ms after scrolling stops, like the other two pages.
3. The `cp` chain in the build scripts is left as is. Windows support for the full build is out of scope for Phase 6.
4. `clean` is a Node script (`scripts/clean.js`), with no new dependency.
