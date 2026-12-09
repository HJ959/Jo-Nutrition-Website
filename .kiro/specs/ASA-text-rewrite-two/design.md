# Design: ASA text rewrite (round two)

Covers R1 to R5 in `requirements.md`. Q3, Q7, Q9 and Q10 are answered. Q8 uses the default below.

## What I found in the repo

- The working branch is `main`, and `requirements.md` has an uncommitted edit. R5.5 needs a branch, so the first task is `git switch -c asa-text-rewrite-two`. The edit travels with it.
- The Location markup in `consultations.html` (lines 175-203) and `nutritional-therapy.html` (lines 89-117) is identical. The text is "The Greenhouse / 155A Chiswick High Road / W42DT" inside one link to `maps.app.goo.gl/kFsZpgAxcWLWtpzs5`.
- Only these two pages import `carousel.css` and `initCarousels` (checked with grep on `src/*.js`). A new rule in `carousel.css` therefore reaches exactly the pages that need it, with no new import (R2.2).
- `main.css` defines `--navy`, `--white` and `--black`. There are no `figure` or `figcaption` rules in `main.css` or `podcast.css`, apart from whatever `normalize.css` sets.
- `scripts/optimise-images.js` takes a list of `[input, output name, width]` jobs from `src/originals/`. `npm run build-prod` copies everything in `src/media/`, so a new WebP there is published without webpack changes.
- `netlify.toml` has no Content-Security-Policy, so a same-origin image needs no header change.
- **Podcast page:** only paragraph 2 differs from the approved text. Paragraphs 1, 3, 4 and 5 already match word for word. "life-threatening" is already joined, and no `&#39;` or `&quot;` entities remain in the source.
- **Eating disorders page:** the page has two differences from the approved text. The "However research shows..." sentence is still there, and the "So if you answer 'yes'..." paragraph is still the old one.
- **JSON-LD:** only `consultations.html` has JSON-LD among the four pages. Its `provider.address` is "1A Belmont Road, Chiswick, W4 5UL". That conflicts with the venue address shown on the page. The owner wants it kept, so the design adds the Greenhouse alongside it (section 5).
- No browser is available here, so layout, the map's legibility and the carousel behaviour cannot be checked in this session (R5.4).

## Design

### 1. Location section (R1 and R2)

One block of markup, pasted into both pages. The order follows R1.1: venue name, address, map, images. The Zoom line moves after the images, so "Or" still follows the thing it is an alternative to.

```html
<div class="center">
    <h2>Location</h2>
    <p>Consultations are conducted;</p>
    <p>Face to face at <a href="https://thegreenhouserooms.com/our-chiswick-therapy-rooms/" target="_blank" rel="noopener noreferrer">The Greenhouse Therapy Rooms</a><br>
        155A Chiswick High Road<br>
        London<br>
        W4 2DT</p>
    <figure class="venueMap">
        <a href="https://maps.app.goo.gl/kFsZpgAxcWLWtpzs5" target="_blank" rel="noopener noreferrer">
            <img src="media/venue-map.webp" alt="Map showing The Greenhouse Therapy Rooms, 155A Chiswick High Road, London, W4 2DT. Opens Google Maps in a new tab." width="640" height="427" loading="lazy">
        </a>
        <figcaption><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></figcaption>
    </figure>
    <div class="carousel">
        <div class="carouselTrack dropShadow" role="region" aria-label="Photos of The Greenhouse Therapy Rooms" tabindex="0">
            <!-- 3 images unchanged except alt text, see below -->
        </div>
        <!-- carouselControls unchanged -->
    </div>
    <p>Or Online via Zoom</p>
</div>
```

Decisions inside the block:

| Item | Choice | Reason |
|---|---|---|
| Address lines | `<br>` inside one `<p>`, three lines, no trailing commas | R1.5 asks for separate lines. A `<br>` keeps it one paragraph for screen readers. `<address>` is for contact details of the page owner, so it is not used. Tell me if you want the commas from the R1.5 example kept. |
| Venue link | Chiswick page (R1.3). The Google Maps link moves to the map image | One link target per element, and each is labelled by its own text. |
| Map image | `loading="lazy"`, explicit `width`/`height` 640x427 | It sits below the fold, and the same size as the carousel images reserves the space, so there is no layout shift. |
| Attribution | Visible `figcaption`, linked to OSM's copyright page | OSM's licence needs visible credit. Text in a caption can be read by screen readers and copied. Text baked into the image could not. |
| Carousel `aria-label` | "Photos of The Greenhouse Therapy Rooms" | R1.2. |
| Carousel `alt` | Replace the trailing "the Greenhouse." with "The Greenhouse Therapy Rooms." in each of the 3 images. The rest of each `alt` stays. | R1.2. Dropping the redundant "Image of" is a separate change, so I'm leaving it. |
| Unchanged | `tabindex="0"`, `role="region"`, Previous/Next buttons, `data-dir`, image `src`/`width`/`height` | R1.9. |

**Wording of "Or Online via Zoom".** It stays as it is, only moved. Lowercasing "Online" is a copy change nobody asked for.

**Styling.** Add to `carousel.css`, after the existing rules. Reusing the carousel's width keeps the map and photos aligned.

```css
/* Venue map, shown with the carousel in the Location sections */
.venueMap {
    width: min(90%, 640px);
    margin: 1rem auto;
}

.venueMap a {
    display: block;
}

.venueMap a:focus-visible {
    outline: 3px solid var(--navy);
    outline-offset: 2px;
    border-radius: 8px;
}

.venueMap img {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 640 / 427;
    border-radius: 8px;
}

.venueMap figcaption {
    margin-top: 0.5rem;
}
```

Where the rules go, with the options I considered:

| Option | Pros | Cons |
|---|---|---|
| A. `carousel.css` (recommended) | Already imported by both pages and no others. No new request or import. | The file name says "carousel". The comment line explains it. |
| B. `main.css` | Shared file. | Adds about 0.4 KB to the 8 pages that don't show a map. |
| C. New `venue-map.css` | Clear name. | Two new imports and a new CSS file per page. R2.2 asks to avoid that. |

**Contrast.** Caption text uses the existing body colour. The link colour comes from the site's existing link style. I haven't measured it against the 4.5:1 minimum here. Check it on the preview.

**Duplicate markup (R2.4).** The block is pasted into both pages. A shared include would need a webpack template change, which is out of scope. I'll add this HTML comment above the section on both pages so the next editor sees the link: `<!-- Location section: keep identical to the same section in the other page (consultations / nutritional-therapy). -->`.

**Heading order (R2.3).** `h2` "Location" stays where it is. Nothing is added or removed that changes the outline. I'll confirm with a grep of `<h[1-6]` on the built pages.

### 2. The map image (R1.4 and R1.7)

The image is produced by a small one-off script, `scripts/make-venue-map.js`, in the style of the existing `scripts/make-og-image.js`. It is not part of `npm run build-prod`. Like images, the output is committed (README's "Images" section already says Netlify doesn't run this step).

| Option | Pros | Cons |
|---|---|---|
| A. Script that stitches OpenStreetMap tiles (recommended) | No cookies, no third-party request when a visitor loads the page, free, no API key. Reproducible. Matches R1.4's "no embed". | OSM requires visible attribution (done). The tile server's policy allows light, identified use. A one-off fetch of 15 tiles is within it. |
| B. Screenshot of Google Maps supplied by the owner | No code. | Google's terms limit screenshots and require their attribution on the image. Not reproducible. |
| C. Iframe embed | Interactive. | Sets third-party cookies, adds scripts and weight, and R1.4 excludes it. |
| D. Third-party static map API (Mapbox, Geoapify) | Cleaner styling. | Needs an account and API key, and has usage terms. Adds a dependency for one image. |

**Script steps:**

