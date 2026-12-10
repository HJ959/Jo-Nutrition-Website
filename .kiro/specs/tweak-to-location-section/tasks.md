# Tasks: tweak to the Location section

Implements `design.md`. Requirement references are in brackets. Tasks marked **(ask first)** need Henry's confirmation before running. Tasks marked **(needs browser)** can't be verified in the agent's session. Henry checks them on the Netlify Deploy Preview or with `npm run start` (http://localhost:8080).

Defaults used until the client says otherwise: Q2 Chiswick first, Q3 travel note on, Q5 reception + one room + kitchen or coffee area, Q6 option B (locality and `url` only), Q7 no disabled-access line.

Files in scope:
- HTML: `src/consultations.html`, `src/nutritional-therapy.html`.
- CSS: `src/carousel.css`.
- Scripts and docs: `scripts/make-venue-map.js`, `scripts/optimise-images.js`, `README.md`, `.kiro/steering/project-summary.md`.
- New: `src/originals/venue-map-chiswick.png`, `src/originals/venue-map-richmond.png`, three Richmond photo originals, and their WebP outputs in `src/media/`.

Evidence checked in the repo while writing these tasks (2026-12-10):
- Branch is `main`. The only untracked item is `.kiro/specs/tweak-to-location-section/`.
- `<h2>Location</h2>` is at `consultations.html` line 189 and `nutritional-therapy.html` line 90. Both use `media/venue-map.webp` (lines 198 and 99).
- `consultations.html` JSON-LD `serviceLocation` is at line 35, with `streetAddress` 155A at line 40.
- `carousel.css` has the `.venueMap` rules from line 69 to `.venueMap figcaption` at line 92.
- `optimise-images.js` has `QUALITY = 80` (line 9), the `jobs` array (line 12), the venue-map job (line 22) and the loop `for (const [input, name, width] of jobs)` (line 26).
- `make-venue-map.js` has `LAT`, `LON` (lines 16 and 17), `OUT` (line 26) and `main()` (line 49). It uses `const NAVY = 'rgb(78,109,179)'`.
- `project-summary.md` describes the Location section at lines 66 to 72.

- [ ] 1. Branch and baseline
  - [ ] 1.1 Run `git status`. Expect only the new spec folder as untracked. Leave other files alone.
  - [ ] 1.2 Run `git switch -c tweak-to-location-section`. The uncommitted spec files come with it.
  - [ ] 1.3 Run `npm run build-prod`. Save `ls -l dist/media`, `wc -c dist/*.css` and `wc -c dist/consultations.html dist/nutritional-therapy.html` to `/tmp/location-before.txt` (outside the repo). This is the baseline for the size report [R9.6].
  - [ ] 1.4 Commit the spec files: `Add Location section tweak spec`. **(ask first)** if Henry would rather keep them uncommitted.

- [ ] 2. Find the site details [R4.6, R4.9, R5.1]
  - [ ] 2.1 Fetch https://thegreenhouserooms.com/contact-us/. Record, for both sites, the address, the nearest station and the walk time. These set the travel notes and map `alt` text. If the page differs from "Near Turnham Green tube station" or "Five minutes' walk from Richmond station", use the page's wording [R4.6].
  - [ ] 2.2 Find coordinates for 86A Chiswick High Road and for the Richmond site. For each, take the Google Maps place pin and the Nominatim result. Record both and today's date. Use the Google pin. If the two disagree by more than about 30 m, stop and ask Henry [R4.8, R4.9].
  - [ ] 2.3 Fetch https://thegreenhouserooms.com/our-richmond-therapy-rooms/ and list the photos with their sizes and any credit. Choose reception, one room and the kitchen or coffee area (Q5). Skip any source under 640 px wide.
  - [ ] 2.4 **(ask first)** Show Henry the three chosen Richmond photos before wiring them in [design section 4, step 1].

- [ ] 3. Make the two maps [R4.1 to R4.3, R4.8, R4.9]
  - [ ] 3.1 In `scripts/make-venue-map.js`, replace `LAT`, `LON` and `OUT` with a `SITES` list of `{ name, lat, lon, out }` for `chiswick` and `richmond`. Output files are `venue-map-chiswick.png` and `venue-map-richmond.png` in `src/originals/`. Keep zoom, size, crop, `NAVY` and pin style as shared constants.
  - [ ] 3.2 Wrap the body of `main()` in `for (const site of SITES)`. Leave `toTile`, `fetchTile` and the pin SVG unchanged. Write each PNG only after all its tiles have arrived. Keep the 500 ms gap between tile requests and the existing User-Agent. Keep the existing `catch` that exits 1.
  - [ ] 3.3 Update the header comment: both sites, the source of each coordinate (Google pin and Nominatim result), the date checked, run command, "needs network access", and the OSM attribution requirement [R8.1].
  - [ ] 3.4 Run `node scripts/make-venue-map.js`. Expect about 30 tile requests over about 16 s. If a fetch fails (no network, blocked, HTTP error), stop and tell Henry. Don't retry in a loop.
  - [ ] 3.5 Open both PNGs with the image reader. Check the pin sits on the map, the size is 640x427 and street labels are readable.
  - [ ] 3.6 In `scripts/optimise-images.js`, add `['venue-map-chiswick.png', 'venue-map-chiswick', 640]` and `['venue-map-richmond.png', 'venue-map-richmond', 640]` to `jobs`. Leave the old `venue-map` job in place for now [R4.3].

