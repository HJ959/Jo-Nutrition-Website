# Design: tweak to the Location section

Covers R1 to R9 in `requirements.md`. Q1 and Q4 are answered. Q2, Q3, Q5, Q6 and Q7 use the recommended answers below unless the client says otherwise.

## What I found in the repo

- The Location markup in `consultations.html` (from line 187) and `nutritional-therapy.html` (from line 88) is identical. Current order: "Consultations are conducted;", venue link and three-line address, "Or Online via Zoom", `figure.venueMap`, one carousel.
- Only these two pages import `carousel.css` and `initCarousels`. `initCarousels()` loops over every `.carousel`, so a second carousel needs no JS change (R7.4).
- `h3` is already coloured `--navy` in `main.css` (line 206, shared with `h2`). No new heading style is needed. `.center` gives `text-align: center`.
- `.carousel` and `.venueMap` are both `width: min(90%, 640px)` and centred, so stacking them aligns.
- The CSP in `netlify.toml` is `img-src 'self' data:` with no map hosts. The new links are navigations, not subresources, so no header change is needed.
- `make-venue-map.js` has the coordinates, zoom and output path as constants for one site. `optimise-images.js` takes `[input, output name, width]` jobs, and output is WebP at quality 80.
- The JSON-LD `serviceLocation` in `consultations.html` is a single Place with the 155A street address.
- `.kiro/steering/project-summary.md` (lines 66-72) describes the current order and the single map, so it needs updating (R8.3).
- No browser is available in this session, so layout at 320 px, map legibility and keyboard behaviour cannot be checked here (R9.4, R9.6). The report will say so.

## Design

### 1. Section markup (R1, R2, R3, R7)

One block, pasted into both pages. The Zoom option moves up into the opening text so it is read before the two maps and two carousels (R1.2).

```html
<!-- Location section: keep identical to the same section in the other page (consultations / nutritional-therapy). -->
<div class="center">
    <h2>Location</h2>
    <p>Consultations are conducted face to face at The Greenhouse Therapy Rooms in Chiswick or Richmond, or online via Zoom.</p>
    <p><a href="https://thegreenhouserooms.com/contact-us/" target="_blank" rel="noopener noreferrer">Addresses and directions for both rooms (opens in a new tab)</a></p>

    <div class="locationSite">
        <h3>Chiswick</h3>
        <p>Near Turnham Green tube station</p>
        <figure class="venueMap">
            <a href="GOOGLE_MAPS_URL_CHISWICK" target="_blank" rel="noopener noreferrer">
                <img src="media/venue-map-chiswick.webp" alt="Map showing The Greenhouse Therapy Rooms in Chiswick, near Turnham Green tube station. Opens Google Maps in a new tab." width="640" height="427" loading="lazy">
            </a>
            <figcaption><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></figcaption>
        </figure>
        <div class="carousel">
            <div class="carouselTrack dropShadow" role="region" aria-label="Photos of The Greenhouse Therapy Rooms, Chiswick" tabindex="0">
                <!-- 3 existing images, alt text gains "Chiswick" -->
            </div>
            <!-- carouselControls unchanged -->
        </div>
    </div>

    <div class="locationSite">
        <h3>Richmond</h3>
        <p>Five minutes' walk from Richmond station</p>
        <figure class="venueMap"> ... same shape, venue-map-richmond.webp ... </figure>
        <div class="carousel"> ... aria-label "Photos of The Greenhouse Therapy Rooms, Richmond" ... </div>
    </div>
</div>
```

| Item | Choice | Reason |
|---|---|---|
| Opening text | One sentence naming Chiswick, Richmond and Zoom | R1.2. The old "Consultations are conducted;" lead-in with a semicolon no longer fits a three-way choice on two lines. This is a copy change the requirements imply, so check it with the client. |
| Contact link | Text says what it gives and that it opens in a new tab, in the visible text | R2.2. Visible text works for sighted and screen reader users, where an `aria-label` alone would hide the warning from sighted users. Existing `a` styles and focus ring apply. |
| Link placement | Directly under the opening text | A visitor who only wants the address does not have to scroll past two maps. |
| Site wrapper | `div.locationSite`, no landmark | A wrapper is enough for spacing and for R7.1's diff. A `section` would add a region landmark for a small block. |
| Travel note | One `p` under each `h3` (Q3 recommended answer) | Lets a visitor judge the trip without an address. "Near Turnham Green tube station" and "Five minutes' walk from Richmond station" must be checked against the Contact page when building (R4.6). If the Contact page gives a different walk time, use its figure. |
| Order | Chiswick, then Richmond (Q2) | Chiswick is the current venue. |
| Stacking | Always stacked, no media query | R3.4. Each block is already 640 px max wide. R3.5 holds because images are `width: 100%` of a `min(90%, 640px)` box. |

