# Phase 5 Tasks: Menu, Contact Form and Carousel

Implements `design.md`. Requirement references are in brackets. Tasks marked **(ask first)** need user confirmation before running. Tasks marked **(needs browser)** can't be verified in the agent's session. The user runs them with `npm run start` (http://localhost:8080, or `http://<machine-ip>:8080` on a phone).

**Status: all tasks done. Merged to `main` and pushed 2026-12-09, plus one follow-up commit that closes the 1367 px breakpoint gap (`max-width: 1367.98px`). Not done: screen reader checks on the menu and carousel.**

Files in scope:
- 9 HTML files: `index`, `about`, `eating-disorders`, `nutritional-therapy`, `consultations`, `qualifications`, `podcast`, `contact`, `404`.
- 9 page JS files with the same `navMenuMover` wiring (`grep -c navMenuMover src/*.js` gives 3 in each).
- `src/main.css`, `src/scripts.js`, `src/contact.css`, `src/about.css`, `src/consultations.css`, `src/nutritional-therapy.css`.
- New: `src/carousel.css`, `src/carousel.js`, `src/thank-you.html`, `src/thank-you.js`.
- Edited: `webpack.pages.js`, `netlify.toml`.

Evidence checked in the code while writing these tasks:
- Each of the 9 HTML files has 8 `collapsable` links (`grep -c collapsable`). `main.css` has `.collapsable` at line 205 and `#burger.material-symbols-outlined` rules at lines 247, 267, 297, 317 and 342.
- `scripts.js` sets `style.display` on each link and only re-shows them above 900 px.
- `index.html` lines 24 to 28 load Material Symbols and have both Google `preconnect` links.
- `contact.html` has no `autocomplete`, no `required` on the textarea, no `action`, and plain text email and phone.
- `contact.css` has `outline: none` and a `--purple` 1 px border.
- `consultations.css` and `nutritional-therapy.css` each have `.venueSlideshow`, `.venueSlide` and `@keyframes venueFade`. `consultations.html` line 179 has `aria-label` on a bare `div`.
- `.arrow span` has `animation: animate 2s infinite` in `about.css`, `consultations.css` and `nutritional-therapy.css`.
- `webpack.pages.js` lists 9 entries and `netlify.toml` has redirects for 7 `.html` pages (no `404`).

- [x] 1. Record the baseline
  - [x] 1.1 Run `git status`. The working tree has uncommitted spec files under `.kiro/`. Commit or stash them only if you agree, otherwise leave them and keep code commits to `src/` and config files.
  - [x] 1.2 Create branch `phase-5-interactive-ui`. Each task below that ends in a commit can be reverted alone.
  - [x] 1.3 Run `npm run build-prod`. Save the byte sizes of `dist/*.js` and `dist/*.css` per page.
  - [x] 1.4 Save the counts from `grep -c 'collapsable' src/*.html`, `grep -c 'material-symbols' src/*.html` and `grep -c 'googleapis' src/*.html`.

- [x] 2. Menu CSS [R1.1, R1.3, R1.6, R1.8]
  - [x] 2.1 In `src/main.css`, delete the `.collapsable` rule, the `#burger.material-symbols-outlined` and `:hover` rules in the MOBILE and TABLET blocks, the `#burger.material-symbols-outlined` rule in the DESKTOP block, and the `display: block` line in `.topnav a` in the MOBILE and TABLET blocks. Read each block first. Leave other rules alone (Phase 6 tidies them).
  - [x] 2.2 Add `.burger`, `.burger:hover`, `.navLinks`, the `max-width: 1367px` block (`.topnav` `z-index: 6`, `.navLinks` hidden, column, `max-height` with `100vh` then `100dvh`, `overflow-y: auto`, and `.topnav.open .navLinks { display: flex }`) and the `min-width: 1368px` block (`.burger { display: none }`), as written in the design.
  - [x] 2.3 Check `.topnav a` `float` and `text-align` rules still make sense for links inside `.navLinks`. Check that `body` top padding for each breakpoint is unchanged.
  - [x] 2.4 Do not commit alone. The CSS and markup go together in task 4 (the nav breaks if only one is changed).

- [x] 3. Menu JS [R1.1, R1.2, R1.3, R1.7]
  - [x] 3.1 Replace `src/scripts.js` with the `init()` from the design (`.open` toggle, `aria-expanded`, Escape closes and focuses the burger, `matchMedia('(min-width: 1368px)')` `change` listener resets to closed). Remove `navMenuMover`, `bigWindowMenuShower` and the resize timer.
  - [x] 3.2 In each of the 9 page JS files, replace the `import { navMenuMover, bigWindowMenuShower }` line and the `DOMContentLoaded` block with `import { init } from './scripts'` and `document.addEventListener('DOMContentLoaded', init)`. Remove `window.navMenuMover`. Keep the CSS imports, the `module.hot` block and page-specific code (the scroll handler in `about.js`, `consultations.js` and `nutritional-therapy.js`).
  - [x] 3.3 Run `grep -rn 'navMenuMover\|bigWindowMenuShower' src`. Expected: no output.

- [x] 4. Menu markup in all 9 HTML files [R1.2, R1.4, R1.5, R1.8]
  - [x] 4.1 Replace the burger button with the design markup: `id="burger" class="burger" type="button" aria-label="Menu" aria-controls="site-menu" aria-expanded="false"` and the inline SVG.
  - [x] 4.2 Wrap the 8 links in `<div id="site-menu" class="navLinks"> ... </div>` and remove `collapsable` from every link. Keep `active` and `aria-current="page"` as they are. Write the change as a script (`sed` or a small node script) and then read the diff of at least 2 files, because the nav is identical in all 9.
  - [x] 4.3 Remove the Material Symbols `<link rel="stylesheet">` and both Google `preconnect` links from all 9 files. Keep the Open Sans `preload`.
  - [x] 4.4 Run the checks. Expected: no output from `grep -rn 'collapsable\|material-symbols\|googleapis\|gstatic' src`, and 1 for each file from both `grep -c 'aria-controls="site-menu"' src/*.html` and `grep -c 'id="site-menu"' src/*.html`.
  - [x] 4.5 Run `npm run build-prod` and confirm it succeeds.
  - [x] 4.6 Commit tasks 2 to 4: `Replace menu with class-based toggle and inline SVG burger`.

- [x] 5. Contact form [R2.1 to R2.5, R2.7, R2.8, R2.11]
  - [x] 5.1 In `src/contact.html`, wrap the email in `<a href="mailto:hello@joannaoates.com">` and the phone in `<a href="tel:+447812087347">`. Keep the visible text as it is.
  - [x] 5.2 Add `autocomplete="email"` to the email input. Add `required` to the textarea. Add `aria-describedby` to both fields and a `<span class="fieldError" id="...">` after each, with the wording in the design. Do not add a name field.
  - [x] 5.3 Add `action="/thank-you"` to the form. Leave `netlify-honeypot`, `data-netlify="true"`, the hidden subject, the honeypot paragraph and the `data-netlify-recaptcha` div unchanged.
  - [x] 5.4 In `src/contact.css`, remove `outline: none`, change the border to `1px solid var(--navy)`, replace the `:focus` rule with the `:focus-visible` rule (2 px navy outline, 2 px offset), add `min-height: 44px` to `button[type=submit]`, and add `.fieldError` (hidden) with the `:user-invalid ~ .fieldError` rules in their own rule.
  - [x] 5.5 Calculate the contrast with a script: navy on white (resting border, expect at least 3:1), navy on the form background `--grey-fade` (focus ring), and the error colour `rgb(160, 0, 30)` on `--grey-fade` (expect at least 4.5:1). Read the real variable values from `main.css` first, and report the numbers.
  - [x] 5.6 Commit with task 6: the `action` points at the new page.

- [x] 6. Thank-you page [R2.6]
  - [x] 6.1 Create `src/thank-you.html` from `404.html`: same head, `noindex`, no canonical, no Open Graph, unique `<title>` and meta description, skip link, header and nav (no `active` link), `<main id="main" tabindex="-1" class="container defaultMargin">`, `<h1>Thank you</h1>`, the text "Thank you. Your message has been sent.", and a link "Back to the home page". No footer.
  - [x] 6.2 Create `src/thank-you.js` in the same form as the updated `404.js`.
  - [x] 6.3 Add `{ chunk: 'thankYou', template: 'thank-you.html', script: 'thank-you.js' }` to `webpack.pages.js`.
  - [x] 6.4 Add a `/thank-you.html` to `/thank-you` redirect (`status = 301`, `force = true`) to `netlify.toml`, in the form of the existing ones.
  - [x] 6.5 Do not add a nav link on the other pages or a `sitemap.xml` entry. Leave `robots.txt` as it is.
  - [x] 6.6 Run `npm run build-prod`. Confirm `dist/thank-you.html` exists and `dist/sitemap.xml` does not mention it. In `dist/contact.html` confirm `data-netlify`, `netlify-honeypot`, `data-netlify-recaptcha`, `action="/thank-you"`, `autocomplete="email"` and 2 `required` attributes survive the minifier.
  - [x] 6.7 Commit tasks 5 and 6: `Improve contact form and add thank-you page`.

- [x] 7. Carousel [R3.1 to R3.5, R3.8]
  - [x] 7.1 Create `src/carousel.css` with the rules from the design.
  - [x] 7.2 Create `src/carousel.js` with `initCarousels()` from the design.
  - [x] 7.3 In `consultations.html` and `nutritional-therapy.html`, replace the `venueSlideshow` block (`consultations.html` line 179) with the carousel markup. Keep each image's `src`, `alt`, `width`, `height` and `loading="lazy"` exactly. Remove the `venueSlide` class from the images. Read `nutritional-therapy.html` first, because its images or alt text may differ from `consultations.html`.
  - [x] 7.4 In `consultations.js` and `nutritional-therapy.js`, import `./carousel.css` and `initCarousels`, and call it in the same `DOMContentLoaded` handler as `init`.
  - [x] 7.5 Delete `.venueSlideshow`, `.venueSlide`, its `nth-child` rules and `@keyframes venueFade` from `consultations.css` and `nutritional-therapy.css`.
  - [x] 7.6 Run `grep -rn 'venueSlide\|venueFade' src`. Expected: no output.
  - [x] 7.7 Commit: `Replace auto-fading venue slideshow with scroll-snap carousel`.

- [x] 8. Arrow motion [R3.6, R3.7]
  - [x] 8.1 In `about.css`, `consultations.css` and `nutritional-therapy.css`, remove `animation: animate 2s infinite` from `.arrow span`. Add `@media (prefers-reduced-motion: no-preference) { .arrow span { animation: animate 2s 2; } }`. Leave the delay rules and `@keyframes animate` where they are.
  - [x] 8.2 Run `grep -rn 'animation\|@keyframes' src`. Expected: only the arrow rules, the two arrow delays and `@keyframes animate` in the 3 files.
  - [x] 8.3 Run `grep -rn 'infinite' src`. Expected: no output.
  - [x] 8.4 Commit: `Limit arrow animation and respect reduced motion`.

- [x] 9. Build and size report [Verification]
  - [x] 9.1 Run `npm run build-prod` and `npm run build-dev`. Both must succeed with no new warnings.
  - [x] 9.2 Compare `dist/*.js` and `dist/*.css` sizes per page with task 1.3. Report each page's change in bytes. Expected: menu JS smaller on every page, carousel JS added on 2 pages, CSS slightly changed on the 2 carousel pages.
  - [x] 9.3 Run `grep -rn 'collapsable\|material-symbols\|googleapis\|gstatic' src dist`. Expected: no output.
  - [x] 9.4 Run `grep -rn 'style.display' src`. Expected: only the arrow handlers.
  - [x] 9.5 Check every `href` and `src` in `dist/thank-you.html` and `dist/contact.html` resolves to a file in `dist/`.

- [x] 10. Browser and device checks **(needs browser, user runs)**
  - [x] 10.1 Resize and rotate test at 375, 768, 1024, 1367, 1368 and 1400 px. Record: one nav pattern only, one row at 1368 px and up, menu closed after crossing 1368 px, open menu scrolls in landscape (667 by 375) and sits over the footer. Also record the R1.6 finding for 901 to 1367 px (did both patterns show, did the links wrap), since the design could not measure it.
  - [x] 10.2 Compare the desktop nav spacing at 1368 and 1400 px with the live site.
  - [x] 10.3 Keyboard-only walkthrough, recorded as done or not done: menu (Tab, Enter, Escape returns focus to the burger), form (focus ring, error messages), carousel (Tab to the track, arrow keys scroll, buttons work).
  - [x] 10.4 Screen reader check, recorded as done or not done: `aria-expanded` on the burger, the carousel name, the form error messages. **If the form errors are not announced well enough, stop and ask before moving to the JS handler (design option C, R2.10).** Result: form errors pass. Menu and carousel screen reader checks not done.
  - [x] 10.5 Swipe test on a real touch screen. Test the carousel with JS blocked (it must still scroll and swipe).
  - [x] 10.6 Test with `prefers-reduced-motion: reduce` in devtools: the arrow is static and the carousel buttons scroll without smooth animation.
  - [x] 10.7 Compare the venue section with the live site visually.

- [x] 11. Form end-to-end test **(ask first, needs deploy preview)** [R2.9]
  - [x] 11.1 Ask whether a deploy preview is available. Pushing the branch to get one needs your confirmation.
  - [x] 11.2 If yes, submit a test message, confirm the thank-you page shows and the message arrives in Netlify Forms. Done on production after the push (2026-12-09): thank-you page shows and the form works.
  - [x] 11.3 If no, record "not tested end to end" in this file. Not needed.

- [x] 12. Merge **(ask first)**
  - [x] 12.1 Show the commit list and the size report from task 9.
  - [x] 12.2 After confirmation, merge `phase-5-interactive-ui` into `main` and push.
  - [ ] 12.3 Tell Phase 6 that R1.1, R1.3, R2.1 and R2.2 are partly or fully done here (menu `init()`, one `.burger` rule, the arrow copies edited in place but not merged), and tell Phase 7 about the new `thank-you` page and `webpack.pages.js` entry. Phase 6 and Phase 7 notes are in this file and `user-validation.md`, not yet passed on.
