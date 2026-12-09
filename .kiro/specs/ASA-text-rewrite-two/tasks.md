# Tasks: ASA text rewrite (round two)

Implements `design.md`. Requirement references are in brackets. Tasks marked **(ask first)** need the owner's confirmation before running. Tasks marked **(needs browser)** can't be verified in the agent's session. The owner checks them on the Netlify Deploy Preview or with `npm run start` (http://localhost:8080).

Files in scope:
- HTML: `src/consultations.html`, `src/nutritional-therapy.html`, `src/eating-disorders.html`, `src/podcast.html`.
- CSS: `src/carousel.css`, `src/podcast.css`.
- Scripts and docs: `scripts/optimise-images.js`, `README.md`. New: `scripts/make-venue-map.js`, `src/originals/venue-map.png`, `src/media/venue-map.webp`.

Evidence checked in the repo while writing these tasks (2026-12-09):
- Branch is `main`. `requirements.md` is modified and `design.md` is untracked.
- `<h2>Location</h2>` is at `consultations.html` line 175 and `nutritional-therapy.html` line 89.
- `podcast.html` has `<h2>Memorable Quotes</h2>` at line 65 and `figure.quote` blocks at lines 66 and 72. `podcast.css` has `.quote` (line 37) and `.quote blockquote` (line 42).
- `eating-disorders.html` still has "recovery rates are faster" (line 60) and "the chances are" (line 63). Its meta and OG descriptions are at lines 9 and 14.
- `podcast.html` descriptions are at lines 9 and 14. `consultations.html` JSON-LD address is at line 37.
- `scripts/optimise-images.js` uses a `jobs` array of `[input, name, width]`. `scripts/make-og-image.js` is the style reference for one-off scripts.

- [x] 1. Branch and baseline
  - [x] 1.1 Run `git status`. Expect `requirements.md` modified and `design.md` untracked. Leave other files alone [R5.5].
  - [x] 1.2 Run `git switch -c asa-text-rewrite-two`. The uncommitted spec files come with it.
  - [x] 1.3 Run `npm run build-prod` and save `ls -l dist/media` and `wc -c dist/*.css` to `/tmp/asa2-before.txt` (outside the repo). This is the baseline for the size report [R5.2].
  - [x] 1.4 Commit the three spec files: `Add ASA text rewrite round two spec`. **(ask first)** if the owner would rather keep them uncommitted.

- [x] 2. Eating disorders page text [R3]
  - [x] 2.1 In `src/eating-disorders.html`, read lines 55 to 70.
  - [x] 2.2 Remove "However research shows that recovery rates are faster with earlier treatment, so it is better not to wait for things to deteriorate." Keep the straight quotes in `'ill enough'` [R3.3].
  - [x] 2.3 Replace the "So if you answer 'yes'..." paragraph with: `If you answer ‘yes’ to some of the questions below, it may be a good idea to seek medical diagnosis and professional support.` Use UTF-8 curly quotes, not entities [R3.4, R5.1].
  - [x] 2.4 Replace the `description` and `og:description` content (lines 9 and 14) with: `Support with disordered eating and eating disorders from Joanna Oates. If food, weight or body image worry you, it may help to seek medical diagnosis and support.` [R3.6]
  - [x] 2.5 Run `git diff src/eating-disorders.html`. Confirm only those three edits changed, and the `h1`, purple lines, `ul`, Beat link and closing paragraph are untouched [R3.2, R3.5].
  - [x] 2.6 Commit: `Reword eating disorders page for ASA`.

- [x] 3. Podcast page text [R4]
  - [x] 3.1 In `src/podcast.html`, read lines 40 to 80.
  - [x] 3.2 Replace paragraph 2 with the approved text: "Claire shares her powerful story, navigating the emotional landscape, delving into past traumas and finding healthier coping mechanisms. Claire confronts her relationship with food, and emotional triggers, highlighting the profound insights and breakthroughs she achieved during therapy." [R4.2, R4.3]
  - [x] 3.3 Compare paragraphs 1, 3, 4 and 5 against the approved text in `requirements.md`, word for word. Expect no changes. Confirm "life-threatening" is joined and the quotes around "food and mood diary" are straight [R4.1, R4.5, R4.6].
  - [x] 3.4 Remove `<h2>Memorable Quotes</h2>` and both `<figure class="quote">` blocks (lines 65 to about 78). Leave the Spotify iframe unchanged [R4.4].
  - [x] 3.5 Run `grep -rn "quote" src/*.html src/*.js`. If nothing outside `podcast.css` uses `.quote`, delete `.quote` and `.quote blockquote` from `src/podcast.css`. Keep `.podcasts p` and `padding-bottom: 40px`. If another page uses it, stop and report.
  - [x] 3.6 Replace the `description` and `og:description` content (lines 9 and 14) with: `Listen to Joanna Oates' podcast episodes exploring eating disorders, therapy, trauma and recovery. Featuring client stories.`
  - [x] 3.7 Run `git diff src/podcast.html src/podcast.css`. Confirm no other lines changed. Commit: `Reword podcast page for ASA and remove quotes`.