1. Constants at the top: `LAT`, `LON` of 155A Chiswick High Road, zoom 17, output 640x427.
2. Convert lat/lon to tile coordinates (the standard Web Mercator formula), and compute the venue's pixel position inside its tile.
3. Fetch a 5x3 block of tiles from `https://tile.openstreetmap.org/17/{x}/{y}.png` with Node's built-in `fetch`. Send a `User-Agent` that names the site and says it is a one-off. Fetch one at a time, with a short pause between requests.
   - 5x3 tiles (1280x768) guarantees a 640x427 crop centred on the venue always fits. A 3x3 block doesn't.
4. Stitch with `sharp().composite()`, draw a pin at the venue pixel (an inline SVG in `--navy` with a white outline), and crop to 640x427 centred on the pin.
5. Write `src/originals/venue-map.png`.

**Coordinates.** I can't verify them in this session. I'll look them up (Nominatim, or the Google Maps link), then check the pin position on the preview and against the Google Maps link. If the pin is wrong the owner will see it immediately.

**Optimising.** Add one job to `scripts/optimise-images.js`:

```js
['venue-map.png', 'venue-map', 640],
```

`npm run images` then writes `src/media/venue-map.webp`. I expect 20 to 40 KB, based on the three existing 640 px room images (30 to 56 KB). The actual size is reported after the run (R5.2).

**Sharpness.** At 640 px wide, OSM labels may look soft on phones with 2x or 3x screens. If the owner finds them hard to read, change zoom to 18 and output to 1280x854, and update `width`/`height` in the two pages. That is about 60 to 80 KB. I'm starting at 1x because it matches the carousel images and keeps the page light.

**README.** Add one line to the "Images" section: the map is regenerated with `node scripts/make-venue-map.js` and needs network access.

### 3. Eating disorders page text (R3)

Three edits in `eating-disorders.html`. Classes, `h1`, purple lines, the `ul`, the Beat link and the closing paragraph are not touched.

| Where | Change |
|---|---|
| Second paragraph | Remove the sentence "However research shows that recovery rates are faster with earlier treatment, so it is better not to wait for things to deteriorate." The paragraph ends after "'ill enough' for treatment." |
| Paragraph before the `ul` | Replace the whole text with "If you answer ‘yes’ to some of the questions below, it may be a good idea to seek medical diagnosis and professional support." |

Quotes follow the approved text (Q8): the curly ‘yes’ is new, and the straight `'ill enough'` stays as it is. Curly quotes are written as UTF-8 characters (the file already declares `<meta charset="UTF-8">`), not entities.

**Meta and Open Graph descriptions (R3.6).** The current text says "Specialist eating disorder support ... professional help is available." The ASA round-one rewrite replaced "specialist training" with "further training". "Specialist" here goes against that. The new body copy also stresses medical diagnosis first. Proposed replacement for both `description` and `og:description`, which are identical today (157 characters now, 162 for the proposal, so it may be cut off slightly in search results):

> Support with disordered eating and eating disorders from Joanna Oates. If food, weight or body image worry you, it may help to seek medical diagnosis and support.

This is the owner-approved wording (Q10).

### 4. Podcast page text (R4)

One edit in `podcast.html`. Paragraph 2 becomes:

> Claire shares her powerful story, navigating the emotional landscape, delving into past traumas and finding healthier coping mechanisms. Claire confronts her relationship with food, and emotional triggers, highlighting the profound insights and breakthroughs she achieved during therapy.

That removes the "UKCP Accredited Psychotherapist ... including sexual assault." sentence and changes "Joanna Oates helps Claire confront" to "Claire confronts". The Spotify iframe, the `h2` and the two quote figures stay as they are (R4.4). The straight quotes around "food and mood diary" stay (R4.6).

**Meta and Open Graph descriptions.** They say "Featuring real client stories and expert insights." The new episode text no longer credits Joanna with expertise in the episode. "Expert insights" is an unsupported claim by the same logic. Proposed: "Listen to Joanna Oates' podcast episodes exploring eating disorders, therapy, trauma and recovery. Featuring client stories." As above, this is the owner-approved wording (Q10).

