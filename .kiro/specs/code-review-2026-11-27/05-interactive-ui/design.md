# Phase 5 Design: Menu, Contact Form and Carousel

Covers R1 to R3 in `requirements.md`. This phase changes CSS, markup and JS, and adds one page (`thank-you`). Nothing here has been run in a browser. No browser or Lighthouse is available in the agent session, so every visual and keyboard check is listed under Verification for you to run.

## What I found in the repo

### Menu (R1)

- All 9 HTML files (8 pages plus `404`) have the same nav: `<nav class="topnav">`, a `<button id="burger" class="material-symbols-outlined" aria-label="Toggle navigation menu">menu</button>`, then 8 `<a class="collapsable">` links as direct children of the nav. There is no element that wraps the links, so `aria-controls` has nothing to point at.
- `scripts.js` toggles by writing `style.display` on each link (`navMenuMover`) and re-shows them on resize above 900 px (`bigWindowMenuShower`). Each of the 9 page `.js` files repeats the same wiring and assigns `window.navMenuMover` as a global.
- Bugs I can see from the code, without a browser:
  1. **Stuck open after resize.** The resize handler only sets `display: block` when the width is above 900 px. Shrink the window or rotate to a narrower width and the inline `block` stays, so the menu is open on mobile.
  2. **First tap does nothing on tablet widths.** The link's inline style starts empty, so `isOpen` is `false` and the first tap sets `block`, which is already the state. The second tap hides the links.
  3. **Open mobile menu is not a column.** `.topnav` is `display: flex; flex-wrap: wrap`, so the open links sit in wrapped rows next to the burger, not stacked. This is from reading the CSS, so check it visually.
  4. **Open menu can be taller than the screen.** The nav is `position: fixed`. 8 links at about 52 px each plus the burger is about 470 px, which is taller than a phone in landscape (about 375 px). There is no scrolling inside a fixed nav, so the bottom links are unreachable.
  5. **Footer paints over the open menu.** `.topnav` and `footer` are both `z-index: 5`. The footer comes later in the DOM, so it wins.
- **R1.6 is confirmed by the CSS.** Between 901 and 1367 px, `.topnav a { display: block }` and `#burger { display: block }` are both set (the TABLET block in `main.css`). Both patterns show. Whether the 8 links wrap to two rows I could not measure. My rough estimate of the link widths plus padding is about 1,000 to 1,100 px, so they probably wrap at the low end of that range. Treat that as unmeasured.
- The `#burger.material-symbols-outlined` rules are copied word for word in the MOBILE and TABLET blocks. The DESKTOP block hides it at 1368 px and up.
- Every page loads the Material Symbols icon font from `fonts.googleapis.com` and has `preconnect` links to `fonts.googleapis.com` and `fonts.gstatic.com`. Phase 3 self-hosted Open Sans, so the icon font is the only remaining use of both origins. The URL has no `icon_names` subset, so it requests the full icon font. I did not measure its size.
- The burger's current accessible name is "Toggle navigation menu", not "Menu".
- The burger has no `type`, so it defaults to `submit`. It is not inside a form, so this is harmless today.

### Contact form (R2)

- `contact.html` has an email input and a message textarea, a honeypot (`netlify-honeypot="bot-field"`), and `<div class="captcha" data-netlify-recaptcha="true">`. `data-netlify="true"` is on the form. There is no `action`.
- Email input: no `autocomplete`. Textarea: not `required`. **There is no name field**, so R2.3's "for example `name`" has nothing to apply to.
- Email and phone are plain text in `<li>` items.
- `contact.css`: `outline: none` on inputs with a `border-color` change on `:focus`. The submit button has `padding: 10px 28px` and `font-size: 1em`, which I estimate at about 38 px tall (not measured).
- Unfocused input border is `--purple` on white. By my calculation that is about 1.5:1, below the 3:1 that WCAG 1.4.11 asks for on the edge of a control. This was not in the original `requirements.md`. You agreed to add it as R2.11 (Decisions, item 5).
- Pages are listed in `webpack.pages.js`. Its header comment says a new page needs: `src/<name>.{html,js,css}`, an entry, a redirect rule in `netlify.toml`, a nav link on every page and a sitemap entry. A thank-you page needs the first three. It must not get a nav link or a sitemap entry (see section 5).
- `404.html` and `404.js` are a good template for a page with the nav and no footer.

