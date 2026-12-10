# Requirements: tweak to the Location section

Status: draft. Q1 and Q4 answered. Q2, Q3, Q5, Q6 and Q7 use the recommended answers unless the client says otherwise.

## Background
Client feedback:

- Face-to-face sessions are held from Chiswick or Richmond.
- The Greenhouse contact page (https://thegreenhouserooms.com/contact-us/) has the information and map for both locations.
- So joannaoates.com does not need to state the address.
- The client asked for the Location section on the Nutritional therapy and Consultations pages to be tweaked.

Follow-up from Henry (2026-12-10):

- The client still wants a map of each Greenhouse location on the site.
- Add photos of the Richmond rooms, and label the photos Chiswick and Richmond.
- The client is assumed to be allowed to use the Greenhouse's photos, as a tenant hosting clients there (see Q4).

This replaces R1.6 of the previous round (`ASA-text-rewrite-two`), which said no images are copied from the venue's website.

## Scope
Two pages in `src/`: `consultations.html` and `nutritional-therapy.html`. Also the image scripts in `scripts/` and the README Images section. Edit `src/` and `scripts/` only. Existing classes, landmarks and carousel behaviour stay as they are unless a requirement says otherwise. Other pages are out of scope.

## Glossary
- **Greenhouse**: The Greenhouse Therapy Rooms (https://thegreenhouserooms.com/). It has two sites, Chiswick and Richmond.
- **Site**: one of the two Greenhouse buildings.
- **Location section**: the block under the `h2` "Location" that states where sessions take place.
- **Contact page**: https://thegreenhouserooms.com/contact-us/.
- **Site block**: the part of the Location section for one site: heading, map and photos.

## Current state
Both pages carry identical markup, in this order:

1. `h2` "Location" and "Consultations are conducted;".
2. "Face to face at The Greenhouse Therapy Rooms" (linked to the Chiswick page), then the address "155A Chiswick High Road, London, W4 2DT".
3. "Or Online via Zoom".
4. `figure.venueMap`: static OpenStreetMap image (`media/venue-map.webp`, 640x427, 40 KB) linked to Google Maps, with an "© OpenStreetMap contributors" caption. Made by `scripts/make-venue-map.js`.
5. A carousel of 3 Chiswick room photos (42 KB, 56 KB and 30 KB WebP, all lazy-loaded).

Constraints found in the code:

- The CSP in `netlify.toml` allows `img-src 'self' data:` and no map providers in `frame-src`. A Google Maps or OpenStreetMap embed would need CSP changes and would load third-party scripts or cookies.
- `initCarousels()` in `src/carousel.js` handles every `.carousel` on the page, so a second carousel needs no JS change.
- `consultations.html` has JSON-LD with one `serviceLocation` (Chiswick, street address).

## Map options

| Option | What the visitor gets | Cost | CSP / privacy |
|---|---|---|---|
| A. Two static maps, one per site (chosen) | Street-level map with a pin for each site, linking to Google Maps for directions | About 40 KB each, lazy-loaded. Reuses `make-venue-map.js` with a list of sites | No change. Self-hosted, no cookies |
| B. One static map with both pins | One overview image | About 40 KB. Chiswick and Richmond are about 4 km apart, so the map must zoom out to street-name level and the pins lose local detail | No change |
| C. Embedded Google Maps iframes | Interactive maps | About 500 KB+ of third-party JS per embed, cookie consent needed, CLS risk | Needs `frame-src https://www.google.com` and a cookie notice |

Decision (Henry, 2026-12-10): A, two static OpenStreetMap maps made the same way as the current one. Option A keeps the approach already built and reviewed in the previous round, and puts each map next to that site's photos. Visitors who want directions tap the map and get Google Maps, which on a phone opens the maps app.

## Requirement 1: Location section wording

**User story:** As a prospective client, I want to see that sessions are in Chiswick or Richmond, or online, so that I can tell whether I can attend.

Acceptance criteria:
1. The section SHALL keep the `h2` "Location".
2. The opening text SHALL state the three options: face to face at The Greenhouse Therapy Rooms in Chiswick or Richmond, or online via Zoom. The Zoom option SHALL appear before the site blocks, so it is not lost below two maps and two carousels.
3. The section SHALL NOT show a street address or postcode in its text.
4. The venue SHALL be named "The Greenhouse Therapy Rooms".

## Requirement 2: Link to the Greenhouse contact page

**User story:** As a prospective client, I want one link to the full address and travel details for both sites, so that I can plan my journey.

Acceptance criteria:
1. The section SHALL link to the Contact page, with link text that says what it gives (for example "addresses and directions for both rooms"), not "click here".
2. The link SHALL open in a new tab with `rel="noopener noreferrer"`, and the text or `aria-label` SHALL say it opens in a new tab.
3. The current link to the Chiswick page SHALL be replaced by this link.
4. The link SHALL use the existing link styles, including the visible focus style.

## Requirement 3: One block per site

**User story:** As a prospective client, I want to see each site's map and rooms together, so that I can tell which photos belong to which site.

Acceptance criteria:
1. The section SHALL have two site blocks, in this order: Chiswick, then Richmond (see Q2).
2. Each site block SHALL start with an `h3` naming the site ("Chiswick", "Richmond"). This labels the photos and maps, and keeps the heading order valid.
3. Each site block SHALL contain, in order: the `h3`, an optional one-line travel note (see Q3), the site's map, then the site's carousel.
4. The site blocks SHALL stack on all screen widths. Side by side at 640 px each would not fit common laptop widths without shrinking the maps below a readable size.
5. No horizontal page scroll SHALL occur at a 320 px viewport.

## Requirement 4: Maps

**User story:** As a prospective client, I want to see where each site is and get directions, so that I can find it.

Acceptance criteria:
1. Each site block SHALL show a static map image of that site, made from OpenStreetMap tiles by `scripts/make-venue-map.js`. No embeds, no third-party requests at page load.
2. The script SHALL produce one map per site from a list of sites (name, coordinates, output file), so both maps share the same size, zoom and pin style.
3. Output files SHALL be `src/originals/venue-map-chiswick.png` and `src/originals/venue-map-richmond.png`, converted by `npm run images` to `src/media/venue-map-chiswick.webp` and `src/media/venue-map-richmond.webp`. The old `venue-map.png` and `venue-map.webp` SHALL be removed once nothing references them (removal needs Henry's go-ahead).
4. Each map SHALL be 640x427 with `width`, `height` and `loading="lazy"`, and SHALL keep the `figure.venueMap` markup and CSS.
5. Each map SHALL link to Google Maps for that site, opening in a new tab with `rel="noopener noreferrer"`.
6. Each map SHALL have `alt` text that names the site and a landmark but not the street address, for example "Map showing The Greenhouse Therapy Rooms in Richmond, a five-minute walk from Richmond station. Opens Google Maps in a new tab." Landmarks come from the Contact page: Turnham Green tube station for Chiswick and Richmond station for Richmond.
7. Each map SHALL carry the visible credit "© OpenStreetMap contributors", linked to https://www.openstreetmap.org/copyright.
8. The pin coordinates SHALL be recorded in the script header with their source and the date checked, as the current script does.
9. The Chiswick pin SHALL be at 86A Chiswick High Road (Q1). Its coordinates SHALL be checked against Google Maps and Nominatim, as before, and the Google Maps link SHALL point to 86A.

## Requirement 5: Photos

**User story:** As a prospective client, I want to see what the rooms look like at each site.

Acceptance criteria:
1. Each site block SHALL have its own carousel. Chiswick keeps the 3 existing photos. Richmond gets 3 photos from https://thegreenhouserooms.com/our-richmond-therapy-rooms/ (see Q5 for which ones).
2. Richmond originals SHALL go in `src/originals/` and be added as jobs in `scripts/optimise-images.js`, output as 640x427 WebP in `src/media/`, to match the Chiswick photos.
3. Each carousel SHALL have an `aria-label` naming its site, for example "Photos of The Greenhouse Therapy Rooms, Richmond".
4. Each photo SHALL have `alt` text that names the site and describes the room, for example "Bright therapy room with two armchairs and plants, The Greenhouse Therapy Rooms, Richmond." The current Chiswick `alt` text SHALL gain "Chiswick".
5. Both carousels SHALL keep the current behaviour: `tabindex="0"`, Previous and Next buttons, lazy loading, explicit `width` and `height`.
6. Each Richmond photo SHALL be 60 KB or less as WebP. The report SHALL list the size of each new file and the total added to each page.

## Requirement 6: Structured data

**User story:** As the site owner, I want search engines to see the same locations the page shows.

Acceptance criteria:
1. The JSON-LD in `consultations.html` SHALL list two `serviceLocation` Places, Chiswick and Richmond, each named "The Greenhouse Therapy Rooms" with the site in the name and a `url` to the Greenhouse page for that site.
2. Street addresses in the JSON-LD SHALL follow Q6.
3. The `provider.address` ("1A Belmont Road, Chiswick, W4 5UL") SHALL be left alone, as in the previous round.
4. The JSON-LD SHALL remain valid JSON.

## Requirement 7: Both pages stay identical

Acceptance criteria:
1. The Location section markup SHALL be identical on both pages.
2. The heading order SHALL stay valid on both pages: one `h1`, `h2` "Location", `h3` per site.
3. The HTML comment above the section ("keep identical to the same section in the other page") SHALL stay.
4. No new JS or CSS import SHALL be needed. New CSS, if any, goes in `src/carousel.css` next to the `.venueMap` rules.

## Requirement 8: Documentation

Acceptance criteria:
1. The header comment of `scripts/make-venue-map.js` SHALL describe both sites and their sources.
2. The README Images section SHALL name the two map files in step 5.
3. `.kiro/steering/project-summary.md` SHALL describe the new section order.

## Requirement 9: Verification

Acceptance criteria:
1. `npm run images` and `npm run build-prod` SHALL pass.
2. A search of `src/` and `scripts/` SHALL find no reference to a removed file.
3. Every `src` in the Location section SHALL exist in `dist/media/`.
4. Both pages SHALL be checked at 320 px for horizontal scroll, and with the keyboard (Tab through the Contact link, both maps and both carousels).
5. External links (Contact page, both Greenhouse site pages, both Google Maps links) SHALL return 200 or a redirect to a working page.
6. The report SHALL give the page weight added by the Location section before and after. If a browser or Lighthouse is not available, the report SHALL say so and not claim a score.

## Open questions

**Q1. Which Chiswick address?** Answered (Henry, 2026-12-10): 86A Chiswick High Road, as given on the Contact page. The site, its JSON-LD and the current map pin use 155A, so the Chiswick pin, its Google Maps link and its coordinates in `make-venue-map.js` SHALL move to 86A. The `serviceLocation` street address in the JSON-LD SHALL be removed or corrected per Q6.

**Q2. Site order.** Chiswick first, as it is the current venue? Or the site the client uses most?

**Q3. Travel note per site.** Add one line under each `h3`, such as "Near Turnham Green tube station" and "Five minutes' walk from Richmond station"? It helps visitors judge the trip without giving the address. Recommendation: yes.

**Q4. Photo permission.** You expect the client may use the Greenhouse photos as a tenant. The photos on the Richmond page credit a photographer, and the photographer may own the copyright, not the Greenhouse. Recommendation: the client sends the Greenhouse a short email asking to use the photos on joannaoates.com, and keeps the reply. Answered (Henry, 2026-12-10): assume yes and go ahead. The client is asking the Greenhouse in the meantime. If the Greenhouse objects, the Richmond carousel SHALL be removed and the Richmond block keeps its heading and map.

**Q5. Which Richmond photos?** The Richmond page shows the reception, the coffee area and rooms 1 to 10. Suggest: reception, one room, and the kitchen or coffee area, to match the Chiswick set. Does the client have a preference?

**Q6. Street addresses in JSON-LD.** The client said the site need not specify the address. Options:
- A: include the street address for each Place. It is not shown on the page, but it helps local search. Needs Q1 answered.
- B: omit street addresses and give only the locality (Chiswick, Richmond) and the `url`. Recommended. It matches the visible page.

**Q7. Disabled access.** The Contact page says neither site has disabled access. Should the section say so? Visitors who need step-free access would otherwise only find out after they follow the link. Out of scope unless the client agrees.