**Alt text for Richmond photos.** Written from the real photo once chosen, in the form "Bright therapy room with two armchairs and plants, The Greenhouse Therapy Rooms, Richmond." The existing Chiswick alts keep their wording and end ", The Greenhouse Therapy Rooms, Chiswick." The leading "Image of" stays, as in the previous round.

**Disabled access (Q7).** Not added. If the client agrees, it is one more `p` after the Contact link and does not change the structure.

### 2. CSS (R7.4)

One rule added at the end of `carousel.css`, after `.venueMap figcaption`:

```css
/* One block per Greenhouse site in the Location sections */
.locationSite {
    margin-top: 2rem;
}
```

Nothing else changes. The `.venueMap` rules already give the map its width, ratio and focus ring. The map and the carousel inside a block keep their current spacing (`1rem auto` and `0 auto`).

### 3. Maps (R4)

`make-venue-map.js` becomes a loop over a `SITES` list. Zoom, size, crop and pin style stay as constants, so both maps match.

```js
const SITES = [
  { name: 'chiswick', lat: /* 86A, see below */, lon: /* ... */, out: 'venue-map-chiswick.png' },
  { name: 'richmond', lat: /* Richmond site */, lon: /* ... */, out: 'venue-map-richmond.png' },
];
```

- `main()` does the existing body once per site, inside `for (const site of SITES)`. The `LAT`, `LON` and `OUT` constants move into the list. `toTile`, `fetchTile` and the pin SVG are untouched.
- Tile load: 15 tiles per site at 500 ms apart, so about 8 s per site and 16 s in total, 30 requests. This stays inside OSM's tile policy for a one-off run, and the existing User-Agent stays.
- A failure on one site stops the run (the existing `catch` exits 1), so a half-written pair is visible. Each PNG is written only after its tiles all arrive.
- Header comment: lists both sites, how each coordinate was found, and the date checked (R4.8, R8.1).

**Coordinates (R4.9).** Done in the build, not guessed here. For each site, take the Google Maps place pin and the Nominatim result, record both and the date in the header, and use the Google pin as before. Chiswick moves from 155A to 86A. The Richmond address comes from the Contact page when the script is written.

**Google Maps link.** The short link `maps.app.goo.gl/kFsZpgAxcWLWtpzs5` points to 155A and cannot be reused for Chiswick. Options:

| Option | Link form | Trade-off |
|---|---|---|
| A. Search URL with place name and address text | `https://www.google.com/maps/search/?api=1&query=The+Greenhouse+Therapy+Rooms+86A+Chiswick+High+Road+London` | Opens the place listing and directions button. The address is in the `href` only, not on the page. If Google's listing changes, the link still searches. Recommended. |
| B. Search URL with coordinates | `...&query=51.49,-0.25` | Stable, but opens a bare pin with no place name. |
| C. New `maps.app.goo.gl` short links | Made by hand in Google Maps | Short, but they cannot be generated by script and cannot be checked for the right place without a browser. |

Use A for both sites. Each link is fetched once to confirm it returns 200, and the Chiswick result is checked to show 86A (R9.5).

**Image pipeline.** Add to `optimise-images.js`:

```js
['venue-map-chiswick.png', 'venue-map-chiswick', 640],
['venue-map-richmond.png', 'venue-map-richmond', 640],
```

The old `['venue-map.png', 'venue-map', 640]` job and the files `src/originals/venue-map.png` and `src/media/venue-map.webp` are removed only after the grep in R9.2 comes back clean and Henry says yes (R4.3).

### 4. Richmond photos (R5)