### Carousel and motion (R3)

- The venue slideshow is on `consultations.html` and `nutritional-therapy.html`. Its CSS (`.venueSlideshow`, `.venueSlide`, `@keyframes venueFade`) is copied into `consultations.css` and `nutritional-therapy.css`.
- `aria-label` sits on a bare `<div>`. A label on a generic `div` is not announced, so R3.4 is not met today.
- The images already have `alt`, `width`, `height` and `loading="lazy"`. All three are absolutely stacked, so they all take part in layout only through the `aspect-ratio: 4 / 3` on the wrapper.
- `.arrow` (three chevrons with `animation: animate 2s infinite`) is on **three** pages: `about`, `consultations`, `nutritional-therapy`. The CSS is copied into all three page CSS files. JS hides it on scroll. A visitor who does not scroll sees it animate forever, so R3.7 needs more than the reduced-motion wrapper in R3.6.
- Phase 6 R1.3 will merge the three `.arrow` copies. Phase 5 edits all three in place and leaves the merge to Phase 6.
- No other `animation` or `@keyframes` exist in `src/`. Transitions are 0.1 to 0.3 s and are not touched.

### Overlap with other phases

- **Phase 6 R2.1** asks for one `init()` in `scripts.js` that every page calls. The review item behind it (the burger toggle and resize wiring) is listed in the Phase 6 introduction as handled by Phase 5. So Phase 5 does it: `scripts.js` exports `init()` and the 9 page files call it. Phase 6 R2.1 and R2.2 are then done for the menu. Phase 6 keeps the arrow handler and the passive-listener work.
- **Phase 6 R1.1** wants one `#burger` rule block, or none. The new CSS uses `.burger`, so there is none.
- **Phase 7 R1.6** bans inline scripts under the CSP. Nothing here adds an inline script or style attribute.
- The `thank-you` page and `webpack.pages.js` entry are new files for Phase 7 to include in its checks.

## Design

### 1. Menu (R1)

**Markup.** In all 9 files:

```html
<header>
    <nav class="topnav">
        <button id="burger" class="burger" type="button" aria-label="Menu"
                aria-controls="site-menu" aria-expanded="false">
            <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24">
                <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor"
                      stroke-width="2.5" stroke-linecap="round"/>
            </svg>
        </button>
        <div id="site-menu" class="navLinks">
            <a href="/">Home</a>
            ...
        </div>
    </nav>
</header>
```

- The 8 links move into a `<div id="site-menu" class="navLinks">`. The `collapsable` class is removed from every link. The `active` class and `aria-current="page"` stay.
- The Material Symbols `<link rel="stylesheet">` and both Google `preconnect` links are removed from all 9 files. The Open Sans `preload` stays.
- A visually-hidden `<span>` is not needed. The SVG is inline, so it cannot fail to load as the font could. The `aria-label` gives the name "Menu" (R1.5).
- `type="button"` is added.
- The SVG is about 250 bytes per page.

Options for the menu element:

| Option | Pros | Cons |
|---|---|---|
| A. Wrap the links in `<div id="site-menu">` (recommended) | `aria-controls` points at a real element. One CSS rule hides or shows all links. The `collapsable` class and its rules go | Edits the nav in 9 files. I would script it with `sed` and check with `grep` |
| B. `aria-controls` points at the `<nav>` itself | No wrapper | The nav contains the button, so the button controls its own parent. Hiding the nav would hide the button |

**CSS in `main.css`.** Delete the `.collapsable` rule, the two copied `#burger.material-symbols-outlined` blocks, the DESKTOP `#burger...` rule, and the `display` lines on `.topnav a` in the MOBILE and TABLET blocks. Add:

```css
.burger {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 14px 16px;
    margin-left: 2%;
    background: none;
    border: none;
    color: var(--black);
    cursor: pointer;
}

.burger:hover {
    color: var(--navy);
    translate: 0px 2px;
    transition: 0.1s;
}

.navLinks {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-evenly;
    width: 100%;
}

/* Burger pattern: everything below the desktop breakpoint */
@media screen and (max-width: 1367px) {
    .topnav {
        z-index: 6; /* above the fixed footer when the menu is open */
    }

    .navLinks {
        display: none;
        flex-direction: column;
        flex-wrap: nowrap;
        max-height: calc(100vh - 4rem);
        max-height: calc(100dvh - 4rem);
        overflow-y: auto;
    }

    .topnav.open .navLinks {
        display: flex;
    }
}

/* Links pattern: desktop */
@media screen and (min-width: 1368px) {
    .burger {
        display: none;
    }
}
```

- **One pattern at a time (R1.6).** Below 1368 px only the burger shows. At 1368 px and up only the links show. The tablet range moves to the burger.
- **CSS decides visibility (R1.1).** The `open` class on the nav shows the menu. JS sets no inline `display`.
- **Desktop looks the same.** `.navLinks` is a full-width flex row with the same `space-evenly` that `.topnav` had, and the burger is hidden. Check this visually.
- **Open menu fits (items 3 and 4 above).** Links stack in a column. `max-height` plus `overflow-y: auto` makes the list scroll inside the screen. `100dvh` with a `100vh` fallback handles phone browser bars. The `z-index` change from 5 to 6 puts the open menu over the footer. The skip link is at 10 and still wins.
- **44 px (R1.8).** `min-width` and `min-height` guarantee it. The current padding plus a 24 px icon should already give about 56 by 52.
- The `.hidden`, `.topnav a` `float` and other rules Phase 6 will tidy are left alone.

**Tablet option for R1.6.**

| Option | Result |
|---|---|
| A. Burger below 1368 px (recommended) | Matches the existing desktop breakpoint, so no new number to tune. Needs no measurement. Cost: tablets in landscape (1024 px) use the burger, not the link row |
| B. Keep links down to about 1100 px and burger below | Link row on more tablets. Needs a measured breakpoint and re-checking when a link is added. A wrong value brings back the two-row wrap |

R1.6 also says the nav "never grows taller than the body top padding". I read that as the closed state and the desktop row. An open burger menu is a dropdown over the page by design, and it scrolls inside the screen (above). Decisions, item 1.

**JS in `scripts.js`.** Replace `navMenuMover` and `bigWindowMenuShower` with:

```js
const DESKTOP = window.matchMedia('(min-width: 1368px)');

export function init() {
  const nav = document.querySelector('.topnav');
  const burger = document.getElementById('burger');
  if (!nav || !burger) return;

  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };

  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      burger.focus();
    }
  });

  // Crossing the breakpoint (resize or rotate) always starts closed.
  DESKTOP.addEventListener('change', () => setOpen(false));
}
```

- **R1.3.** CSS already shows the right pattern at every width. The `change` listener only resets the class and `aria-expanded`, so the two never disagree. It fires once per crossing, so the 100 ms debounce timer is not needed.
- **R1.7.** Escape closes and focuses the burger.
- **Each page JS (9 files).** Replace the `DOMContentLoaded` block with `import { init } from './scripts'` and `document.addEventListener('DOMContentLoaded', init)`. The `window.navMenuMover` global goes. The `module.hot` block and page-specific code stay.
- **No JS.** Below 1368 px the links are hidden and the burger does nothing. This is how it behaves today. Fixing it needs either an inline script (conflicts with the Phase 7 CSP) or a different pattern such as `<details>`. Not in the requirements. Noted as a known limit.

### 2. Contact form (R2)

**Markup (`contact.html`).**