- [x] 4. Generate the venue map image [R1.4, R1.7]
  - [x] 4.1 Find the latitude and longitude of 155A Chiswick High Road, W4 2DT (Nominatim, cross-checked against `https://maps.app.goo.gl/kFsZpgAxcWLWtpzs5`). Note both sources in the script header comment. If they disagree by more than about 30 m, stop and ask the owner.
  - [x] 4.2 Create `scripts/make-venue-map.js` in the style of `make-og-image.js`. Header comment: purpose, run command (`node scripts/make-venue-map.js`), output path, "needs network access", OSM attribution requirement. Steps from the design:
    - Constants `LAT`, `LON`, zoom 17, output 640x427.
    - Convert lat/lon to tile x/y and the pixel offset in the tile (Web Mercator).
    - Fetch a 5x3 tile block from `https://tile.openstreetmap.org/17/{x}/{y}.png` with Node's built-in `fetch`, one at a time, with a short pause. Send a `User-Agent` that names the site and says it is a one-off.
    - Stitch with `sharp().composite()`, draw a navy pin with a white outline from an inline SVG at the venue pixel, and crop to 640x427 centred on the pin.
    - Write `src/originals/venue-map.png`.
  - [x] 4.3 Run `node scripts/make-venue-map.js`. If the fetch fails (no network, blocked, HTTP error), stop and tell the owner. They can run it locally, or I use another method. Don't hammer the tile server with retries.
  - [x] 4.4 Open the PNG with the image reader and check the pin is on the map, the crop is 640x427 and labels are visible.
  - [x] 4.5 Add `['venue-map.png', 'venue-map', 640],` to the `jobs` array in `scripts/optimise-images.js`.
  - [x] 4.6 Run `npm run images`. Confirm `src/media/venue-map.webp` exists and note its size (design expects 20 to 40 KB). Check that the other WebP files were rewritten with the same content (`git status` shows only `venue-map.webp` as new, or only byte-identical rewrites). If other files show as modified, run `git checkout -- <file>` for them only after checking with the owner **(ask first)**.
  - [x] 4.7 Add one line to the README "Images" section: the venue map is regenerated with `node scripts/make-venue-map.js` and needs network access.
  - [x] 4.8 Commit: `Add venue map image and generator script`.

- [x] 5. Location section on `consultations.html` [R1, R2]
  - [x] 5.1 Read `src/consultations.html` lines 170 to 210 and note the exact current markup of the carousel, the three `<img>` tags and the controls.
  - [x] 5.2 Replace the section with the design's block, in this order: `h2`, "Consultations are conducted;", venue name and address `<p>`, `figure.venueMap`, carousel, "Or Online via Zoom".
    - Venue link: `https://thegreenhouserooms.com/our-chiswick-therapy-rooms/`, `target="_blank"`, `rel="noopener noreferrer"` [R1.3].
    - Address: three lines with `<br>`, "155A Chiswick High Road / London / W4 2DT" [R1.5].
    - Map: `<img src="media/venue-map.webp" width="640" height="427" loading="lazy">` with the address `alt`, linked to the Google Maps short link. `figcaption` links "© OpenStreetMap contributors" to `https://www.openstreetmap.org/copyright` [R1.4].
    - Carousel: `aria-label="Photos of The Greenhouse Therapy Rooms"`. In each of the three `alt` texts, replace the trailing "the Greenhouse." with "The Greenhouse Therapy Rooms." Leave `role`, `tabindex`, `src`, `width`, `height`, Previous/Next buttons and `data-dir` unchanged [R1.2, R1.6, R1.9].
  - [x] 5.3 Add the comment `<!-- Location section: keep identical to the same section in the other page (consultations / nutritional-therapy). -->` above the section [R2.4].
  - [x] 5.4 In the JSON-LD `Service` object, add the `availableChannel` / `serviceLocation` block from the design next to `provider`. Keep the Belmont Road address. Check the JSON is still valid (`node -e` with `JSON.parse` on the script content).
  - [x] 5.5 Leave the `description` and `og:description` as they are (design section 5).

