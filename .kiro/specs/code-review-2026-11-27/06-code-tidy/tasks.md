# Phase 6 Tasks: Code Tidy-up

Implements `design.md`. Requirement references are in brackets. Tasks marked **(ask first)** need user confirmation before running. Tasks marked **(needs browser)** can't be verified in the agent's session. The user runs them with `npm run start` (http://localhost:8080).

Files in scope:
- CSS: `src/main.css`, `src/about.css`, `src/consultations.css`, `src/nutritional-therapy.css`, `src/qualifications.css`. New: `src/arrow.css`.
- HTML: `src/contact.html` (honeypot class), `src/qualifications.html` (logo class).
- JS: `src/scripts.js`, `src/about.js`, `src/consultations.js`, `src/nutritional-therapy.js`. New: `scripts/clean.js`.
- Config and docs: `package.json`, `webpack.dev.config.js`, `README.md`.

Evidence checked in the code while writing these tasks (2026-12-09):
- `main.css` has `float: left` at line 78, `.hidden` at line 115 and `footer {` at line 143.
- `.arrow` is defined in `about.css` (line 33), `consultations.css` (line 19) and `nutritional-therapy.css` (line 31).
- `about.js` and `consultations.js` have a debounced scroll listener. `nutritional-therapy.js` has `arrowHider` and a second scroll listener. None use `{ passive: true }`.
- `contact.html` line 73 has `class="hidden"`. `qualifications.html` line 69 has `class="affilatesLogo"`. `qualifications.css` line 20 has `.affilatesLogo`.
- `webpack.dev.config.js` line 17 has `host: '0.0.0.0'`.
- `scripts/make-og-image.js` and `scripts/optimise-images.js` both `require('sharp')`, so `sharp` stays [R3.3].
- The working tree has uncommitted spec files under `.kiro/`, including this folder.

- [ ] 1. Record the baseline
  - [ ] 1.1 Run `git status`. Leave the uncommitted `.kiro/` files alone unless you agree to commit them. Keep code commits to `src/`, `scripts/`, `package.json`, `webpack.dev.config.js` and `README.md`.
  - [ ] 1.2 Create branch `phase-6-code-tidy`. Each commit below can be reverted alone.
  - [ ] 1.3 Run `npm run build-prod`. Save `wc -c dist/*.js dist/*.css` to a file outside the repo (for example `/tmp/phase6-before.txt`) [R2.5].
  - [ ] 1.4 Save the minified CSS rules for the selectors you will touch (`.topnav a`, `.arrow`, `.hidden`, `.affilatesLogo`, `footer`) for the before and after diff [R1.8].

- [ ] 2. Remove `float: left` [R1.2]
  - [ ] 2.1 In `src/main.css`, delete `float: left;` from `.topnav a` (line 78). Delete the two `float: none;` lines in the mobile and tablet blocks. Keep `text-align: left`. Read each block first.
  - [ ] 2.2 Run `grep -n float src/main.css`. Expected: no float on `.topnav a` or its overrides.
  - [ ] 2.3 Run `npm run build-prod`. Commit: `Remove redundant float from nav links`.

- [ ] 3. Rename `.hidden` to `.honeypot` [R1.4]
  - [ ] 3.1 In `src/main.css`, rename `.hidden` to `.honeypot`. Keep `display: none`.
  - [ ] 3.2 In `src/contact.html` line 73, change `class="hidden"` to `class="honeypot"`. Leave `bot-field` and `netlify-honeypot` alone.
  - [ ] 3.3 Run `grep -rn 'class="hidden"\|\.hidden' src`. Expected: no output apart from `normalize.css` `[hidden]` and `overflow-x: hidden`.
  - [ ] 3.4 Run `npm run build-prod`. Confirm `dist/contact.html` has `class="honeypot"` and `netlify-honeypot="bot-field"`. Commit: `Rename .hidden to .honeypot`.

- [ ] 4. Rename `.affilatesLogo` [R1.5]
  - [ ] 4.1 Run `grep -rn affilates src` to list every use, including any extra `<img>` in `qualifications.html`.
  - [ ] 4.2 Replace `affilatesLogo` with `affiliatesLogo` in `src/qualifications.css` and `src/qualifications.html`.
  - [ ] 4.3 Run `grep -rn affilates src`. Expected: no output. Commit: `Fix affiliatesLogo spelling`.

- [ ] 5. Merge `.arrow` into `src/arrow.css` [R1.3]
  - [ ] 5.1 Diff the three page copies (`diff <(sed -n '33,70p' src/about.css) ...`, using the real line ranges) to confirm they match apart from blank lines. If one differs, stop and report it.
  - [ ] 5.2 Create `src/arrow.css` with one copy of `.arrow` (add `pointer-events: none` from `main.css`), `.arrow span`, the `prefers-reduced-motion` block, the `nth-child(2)` and `nth-child(3)` delays and `@keyframes animate`. Drop the dead `transform: translate(-50%, -50%);` line that is followed by `transform: rotate(0deg)`.
  - [ ] 5.3 Delete the arrow rules and `@keyframes animate` from `about.css`, `consultations.css` and `nutritional-therapy.css`. Delete `.arrow { pointer-events: none; }` from `main.css`. Read each file around the edit so nothing else is removed.
  - [ ] 5.4 Add `import './arrow.css';` to `about.js`, `consultations.js` and `nutritional-therapy.js`, after the page's own CSS import so the order matches the old cascade (page CSS was after `main.css`).
  - [ ] 5.5 Run `grep -rn "@keyframes animate" src`. Expected: one hit in `arrow.css`. Run `grep -rn '\.arrow' src/*.css` and confirm hits are only in `arrow.css`.
  - [ ] 5.6 Run `npm run build-prod`. Confirm each of the three `dist` CSS bundles still contains `.arrow` and `@keyframes`, and the other pages' CSS does not. Commit: `Move arrow styles to arrow.css`.

- [ ] 6. Footer `color` [R1.7]
  - [ ] 6.1 For every `<footer>` in `src/*.html` (including `thank-you.html`), list the text that sits outside an `<a>`. Use `grep -n -A6 '<footer' src/*.html` and read the output.
  - [ ] 6.2 If no visible text depends on the inherited colour, delete `color: var(--white)` from `footer` in `main.css`. If one does, keep it and put the reason in the commit message.
  - [ ] 6.3 Build and commit: `Remove unused footer colour` (or `Keep footer colour: <reason>`).

- [ ] 7. Confirm `--navy` [R1.6]
  - [ ] 7.1 Run `grep -n -- '--navy' src/main.css`. Expected: `--navy: rgb(78, 109, 179)`, unchanged. No commit.

- [ ] 8. Shared scroll arrow handler [R2.3, R2.4]
  - [ ] 8.1 Read the scroll code in `about.js` (line 18), `consultations.js` (line 23) and `nutritional-therapy.js` (lines 26 to 30) before editing.
  - [ ] 8.2 Add `initScrollArrow()` from the design to `src/scripts.js`, next to `init()`. It returns early if there is no `#arrow` and registers one `{ passive: true }` scroll listener with a 150 ms debounce.
  - [ ] 8.3 In the three arrow page entries, delete the module-level scroll code (including `arrowHider` in `nutritional-therapy.js`). Import `{ init, initScrollArrow }` and call both in one `DOMContentLoaded` handler. Keep the CSS imports, the `module.hot` block and the carousel call.
  - [ ] 8.4 The other 6 entries keep `document.addEventListener('DOMContentLoaded', init)`.
  - [ ] 8.5 Run `grep -rn "addEventListener(.scroll" src`. Expected: only `scripts.js` and `carousel.js`, both with `{ passive: true }`.
  - [ ] 8.6 Run `npm run build-prod`. Check the non-arrow pages' `dist/*.js` for the string `getElementById("arrow")` (use the real minified form). If it appears, tree shaking did not drop the export. Report it and ask before choosing another approach [R2.5].
  - [ ] 8.7 Commit: `Share scroll arrow handler and make scroll listeners passive`.
  - [ ] 8.8 **(needs browser)** On `about`, `consultations` and `nutritional-therapy`, the arrow animates, then disappears about 150 ms after you stop scrolling. Behaviour change: `nutritional-therapy` no longer hides on the first scroll event.

- [ ] 9. `clean` script [R3.1, R3.4]
  - [ ] 9.1 Create `scripts/clean.js` as in the design. It removes `dist/` and `dev/` with `fs.rmSync(..., { recursive: true, force: true })` and recreates `<dir>/media`. Do not run it yet.
  - [ ] 9.2 Change `package.json` `clean` to `node scripts/clean.js`. Keep every other script as is. `mkdirp` stays, because `build-prod` and `build-dev` use it.
  - [ ] 9.3 **(ask first)** Run `npm run clean`. It deletes the contents of `dist/` and `dev/` (both git-ignored). Confirm `git status` shows no tracked changes from it, and that both folders exist with `media/` afterwards. Run it a second time to confirm it works on an empty folder.
  - [ ] 9.4 Commit: `Replace clean script with a cross-platform Node script`.

- [ ] 10. Dev server host [R3.2]
  - [ ] 10.1 In `webpack.dev.config.js` line 17, change `host: '0.0.0.0'` to `host: process.env.HOST || 'localhost'`. Leave `open: true` and the port as they are.
  - [ ] 10.2 Run `npm run build-dev` and confirm it succeeds. Start `npm start` briefly and check that it logs `localhost:8080`, not a network address, then stop it.
  - [ ] 10.3 Commit: `Bind dev server to localhost by default`.
  - [ ] 10.4 **(needs browser)** If you test on a phone, run `HOST=0.0.0.0 npm start` and open `http://<machine-ip>:8080`.

- [ ] 11. README [R4.1 to R4.3]
  - [ ] 11.1 Read `netlify.toml` (build command, publish directory, Node version, redirects, headers), `webpack.pages.js` and `scripts/optimise-images.js` so the README matches the files.
  - [ ] 11.2 Add the sections from the design to `README.md`, keeping the existing setup text: Deploying, Dev server (both `HOST` forms, macOS/Linux and Windows), Images, Adding a page, Project notes (`kiro-notes.md`, `.kiro/steering/`, `.kiro/specs/`), Scripts (one line each, `clean` deletes `dist/` and `dev/`).
  - [ ] 11.3 Check that every file, folder and command named in the README exists. Use `ls` and `grep` on each.
  - [ ] 11.4 Commit: `Document deploy, dev server, images and adding a page`.

- [ ] 12. Final verification [R2.5, R3.4, Verification]
  - [ ] 12.1 Run `npm run build-prod`. Save `wc -c dist/*.js dist/*.css` to `/tmp/phase6-after.txt`. Report a before and after table. Flag any page whose JS or CSS grew [R2.5].
  - [ ] 12.2 Diff the minified CSS rules saved in 1.4 against the new build. The only differences should be the intended removals and renames [R1.8].
  - [ ] 12.3 Run `grep -rn "affilates\|navMenuMover" src` and `grep -rn "\.hidden" src/*.css`. Expected: no output.
  - [ ] 12.4 Run `grep -rn "@keyframes animate" src`. Expected: one hit, in `arrow.css`.
  - [ ] 12.5 Run a broken-link and missing-asset check on `dist/*.html` (every `href`, `src` and `srcset` that is a local path exists in `dist/`).
  - [ ] 12.6 Clean checkout test. A clone only has committed work, so commit everything first, then run `git clone --branch phase-6-code-tidy /home/henry/Jo-Nutrition-Website /tmp/jn-clean && cd /tmp/jn-clean && npm ci && npm run build-all`. Expected: exit 0. Remove `/tmp/jn-clean` afterwards **(ask first)**.
  - [ ] 12.7 Run `npm run build-all` in the working copy. Expected: exit 0 **(ask first, because it runs `clean`)**.
  - [ ] 12.8 **(needs browser)** Check these pages at mobile, tablet and desktop widths. Pixel equality is **not visually verified** by the agent.
    - `about`, `consultations`, `nutritional-therapy`: arrow position and animation, nav links aligned.
    - `contact`: the honeypot paragraph is not visible, and a test submission still reaches Netlify.
    - `qualifications`: affiliate logos display.
    - Any page: the footer looks the same.
  - [ ] 12.9 Not run here: Lighthouse and a browser. Say so in the report.

## Decisions already made (design.md, 2026-12-09)
1. Arrow CSS goes in `src/arrow.css`, imported by the three arrow pages.
2. `nutritional-therapy` hides its arrow 150 ms after scrolling stops.
3. The `cp` chain in `build-prod` and `build-dev` is left as is. The full build stays macOS/Linux only.
4. `clean` is `scripts/clean.js`, with no new dependency.