- [ ] 4. Add the Richmond photos [R5.1, R5.2, R5.6]
  - [ ] 4.1 Download the largest version of each approved photo to `src/originals/` as `richmond-reception.jpg`, `richmond-room.jpg` and `richmond-kitchen.jpg` (adjust the names to the real subjects and file types).
  - [ ] 4.2 Check each ratio is close to 3:2, as the Chiswick set is (`node -e` with `sharp(...).metadata()`).
  - [ ] 4.3 Add three jobs to `jobs`, width 640. Match the naming style of the existing Chiswick room jobs.
  - [ ] 4.4 Run `npm run images`. Note the size of each new WebP. Run `git status`. Expect only the new files as added. If other WebP files show as modified, **(ask first)** before running `git checkout -- <file>` on them.
  - [ ] 4.5 If any Richmond file is over 60 KB, add an optional fourth element `quality` to the job tuple. The change is `for (const [input, name, width, quality = QUALITY] of jobs)` and `.webp({ quality })`. Lower that file to no less than 70. If it still fails, pick another photo and repeat from 4.1 [R5.6].
  - [ ] 4.6 Open each new WebP with the image reader. Write its `alt` text from what the photo shows, in the form "Bright therapy room with two armchairs and plants, The Greenhouse Therapy Rooms, Richmond." Keep the leading "Image of" if the Chiswick alts have it [R5.4].
  - [ ] 4.7 Commit tasks 3 and 4 together: `Add Chiswick and Richmond venue maps and Richmond photos`.

- [ ] 5. Location section on `consultations.html` [R1 to R3, R5, R7]
  - [ ] 5.1 Read `src/consultations.html` lines 185 to 240. Note the exact markup of the three Chiswick `<img>` tags (`src`, `alt`, `width`, `height`, `loading`) and the carousel controls.
  - [ ] 5.2 Replace the section with the design's block. Keep the HTML comment "keep identical to the same section in the other page" above it [R7.3]. Contents, in order:
    - `h2` "Location".
    - One opening sentence naming Chiswick, Richmond and Zoom [R1.2].
    - Contact link text "Addresses and directions for both rooms (opens in a new tab)", `href="https://thegreenhouserooms.com/contact-us/"`, `target="_blank"`, `rel="noopener noreferrer"` [R2].
    - `div.locationSite` for Chiswick: `h3`, travel note, `figure.venueMap` with `media/venue-map-chiswick.webp` (640x427, lazy), the `figcaption` OSM credit link, then the carousel.
    - `div.locationSite` for Richmond: the same shape with `media/venue-map-richmond.webp` and the three Richmond photos.
  - [ ] 5.3 Google Maps links use design option A: `https://www.google.com/maps/search/?api=1&query=The+Greenhouse+Therapy+Rooms+86A+Chiswick+High+Road+London` for Chiswick, and the equivalent with the Richmond address from task 2.1. Both open in a new tab with `rel="noopener noreferrer"` [R4.5].
  - [ ] 5.4 Map `alt` text names the site and a landmark but no street address, and ends "Opens Google Maps in a new tab." [R4.6].
  - [ ] 5.5 Carousel `aria-label` is "Photos of The Greenhouse Therapy Rooms, Chiswick" and "..., Richmond". Each Chiswick photo `alt` keeps its wording and ends ", The Greenhouse Therapy Rooms, Chiswick." Leave `role`, `tabindex="0"`, `width`, `height`, `loading`, Previous/Next buttons and `data-dir` as they are [R5.3 to R5.5].
  - [ ] 5.6 Check the section text has no street address or postcode [R1.3].

- [ ] 6. JSON-LD on `consultations.html` [R6]
  - [ ] 6.1 Replace the single `serviceLocation` object (line 35) with the two-Place array from the design: name, `url` and `addressLocality` only (Q6 option B). Remove the 155A `streetAddress`.
  - [ ] 6.2 Leave `provider.address` ("1A Belmont Road, Chiswick, W4 5UL") unchanged [R6.3].
  - [ ] 6.3 Check the block parses: extract the `<script type="application/ld+json">` content and run it through `JSON.parse` in a one-line Node script [R6.4].

- [ ] 7. Location section on `nutritional-therapy.html` [R7]
  - [ ] 7.1 Read `src/nutritional-therapy.html` lines 85 to 140.
  - [ ] 7.2 Paste the same block as task 5.2, with the same comment. Don't add JSON-LD (the page has none).
  - [ ] 7.3 Diff the two sections using the real line ranges: `diff <(sed -n 'A,Bp' src/consultations.html) <(sed -n 'C,Dp' src/nutritional-therapy.html)`. Expect no output, or only indentation [R7.1].