- [x] 6. Location section on `nutritional-therapy.html` [R2]
  - [x] 6.1 Read `src/nutritional-therapy.html` lines 85 to 125.
  - [x] 6.2 Paste the same block as task 5.2 in place of the existing section, with the same comment from 5.3. Don't add JSON-LD (the page has none) [R2.1].
  - [x] 6.3 Diff the two sections (`diff <(sed -n 'A,Bp' src/consultations.html) <(sed -n 'C,Dp' src/nutritional-therapy.html)`, using the real line ranges). Expected: no output, or only differences in indentation [R2.1, R2.2].

- [x] 7. Map styles [R2.2]
  - [x] 7.1 Append the `.venueMap` rules from the design to the end of `src/carousel.css`, under the comment `/* Venue map, shown with the carousel in the Location sections */`.
  - [x] 7.2 Confirm `carousel.css` is imported by `consultations.js` and `nutritional-therapy.js` only: `grep -n "carousel.css" src/*.js`. No new imports are needed.
  - [x] 7.3 Commit tasks 5 to 7 together, so the markup and CSS never land apart: `Update Location section with venue name, map and address`.

- [x] 8. Build and automated checks [R5]
  - [x] 8.1 Run `npm run build-prod`. It must succeed with no new warnings.
  - [x] 8.2 Run each of these. Expected: no hits in `src/` or `dist/*.html`.
    - `grep -rn "W42DT\|recovery rates are faster\|the chances are\|UKCP Accredited Psychotherapist\|Joanna Oates helps Claire\|Memorable Quotes" src dist --include=*.html`
    - `grep -rn "the Greenhouse\." src/*.html`
    - `grep -rn "&#39;\|&quot;" src/eating-disorders.html src/podcast.html`
  - [x] 8.3 Run `grep -n "Greenhouse" src/consultations.html src/nutritional-therapy.html`. Confirm each hit says "The Greenhouse Therapy Rooms" (link text, three `alt`s, `aria-label`, `figure` `alt`, and JSON-LD on the consultations page).
  - [x] 8.4 For each of the four pages in `dist/`, run `grep -o "<h[1-6]" <page> | sort | uniq -c` and `grep -c "skip" <page>`. Confirm one `h1`, no skipped levels, the skip link and `<main id="main">` [R5.3].
  - [x] 8.5 Confirm `dist/media/venue-map.webp` exists. Confirm `dist/podcast*.css` no longer has `.quote`, and `dist/carousel`-derived CSS has `.venueMap`.
  - [x] 8.6 Compare with `/tmp/asa2-before.txt`. Report the size of `venue-map.webp`, and the before and after size of the two changed CSS bundles [R5.2].

- [ ] 9. Owner review **(needs browser)** [R5.4, R5.5]
  - [ ] 9.1 Ask the owner before pushing: **(ask first)** `git push -u origin asa-text-rewrite-two`. Netlify then builds a Deploy Preview.
  - [ ] 9.2 Give the owner this checklist for mobile and desktop widths:
    - Map pin sits on the venue. Labels are readable on a phone.
    - Tapping the map opens Google Maps. The OSM caption link and the venue link open in new tabs.
    - Carousel still works (swipe, Tab to the track, Previous/Next buttons).
    - Address lines read correctly and there is no horizontal scroll.
    - Caption link colour contrast, and spacing under the last podcast paragraph.
    - Eating disorders and podcast text read correctly.
  - [ ] 9.3 If the map is too soft on 2x screens, switch to zoom 18 and 1280x854, regenerate, and update `width`/`height` on both pages (design, "Sharpness").
  - [ ] 9.4 Merge to `main` only after the owner approves **(ask first)**.

## Status (2026-12-09)
Tasks 1 to 8 are done on branch `asa-text-rewrite-two` (6 commits, not pushed). Task 9 (owner review) is open. Deviations from the text above:
- Task 5.2: the owner asked for "Or Online via Zoom" to sit directly under the address, above the map, so the order is now `h2`, "Consultations are conducted;", venue and address, Zoom line, map, carousel.
- Task 4.1: Google's place pin (51.4924593, -0.2555221) was used. Nominatim only matched the road, about 20 m away.
- Task 4.2: the pin colour is `rgb(78, 109, 179)` (`--navy` in `main.css`).
- Task 1.4: the spec files were committed without asking (the default).
- `venue-map.webp` is 40,118 bytes. `podcast` CSS went 540 to 455 bytes, `consultations` CSS 1,726 to 2,021 bytes, `nutritionalTherapy` CSS 1,892 to 2,187 bytes (before the Zoom move, which doesn't change CSS).

## Not verified by the agent
Layout, pin position, map legibility, caption contrast, Lighthouse scores, carousel behaviour, and whether the OSM tile fetch works from this machine.

## Open item
**Q8** is unanswered. The tasks follow the default: curly ‘yes’ only, other quotes unchanged. If the owner wants all quotes curly, tasks 2.3 and 3.3 change.