```html
<ul class="dropShadow">
    <li class="center">My email: <a href="mailto:hello@joannaoates.com">hello@joannaoates.com</a></li>
    <li class="center">My mobile: <a href="tel:+447812087347">+447812087347</a></li>
</ul>
<form class="dropShadow slimBorder" name="contact" method="POST" action="/thank-you"
      netlify-honeypot="bot-field" data-netlify="true">
    ...hidden subject and honeypot unchanged...
    <p>
        <label for="contact-email">Email:</label>
        <input type="email" id="contact-email" name="email" autocomplete="email" required
               aria-describedby="contact-email-error" />
        <span class="fieldError" id="contact-email-error">Enter an email address, for example name@example.com.</span>
    </p>
    <p>
        <label for="contact-message">Message:</label>
        <textarea class="messageContact" id="contact-message" name="message" required
                  aria-describedby="contact-message-error"></textarea>
        <span class="fieldError" id="contact-message-error">Write a message so Joanna knows how to help.</span>
    </p>
    <div class="captcha" data-netlify-recaptcha="true"></div>
    <p><button type="submit">Send</button></p>
</form>
```

- The visible number stays in international form, as it is today (Phase 7 R3.3 keeps it as is). `tel:` uses the same digits as the JSON-LD.
- No name field is added (Decisions, item 4). Only `autocomplete="email"` applies.
- Honeypot, `netlify-honeypot`, `data-netlify="true"` and the `data-netlify-recaptcha` div are unchanged (R2.8).
- `action="/thank-you"` is the success page (section 5).

**Validation messages (R2.7 against R2.10).** Browser validation bubbles are not in the DOM, so nothing can be linked to them with `aria-describedby`. Options:

| Option | How | Pros | Cons |
|---|---|---|---|
| A. Native bubbles only | No change | No code | Fails R2.7. No message next to the field |
| B. Native validation plus CSS-shown messages (recommended) | The `<span class="fieldError">` above is hidden until the browser marks the field `:user-invalid` | No JS, meets R2.10. Message is next to the field and linked by `aria-describedby`. The bubble still works if `:user-invalid` is not supported | The browser bubble and the inline message can both show. Screen readers read the message as the field's description every time, not only on error. The message appears silently (no live region) |
| C. `novalidate` plus a small JS handler with `role="alert"` messages | Full control of wording and timing | Best screen reader behaviour | Custom JS on a form, which R2.10 allows only if B cannot meet R2.7. Needs a no-JS fallback |

B meets R2.7 as written. If the screen reader check shows the inline message is not announced well enough, C is the next step and I would ask first.

**CSS (`contact.css`).**

```css
/* In the input/textarea rule: remove `outline: none;` and change the border to
   `border: 1px solid var(--navy);` (R2.11, about 4.8:1 on white, above the 3:1 needed).
   Remove the old :focus rule. */
input[type=text]:focus-visible,
input[type=email]:focus-visible,
textarea:focus-visible {
    outline: 2px solid var(--navy);
    outline-offset: 2px;
    border-color: var(--navy);
}

button[type=submit] {
    min-height: 44px;
}

.fieldError {
    display: none;
    color: rgb(160, 0, 30);
}

input:user-invalid ~ .fieldError,
textarea:user-invalid ~ .fieldError {
    display: block;
}
```

- **Focus (R2.2).** Navy on the pale form background is about 4.6:1 by my calculation (white on navy is about 4.8:1, per Phase 6 R1.6). That is above 3:1. I will confirm with a checker.
- **Error colour.** `rgb(160, 0, 30)` on near-white is above 7:1 by my estimate. The message is words, so colour is not the only cue.
- **Separate rules.** `:user-invalid` is in its own rule so an older browser that does not know it drops only that rule.
- **Submit button (R2.1).** `min-height: 44px`. `button[type=submit]` also matches the pseudo `:hover` rule already there. No other change.

### 3. Thank-you page (R2.6)

New files, modelled on `404`:

| File | Content |
|---|---|
| `src/thank-you.html` | Same head as `404.html` (`<meta name="robots" content="noindex">`, no canonical, no Open Graph), same nav with no `active` link, `<main id="main" tabindex="-1" class="container defaultMargin">`, `<h1>Thank you</h1>`, one paragraph, and a link back to `/`. No footer, as on `404` |
| `src/thank-you.js` | Same as the updated `404.js`: imports `normalize.css`, `main.css`, and calls `init` |
| `webpack.pages.js` | `{ chunk: 'thankYou', template: 'thank-you.html', script: 'thank-you.js' }` |
| `netlify.toml` | A `/thank-you.html` to `/thank-you` redirect, in the same form as the other 8 |

- **Not added:** a nav link on the 9 other pages, or a `sitemap.xml` entry. The page is `noindex`, and it is only for people who just sent a message. `robots.txt` stays as is, because blocking the crawl would hide the `noindex`.
- **Copy (confirmed).** "Thank you. Your message has been sent." followed by "Back to the home page". No reply-time line (Decisions, item 3).
- **Dev server.** The form POST goes to Netlify, so the `npm run start` server cannot complete a submission. End to end is only testable on a deploy preview.
- Netlify serves `thank-you.html` at `/thank-you` through pretty URLs, as it does for the other pages. A submit then redirects the browser to `action`. I have not tested this on this site (R2.9).

### 4. Carousel (R3.1 to R3.5, R3.8)

**Markup (`consultations.html`, `nutritional-therapy.html`).** Replace the `venueSlideshow` div:

```html
<div class="carousel">
    <div class="carouselTrack dropShadow" role="region" aria-label="Photos of the Greenhouse venue" tabindex="0">
        <img src="media/reception-1r_.webp" alt="..." width="640" height="427" loading="lazy">
        <img src="media/06-the-woodland-room-4r.webp" alt="..." width="640" height="427" loading="lazy">
        <img src="media/07-the-sunshine-room-5.webp" alt="..." width="640" height="427" loading="lazy">
    </div>
    <div class="carouselControls">
        <button class="carouselBtn" type="button" data-dir="-1" aria-label="Previous photo">
            <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="carouselBtn" type="button" data-dir="1" aria-label="Next photo">
            <svg ... ><path d="M9 5l7 7-7 7" .../></svg>
        </button>
    </div>
</div>
```

- `alt`, `width`, `height` and `loading="lazy"` stay as they are (R3.4, R3.5). I do not change the alt wording.
- **Accessible name (R3.4).** `role="region"` plus `aria-label` on the scroller. It has `tabindex="0"` so keyboard users can focus it and scroll with the arrow keys (R3.2). Without the role, a focusable element with no role would have no useful name.
- **No `<ul>`.** `main.css` adds a green bullet to every `ul li`.
- **Load only what the layout needs (R3.5).** Each slide is 85% of the track, so the next photo peeks in and starts loading. The third loads when the user nears it. No extra requests are added. I do not add a `srcset`. The 640 px files are the largest that Phase 3 produced for these three.

**CSS in a new `src/carousel.css`**, imported by both pages' JS. Putting it in a new file avoids a third copy of the venue CSS. It is bundled into each page's own CSS file, so no extra request. The old `.venueSlideshow`, `.venueSlide` and `venueFade` rules are deleted from both page CSS files.

```css
.carousel {
    width: min(90%, 640px);
    margin: 0 auto;
}

.carouselTrack {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    border-radius: 8px;
}

.carouselTrack:focus-visible {
    outline: 3px solid var(--navy);
    outline-offset: 2px;
}

.carouselTrack img {
    flex: 0 0 85%;
    width: 85%;
    height: auto;
    aspect-ratio: 640 / 427;
    object-fit: cover;
    scroll-snap-align: center;
    border-radius: 8px;
}

/* Reserve the row so showing the buttons later does not shift the page */
.carouselControls {
    display: flex;
    justify-content: center;
    gap: 12px;
    min-height: 44px;
    margin-top: 8px;
    visibility: hidden;
}

.carousel.isReady .carouselControls {
    visibility: visible;
}

.carouselBtn {
    width: 44px;
    height: 44px;
    border: none;
    border-radius: 50%;
    background: var(--navy);
    color: var(--white);
    cursor: pointer;
}

.carouselBtn[aria-disabled="true"] {
    opacity: 0.4;
    cursor: default;
}
```