- [ ] 8. CSS [R7.4]
  - [ ] 8.1 Append the `.locationSite { margin-top: 2rem; }` rule to the end of `src/carousel.css`, after `.venueMap figcaption`, with the comment `/* One block per Greenhouse site in the Location sections */`.
  - [ ] 8.2 Run `grep -n "carousel.css" src/*.js`. Confirm only `consultations.js` and `nutritional-therapy.js` import it. No new imports.
  - [ ] 8.3 Commit tasks 5 to 8 together, so markup and CSS never land apart: `Split Location section into Chiswick and Richmond blocks`.

- [ ] 9. Build and automated checks [R9]
  - [ ] 9.1 Run `npm run build-prod`. It must pass with no new warnings [R9.1].
  - [ ] 9.2 For both pages, list each `src="media/..."` inside the Location section and confirm the file exists in `dist/media/` [R9.3].
  - [ ] 9.3 Run `grep -rn "venue-map\.webp\|venue-map\.png\|155A" src scripts`. The only allowed hit is the old `venue-map` job in `optimise-images.js`, plus the old files themselves. Any other hit is a bug [R9.2].
  - [ ] 9.4 For both pages in `dist/`, run `grep -o "<h[1-6]" <page> | sort | uniq -c`. Confirm one `h1`, `h2` "Location", two `h3`, and no skipped levels [R7.2].
  - [ ] 9.5 Fetch each external link and record the status: Contact page, both Greenhouse site pages, both Google Maps search links, and the OSM copyright link. For the Chiswick Maps link, check the result shows 86A. If a link needs a browser to judge, say so [R9.5].
  - [ ] 9.6 Compare with `/tmp/location-before.txt`. Report the size of each new file in `dist/media/`, the CSS bundle sizes before and after, and the Location section's media weight before and after. Use measured numbers from `dist/media/` [R5.6, R9.6].

- [ ] 10. Remove the old map **(ask first)** [R4.3]
  - [ ] 10.1 Once task 9.3 is clean, ask Henry before deleting `src/originals/venue-map.png` and `src/media/venue-map.webp`, and the `venue-map` job in `optimise-images.js`.
  - [ ] 10.2 After approval, delete them with `git rm`, then rerun `npm run images`, `npm run build-prod` and the grep from task 9.3. Expect no hits.

- [ ] 11. Documentation [R8]
  - [ ] 11.1 README "Images" step 5: "The two venue maps (Chiswick and Richmond) are regenerated with `node scripts/make-venue-map.js` (needs network access), then `npm run images`." Name `venue-map-chiswick` and `venue-map-richmond` [R8.2].
  - [ ] 11.2 `.kiro/steering/project-summary.md` lines 66 to 72: new order (`h2`, one-sentence opening with Zoom, Contact link, then per site `h3`, travel note, `figure.venueMap`, carousel), the two map files and their sizes, the JSON-LD with two Places, and the zoom 18 / 1280x854 tip. Update the line 58 and 59 table notes if they mention the address [R8.3].
  - [ ] 11.3 Add an entry to the numbered notes in `project-summary.md` (after item 14) saying what changed, that nothing is pushed, and what was not verified.
  - [ ] 11.4 Commit: `Update docs for two-site Location section`. Include task 10 deletions in a separate commit: `Remove old single venue map`.

- [ ] 12. Owner review **(needs browser)** [R9.4, R9.6]
  - [ ] 12.1 **(ask first)** Ask Henry before `git push -u origin tweak-to-location-section`. Netlify then builds a Deploy Preview.
  - [ ] 12.2 Give Henry this checklist for mobile and desktop widths:
    - At 320 px there is no horizontal scroll on either page [R3.5, R9.4].
    - Tab order: Contact link, Chiswick map, Chiswick carousel (track, Previous, Next), Richmond map, Richmond carousel. Focus rings are visible.
    - Each map's pin sits on the right building. Labels are readable on a phone.
    - Tapping each map opens the right Google Maps listing in a new tab. Chiswick shows 86A.
    - Both carousels work (swipe, arrow keys on the track, buttons) and each one moves independently.
    - Browser dev tools console shows no CSP violations (README "Adding a page", step 7).
    - Travel notes match the Contact page.
  - [ ] 12.3 If the maps are too soft on 2x screens, switch to zoom 18 and 1280x854, regenerate, and update `width`/`height` on both pages. Each map then weighs about 100 KB or more, so do this only if Henry or the client asks.
  - [ ] 12.4 Merge to `main` only after Henry approves **(ask first)**.

## Not verified by the agent
Layout at 320 px, map legibility, keyboard behaviour, focus rings, CSP console check, Schema.org validator, Lighthouse scores, and whether the Google Maps links open the right listing in a browser.

## Open items
- **Q4 follow-up:** if the Greenhouse or its photographer objects, delete the Richmond `div.carousel` and its three images. The Richmond heading, note and map stay.
- **Q2, Q3, Q5, Q6, Q7:** the client may change these. Q2 and Q3 edit the markup in two places. Q5 repeats tasks 4.1 to 4.7. Q6 option A adds `streetAddress` and `postalCode` per Place. Q7 adds one `p` after the Contact link.
- **Copy check:** the new opening sentence replaces "Consultations are conducted;" and "Or Online via Zoom". The client should see the wording.