**Quotes (Q7: in scope, option B chosen).** In `podcast.html`, remove the `<h2>Memorable Quotes</h2>` and both `<figure class="quote">` blocks (lines 65 to about 78). The Spotify iframe and the five description paragraphs stay. This overrides R4.4.

Reasons: Joanna's quote ("Therapy isn't just about healing; it's about discovering the strength to reshape your life.") implies a therapy outcome. Claire's quote is a testimonial, and advertising rules expect testimonials to be genuine and documented.

Side effects:
- The page still has one `h1` and no `h2`, which is valid. The description paragraphs follow the `h1` directly.
- The `.quote` and `.quote blockquote` rules at the end of `podcast.css` become unused. I'll delete them (about 0.15 KB), since they are only used on this page (grep found no other use). The rest of the file stays.
- The `.podcasts p` rule and `padding-bottom: 40px` on `.podcasts` stay, so the last paragraph keeps its spacing. Check the bottom spacing on the preview.

### 5. Metadata and JSON-LD check on the other two pages (R1 and R2 check)

| Page | Finding | Proposal |
|---|---|---|
| `consultations.html` description and OG | "eating disorder assessments, therapy sessions, family support, bariatric surgery support and more". It matches the service list in the page body, so there is no conflict with the new wording. | Leave as is. |
| `consultations.html` JSON-LD | `provider.address` is "1A Belmont Road, Chiswick, W4 5UL". The owner confirmed (Q9) it is a real address given by the client. | Keep it. Add the Greenhouse as a service location, so the structured data matches the page (snippet below). |
| `nutritional-therapy.html` description and OG | Already matches the round-one wording. No JSON-LD on the page. | Leave as is. |

Added to the `Service` object in `consultations.html`, next to `provider`:

```json
"availableChannel": {
    "@type": "ServiceChannel",
    "serviceLocation": {
        "@type": "Place",
        "name": "The Greenhouse Therapy Rooms",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "155A Chiswick High Road",
            "addressLocality": "London",
            "postalCode": "W4 2DT"
        }
    }
}
```

## Build, verification and rollout (R5)

1. `git switch -c asa-text-rewrite-two`.
2. Make the edits above, then run `npm run images` for the new WebP (the script's output is also the first check that the PNG is valid).
3. Run `npm run build-prod`. It must succeed.
4. Check, with grep on `src/` and `dist/`:
   - No hits for `W42DT`, `recovery rates are faster`, `the chances are`, `UKCP Accredited Psychotherapist`, `Joanna Oates helps Claire`, or `the Greenhouse.` in `alt` text.
   - `Greenhouse` appears only as "The Greenhouse Therapy Rooms" in the four places on each page (link, `alt`s, `aria-label`).
   - Each of the four pages has one `h1` and no skipped heading levels. The skip link and `<main id="main">` are still present.
   - `dist/media/venue-map.webp` exists. Report its size, and the sizes of the other changed assets (R5.2).
   - The location block is identical on both pages (diff the two line ranges).
5. Open the Netlify Deploy Preview and check, as the owner (R5.4): the map pin position, map legibility on a phone, the caption link, the carousel (swipe, keyboard, buttons) and the layout at mobile and desktop widths.
6. Merge to `main` only after the owner approves (R5.5).

**Not verified by me:** layout, pin position, legibility, contrast of the caption link, Lighthouse scores, and whether the OSM tile fetch works from this machine. If the fetch fails here, the owner can run the script locally, or tell me and I'll use another method.

## Open questions

Answered:
- **Q7.** Quotes in scope: remove the section (option B).
- **Q3.** OSM static image from the tile script. An iframe embed was considered and rejected (see the map options table).
- **Q9.** The Belmont Road address is real: keep it and add the Greenhouse location.
- **Q10.** Both draft meta descriptions approved.

Open:
- **Q8.** Not answered. Defaulting to the recommendation in `requirements.md`: curly ‘yes’ only.
