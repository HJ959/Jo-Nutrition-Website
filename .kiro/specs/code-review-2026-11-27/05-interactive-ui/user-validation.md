# Phase 5 User Validation

Branch: `phase-5-interactive-ui` (4 commits, not merged, not pushed). Run `npm run start` and open http://localhost:8080 (or `http://<machine-ip>:8080` on a phone). These checks cover tasks 10 to 12 in `tasks.md`.

Record the result next to each item: pass, fail (with a note), or not done.

## 1. Desktop nav (1400 px and 1368 px)
- [x] One row of 8 links, no burger.
- [x] Spacing matches the live site.

## 2. Burger (1367, 1024, 768 and 375 px)
- [x] Only the burger shows, no link row.
- [x] Clicking the burger stacks the links in a column. Clicking again closes it.
- [x] For 901 to 1367 px, note whether both patterns ever showed and whether the links wrapped (the design could not measure this).

### User notes
1367 exactly has the burger and the 8 spread across 1366 has just the burger and 1368 has just the 8.
Fixed with `max-width: 1367.98px` and confirmed by the user on 2026-12-09.

## . Resize and rotate
- [x] Open the menu at 375 px, widen past 1368 px, then shrink back. The menu starts closed.
- [x] The burger and the menu never disagree.

### user notes
Only in that tiny 1367 window rest is good.

## 4. Landscape phone (667 x 375)
- [x] The open menu scrolls inside the screen and every link is reachable.
- [x] Scrolled to the footer, the open menu sits above it.

## 5. Keyboard on the menu
- [x] Tab to the burger, press Enter: the menu opens.
- [x] Press Escape: the menu closes and focus returns to the burger.

## 6. Contact form (`/contact`)
- [x] The email and phone links open the mail app and the dialler.
- [x] Tabbing through the fields shows a 2 px navy focus ring.
- [x] Resting borders are navy.
- [x] Submitting empty shows a red message under each field, plus the browser's own bubble.
- [x] A badly formed email shows the email message.
- [x] The Send button is at least 44 px tall.
- [x] The email field autofills (phone or devtools autofill).

## 7. Screen reader on the form
- [x] The error messages are announced well enough.
- If not, stop and ask before moving to the JS handler (design option C, R2.10).


## 8. Thank-you page
- [x] `/thank-you.html` on the dev server shows the nav, "Thank you", "Thank you. Your message has been sent.", a link home, and no footer.
- [x] A real submit cannot complete on the dev server (see section 13).

## 9. Carousel (`/consultations` and `/nutritional-therapy`)
- [x] Nothing auto-advances. The next photo peeks in at the right.
- [x] Swiping (touch or trackpad) snaps to each photo.
- [x] Tab to the photo strip. Arrow keys scroll it, and it shows a focus outline.
- [x] Previous and next buttons work. Each dims at its end of the strip.
- [x] The section looks like the live site.

## 10. Carousel without JS
- [x] With JS blocked in devtools, the strip still scrolls and swipes.
- [x] The buttons stay hidden and the page does not jump.

### USer notes
it showed them all the photos when js disabled, but that's fine as you can just see the images.

## 11. Motion (`/about`, `/consultations`, `/nutritional-therapy`)
- [x] The arrow chevrons animate for about 4 seconds, then stay still.
- [x] With `prefers-reduced-motion: reduce` set in devtools, the arrow never animates.
- [x] With reduced motion set, the carousel buttons scroll without smooth animation.

## 12. Screen reader on the menu and carousel
- [ ] The burger is announced as "Menu" with its expanded or collapsed state. (skipped by the user, 2026-12-09)
- [ ] The photo strip is announced as "Photos of the Greenhouse venue". (skipped by the user, 2026-12-09)

## 13. Form end to end (needs a deploy preview)
Pushing the branch to get a preview needs your confirmation.
- [x] Submit a test message. The thank-you page shows and the message arrives in Netlify Forms. Tested on production after the push, not on a preview.
- If no preview is available, record "not tested end to end" in `tasks.md`.

## 14. Merge (after the checks above)
- [x] Review the commit list: `git log --oneline main..phase-5-interactive-ui`.
- [x] Merge into `main` and push (ask the agent to do this).
- [ ] Tell Phase 6 that R1.1, R1.3, R2.1 and R2.2 are partly or fully done here (menu `init()`, one `.burger` rule, arrow copies edited in place but not merged). Tell Phase 7 about the `thank-you` page and the `webpack.pages.js` entry.

## Reference: build results
- Both `build-prod` and `build-dev` succeed with no warnings.
- Menu JS did not shrink: most pages grew by 5 bytes, `eatingDisorders.js` shrank by 24.
- Carousel pages grew: `consultations.js` +763 B, `nutritionalTherapy.js` +763 B, `consultations.css` +475 B, `nutritionalTherapy.css` +475 B.
- `shared.css` went from 6096 to 5815 bytes.
- Calculated contrast: navy on white 4.83:1, navy on form background 4.58:1, error red on form background 7.58:1.