1. Fetch https://thegreenhouserooms.com/our-richmond-therapy-rooms/ and list the images. Pick reception, one room and the kitchen or coffee area (Q5 recommended). Show Henry the three choices before wiring them in.
2. Download the largest version of each into `src/originals/`. If a source is under 640 px wide, drop it and pick another, because the carousel crops to 640x427 and would upscale.
3. Add three jobs, width 640. The existing code uses `withoutEnlargement` and crops with CSS `object-fit: cover`, so the stored size should be 640 wide with the source's own ratio. Check the ratio is close to 3:2, as the Chiswick set is.
4. **60 KB cap (R5.6).** The Chiswick files are 30 to 56 KB at quality 80. If a Richmond file is over 60 KB, add an optional fourth job element `quality` (default `QUALITY`) and lower it for that file, to no less than 70. If it still fails, pick a different photo. The change to the script is one line (`jobs` destructuring plus `.webp({ quality })`), and existing jobs are untouched.
5. Photo credit: the Greenhouse page credits a photographer. Q4 is answered, so no credit line is added to the page. The risk and the fallback (remove the Richmond carousel, keep heading and map) are in the requirements and stay there.

Page weight: the Location section goes from one map (40 KB) plus three photos (128 KB) to two maps (about 80 KB) plus six photos (about 128 KB plus up to 180 KB). All are `loading="lazy"`, so none of it counts toward LCP. Measured numbers go in the report (R9.6), taken from `dist/media/`, not estimated.

### 5. JSON-LD (R6)

In `consultations.html`, `serviceLocation` becomes an array. Q6 recommended answer B: locality and `url` only, no street address.

```json
"serviceLocation": [
    {
        "@type": "Place",
        "name": "The Greenhouse Therapy Rooms, Chiswick",
        "url": "https://thegreenhouserooms.com/our-chiswick-therapy-rooms/",
        "address": { "@type": "PostalAddress", "addressLocality": "Chiswick" }
    },
    {
        "@type": "Place",
        "name": "The Greenhouse Therapy Rooms, Richmond",
        "url": "https://thegreenhouserooms.com/our-richmond-therapy-rooms/",
        "address": { "@type": "PostalAddress", "addressLocality": "Richmond" }
    }
]
```

- Schema.org allows several values for `serviceLocation`, and an array is the JSON-LD form for that.
- `provider.address` and the top-level `address` ("1A Belmont Road, Chiswick, W4 5UL") are not touched (R6.3).
- Validity is checked by parsing the block with `JSON.parse` in a one-line Node script after the edit (R6.4). The Schema.org validator needs a browser or a deployed URL, so the report will say it was not run.
- If the client prefers Q6 option A, add `streetAddress` and `postalCode` per Place. The structure does not change.

### 6. Docs (R8)

- `make-venue-map.js` header: both sites, coordinate sources, date.
- README Images step 5: "The two venue maps (Chiswick and Richmond) are regenerated with `node scripts/make-venue-map.js` (needs network access), then `npm run images`." Names `venue-map-chiswick` and `venue-map-richmond`.
- `project-summary.md` lines 66-72: new order (`h2`, one-sentence opening with Zoom, Contact link, then per site `h3`, travel note, `figure.venueMap`, carousel), the two map files and sizes, the JSON-LD with two Places, and the zoom 18 / 1280x854 tip kept.

## Build and check order (R9)

1. Edit `make-venue-map.js`, run it, then `npm run images`. Record each new file's size.
2. Edit both pages, then diff the two Location sections. The diff must be empty.
3. Edit `carousel.css` and the JSON-LD.
4. `npm run build-prod`. Confirm each `src` in the section exists in `dist/media/`.
5. `grep` `src/` and `scripts/` for `venue-map.webp`, `venue-map.png` and `155A`. The only hits allowed before removal are the old script job. Then ask Henry before deleting the old files.
6. Fetch each external link and record the status.
7. Report sizes before and after. State that the 320 px, keyboard and Lighthouse checks need a browser and were not run, and give Henry a short list to do on the deploy preview, including the CSP console check from the README.

## Risks

| Risk | Handling |
|---|---|
| Greenhouse or its photographer objects to the photos | Q4 fallback: delete the Richmond `div.carousel` and its images. Heading, note and map stay. |
| Richmond walk time or landmark differs from the Contact page | Use the Contact page's wording. Checked when writing the alt and the note. |
| Maps are soft on 2x phone screens | Existing tip: zoom 18, 1280x854, update `width`/`height` on both pages. It doubles each map to roughly 100+ KB, so only if the client complains. |
| Google Maps link opens the wrong listing | Fetch check plus a manual tap on the deploy preview. |
