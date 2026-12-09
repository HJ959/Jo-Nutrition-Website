# Requirements: ASA text rewrite (round two)

Status: draft, awaiting answers to the open questions at the end.

## Scope
Three pages in `src/`: `consultations.html` and `nutritional-therapy.html` (location section), `eating-disorders.html` and `podcast.html` (text only). Edit `src/` only. Existing formatting, classes and landmarks stay as they are unless a requirement says otherwise.

## Glossary
- **Greenhouse**: The Greenhouse Therapy Rooms, 155A Chiswick High Road, W4 2DT (https://thegreenhouserooms.com/).
- **Location section**: the block under the `h2` "Location" that states where sessions take place.

## Requirement 1: Consultations page location section

**User story:** As a prospective client, I want to see where face-to-face sessions take place, so that I can judge whether I can attend.

Current state: the section has the text "Face to face at The Greenhouse, 155A Chiswick High Road, W42DT" (linked to a Google Maps short link), "Or Online via Zoom", and a carousel of 3 images (`reception-1r_.webp`, `06-the-woodland-room-4r.webp`, `07-the-sunshine-room-5.webp`).

Acceptance criteria:
1. The section SHALL keep the `h2` "Location" and be ordered: venue name, address, map, images.
2. The venue SHALL be named "The Greenhouse Therapy Rooms" (its official name) wherever it appears, including the carousel `aria-label` and image `alt` text.
3. The section SHALL link to the venue's Chiswick page, https://thegreenhouserooms.com/our-chiswick-therapy-rooms/, opening in a new tab with `rel="noopener noreferrer"`.
4. The section SHALL show a static map image of the venue (no embed, no third-party cookies). The image SHALL link to the existing Google Maps link, and SHALL carry the attribution "© OpenStreetMap contributors" if built from OpenStreetMap data (see Q3). It SHALL have `alt` text giving the address, `width`/`height` and `loading="lazy"`.
5. The address SHALL be on separate lines with correct spacing: "155A Chiswick High Road, London, W4 2DT". The current text reads "W42DT".
6. The carousel SHALL keep only the 3 existing venue images. No images are copied from the venue's website.
7. The map image SHALL be produced through `scripts/optimise-images.js` as WebP, with its source in `src/originals/`.
8. The "Or Online via Zoom" line SHALL remain.
9. The carousel SHALL keep keyboard and screen reader support (`aria-label`, `tabindex`, Previous/Next buttons).

## Requirement 2: Nutritional therapy page location section

**User story:** As a visitor reading about nutritional therapy, I want the same venue information as on the consultations page.

Current state: the page already has a Location section with the same markup as the consultations page, and already imports `carousel.css` and `initCarousels`.

Acceptance criteria:
1. The Location section SHALL match Requirement 1 in content and markup (same venue name, address, map, link, images, `alt` text).
2. The two pages SHALL use the same classes, so the same CSS applies, and no new JS or CSS import is needed.
3. The `h2` heading order SHALL stay valid (one `h1`, no skipped levels).
4. Any later change to the section SHALL be made on both pages together (the markup is duplicated, not shared).

## Requirement 3: Eating disorders page text

**User story:** As the site owner, I want the page text to match the approved wording, so that it meets the ASA requirements.

Acceptance criteria:
1. The copy SHALL match the approved text below, word for word.
2. Existing formatting SHALL be kept: `h1`, purple lines, the `ul` of six questions, and the external "here" link to Beat.
3. The sentence "However research shows that recovery rates are faster with earlier treatment, so it is better not to wait for things to deteriorate." SHALL be removed.
4. "So if you answer 'yes' to some of the questions below, the chances are that you could benefit from some professional support." SHALL be replaced with "If you answer ‘yes’ to some of the questions below, it may be a good idea to seek medical diagnosis and professional support."
5. The six questions and the closing "Read here for more information about different types of eating disorder." SHALL be unchanged.
6. The meta description, Open Graph description and JSON-LD on the page SHALL be checked for claims that conflict with the new wording (in scope).

Approved text:

> Many people these days struggle with their relationship with food, their weight and body image. Eating disorders and disordered eating appear in many shapes and forms. I observe that people tend to be on a continuum and may not fit into defined categories.
>
> Deciding to reach out for help can feel challenging and people frequently worry that they are not 'ill enough' for treatment.
>
> If you answer ‘yes’ to some of the questions below, it may be a good idea to seek medical diagnosis and professional support.
>
> (six questions, unchanged)
>
> Read here for more information about different types of eating disorder.

## Requirement 4: Podcast page text

**User story:** As the site owner, I want the episode description to match the approved wording.

Acceptance criteria:
1. The description SHALL be five `<p>` elements matching the approved text below, in that order.
2. The sentence "UKCP Accredited Psychotherapist ... including sexual assault." SHALL be removed.
3. "Joanna Oates helps Claire confront her relationship with food" SHALL become "Claire confronts her relationship with food".
4. The Spotify embed SHALL be unchanged. The "Memorable Quotes" `h2` and the two `figure.quote` blocks SHALL be removed (Q7: in scope for ASA review, owner chose removal), together with the unused `.quote` rules in `podcast.css`.
5. The line breaks and blank lines in the source text are copy artefacts and SHALL NOT appear in the HTML. The hyphen split in "life-threatening" SHALL be rejoined.
6. Straight quotes around "food and mood diary" SHALL stay as they are now (Q8).

Approved text:

1. In this transformative episode of Breaking Through Therapy, we explore Claire's journey of resilience and post-traumatic growth following life-threatening bariatric surgery.
2. Claire shares her powerful story, navigating the emotional landscape, delving into past traumas and finding healthier coping mechanisms. Claire confronts her relationship with food, and emotional triggers, highlighting the profound insights and breakthroughs she achieved during therapy.
3. Through innovative therapeutic exercises, including a "food and mood diary" and a cathartic lifeline exercise, which charts weights and dates, Claire discovers the roots of her emotional eating and reclaims control over her life.
4. From a profound journey of self-discovery during the COVID-19 lockdown, to pursuing a newfound culinary passion, Claire's story captures the resilience and brilliance of the human spirit, and power of the client-therapist relationship. This episode is an inspiring exploration of the intersection of trauma, eating disorders, mental well-being, and the joy of cooking.
5. Tune in as we uncover the healing power of self-compassion, personal boundaries, and culinary empowerment, particularly for those with neurodiverse feeding requirements.

## Requirement 5: Non-functional

1. HTML entities in the source text (`&#39;`, `&quot;`) SHALL appear as plain characters in the page.
2. `npm run build-prod` SHALL succeed, and the report SHALL list changed asset sizes.
3. Each page SHALL keep one `h1`, no skipped heading levels, the skip link and the `main` landmark.
4. Layout SHALL be checked at mobile and desktop widths by the owner (no browser is available here).
5. The work SHALL be done on a branch and previewed with a Netlify Deploy Preview before merging. Nothing is pushed to `main` without the owner's go-ahead.

## Decisions
- Venue name: "The Greenhouse Therapy Rooms".
- Venue link: the Chiswick page.
- Images: keep the 3 existing ones.
- Meta descriptions, Open Graph descriptions and JSON-LD are in scope for ASA review on all four pages (Requirements 3 and 4, and a check on 1 and 2).

## Open questions
- **Q3.** Static map method. Recommended: generate one image from OpenStreetMap tiles with a small script, add the attribution, and link it to Google Maps. Confirm, or supply a screenshot you are happy to use.
- **Q7.** Answered: the quotes are in scope and are removed (R4.4).
- **Q8.** Keep straight quotes as now, except ‘yes’ in the approved eating disorders text?