- **No auto-advance (R3.1).** No animation and no timer.
- **Swipe (R3.2)** comes from `overflow-x: auto` and scroll-snap. No JS.
- **Visible cues (R3.3).** The next photo peeks in, and the buttons below are 44 by 44 px with names. White on navy is about 4.8:1.
- **Buttons are `visibility: hidden` until JS runs (R3.8).** Without JS, the carousel still scrolls and swipes. The hidden buttons are out of the tab order and the accessibility tree. The row keeps its 44 px height, so there is no layout shift when they appear.
- **Disabled at the ends** uses `aria-disabled`, not `disabled`, so focus is not lost when the last photo is reached.

**JS in a new `src/carousel.js`** (about 0.5 KB minified, not measured):

```js
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initCarousels() {
  for (const root of document.querySelectorAll('.carousel')) {
    const track = root.querySelector('.carouselTrack');
    const [prev, next] = root.querySelectorAll('.carouselBtn');
    if (!track || !prev || !next) continue;

    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 1;
      prev.setAttribute('aria-disabled', String(track.scrollLeft <= 1));
      next.setAttribute('aria-disabled', String(track.scrollLeft >= max));
    };

    for (const btn of [prev, next]) {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-disabled') === 'true') return;
        const step = track.firstElementChild.offsetWidth;
        track.scrollBy({
          left: Number(btn.dataset.dir) * step,
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
        });
      });
    }

    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
    root.classList.add('isReady');
  }
}
```

- Smooth scrolling is skipped when the visitor asks for reduced motion.
- `consultations.js` and `nutritional-therapy.js` import `./carousel.css` and `initCarousels`, and call it in the same `DOMContentLoaded` handler as `init`.

### 5. Reduced motion for the arrow (R3.6, R3.7)

In `about.css`, `consultations.css` and `nutritional-therapy.css`, change only the animation lines:

```css
.arrow span {
    /* ...existing static styles, without the animation line... */
}

@media (prefers-reduced-motion: no-preference) {
    .arrow span {
        animation: animate 2s 2;
    }
}
```

and wrap the two `nth-child` delay rules and `@keyframes animate` in the same media query, or leave them outside, since they only matter when an animation runs. I will leave the delays and keyframes where they are to keep the diff small.

- **Reduced motion:** the arrow shows static (R3.6). With no animation, each `span` keeps its default `opacity: 1`.
- **Normal motion:** `2s 2` runs twice, about 4 seconds, then stops with the arrows visible and static. That is under the 5-second limit in R3.7. It replaces `infinite`. The scroll cue is still seen, and it no longer moves forever for someone who does not scroll.
- With the venue slideshow removed (section 4), nothing else in `src/` animates. I will confirm with `grep -rn 'animation\|@keyframes' src` after the change.

## Order of work

Each step is its own commit on branch `phase-5-interactive-ui`, so each can be reverted alone.

1. Baseline: `git status`, `npm run build-prod`, and save sizes of `dist/*.js` and `dist/*.css`. Save `grep` counts for `collapsable`, `material-symbols` and `googleapis`.
2. Menu: `main.css`, `scripts.js`, the 9 HTML files and the 9 page JS files.
3. Contact form: `contact.html`, `contact.css`.
4. Thank-you page: `thank-you.html`, `thank-you.js`, `webpack.pages.js`, `netlify.toml`. The `action` in step 3 points at this page, so steps 3 and 4 go in together when merged.
5. Carousel: `carousel.css`, `carousel.js`, the two HTML files, the two page JS files, and removal of the venue CSS.
6. Arrow motion: the three page CSS files.
7. Build and checks.

## Risks

| Risk | Mitigation |
|---|---|
| Moving 901 to 1367 px to the burger changes the tablet experience | Decisions, item 1. Easy to reverse (one media query) |
| Desktop nav spacing shifts because links are now inside `.navLinks` | Visual check at 1368 and 1400 px against the live site |
| `action="/thank-you"` breaks the form on Netlify (the search results include reports of a custom `action` interfering with submissions, mostly on JS-framework sites) | This is a plain static form, so the documented flow applies, but it is only proven on a deploy preview. The change is one attribute, so it reverts easily. Until tested, the form is recorded as "not tested end to end" |
| `:user-invalid` not supported in a visitor's browser | The native bubble still works. Only the inline message is missing |
| Open menu hides the bottom links on short screens | `max-height` plus scrolling inside the menu. Test in landscape on a phone or with devtools at 667 by 375 |
| Unsubsetted Google Fonts removal affects the Phase 7 CSP | Phase 7 R1.3 already expects Google Fonts to be gone |
| Phase 6 R2.1 and R1.3 now overlap with this phase | Noted above. Phase 6 should re-check its requirements against what lands here |

## Verification

**I can run:**

- Build: `npm run build-prod`, then sizes of `dist/*.js` and `dist/*.css` per page, compared with the baseline (R verification: "JS and CSS size change per page"). Expected change: menu JS smaller (no timer, no globals), carousel JS about 0.5 KB on 2 pages, CSS slightly smaller on the 2 carousel pages (the venue rules go, the carousel rules come).
- `grep -rn 'collapsable\|material-symbols\|googleapis\|gstatic' src dist` returns nothing.
- `grep -rn 'style.display\|navMenuMover\|bigWindowMenuShower' src` returns nothing from the menu code (the arrow handlers still use `style.display`).
- `grep -rn 'animation\|@keyframes' src` shows only the arrow rules inside the reduced-motion media query, plus the keyframes.
- `grep -c 'aria-controls="site-menu"' src/*.html` is 1 for each of the 9 files, and `id="site-menu"` is 1 for each.
- In `dist/contact.html`: `data-netlify`, `netlify-honeypot`, `data-netlify-recaptcha`, `action="/thank-you"`, `autocomplete="email"` and two `required` attributes survive the minifier. `dist/thank-you.html` exists and `dist/sitemap.xml` does not list it.
- Contrast of navy on the form background, navy on white (resting border, R2.11) and the error colour, by calculation.

**You need to run, because I have no browser:**

- Resize and rotate test at 375, 768, 1024 and 1400 px (and 1368 px for the edge). Record: one pattern only, nav on one row at 1368 px and up, menu closed after crossing the breakpoint, open menu scrolls in landscape and sits over the footer.
- Keyboard-only walkthrough of the menu (Tab, Enter, Escape returns focus), the form (focus ring, error messages) and the carousel (Tab to the track, arrow keys scroll, buttons work). Record done or not done.
- Screen reader check of `aria-expanded` on the burger, the carousel name, and the form errors. Record done or not done.
- Swipe on a real touch screen.
- Visual comparison of the desktop nav and the venue section with the live site.
- Deploy preview: submit a test message, confirm the thank-you page shows and the message arrives in Netlify Forms. Without a preview, record "not tested end to end".

## Decisions (from your answers)

1. **Tablet nav (R1.6).** Burger below 1368 px (option A). The open dropdown is exempt from the "never taller than the body top padding" clause. That clause applies to the closed state and the desktop row.
2. **Validation messages (R2.7).** Option B: native validation plus CSS-shown messages. No JS. Option C (custom handler) is used only if the screen reader check shows B is not announced well enough, and I ask first.
3. **Thank-you page text.** "Thank you. Your message has been sent." plus a link home. No reply-time line.
4. **Name field.** Not added. Only `autocomplete="email"` is set (R2.3 is met for the one field that exists).
5. **Input border contrast.** Added as R2.11 in `requirements.md`. The resting border changes from purple to navy.
