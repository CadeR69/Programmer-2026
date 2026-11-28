# EGM Lite checklist: Sorghum & Ash restaurant site

**Task:** build a fancy restaurant website for a fictional restaurant, as a
static practice site in the Programmer-2026 repo, served by GitHub Pages at
`https://cader69.github.io/Programmer-2026/SorghumAndAsh/`. It must pass
Cade's 20-item pre-launch checklist and get an unslop design pass. No paid
tools, no new dependencies.

**Review baseline:** commit `0265179` on branch
`claude/marketplace-heydamir-unslop-1d2833`; the working tree was clean before
this task. Everything this task adds lives in `SorghumAndAsh/`.

**Spec review status:** Goldfish spec review returned 10 findings (4 P1,
5 P2, 1 P3). Triage: 10 FIX, 1 CONTEST. The fixes are folded into the targets
and test plan below; the CONTEST rationale is recorded at the end.

**Exec status (2026-11-28):** every change target is done and
`node SorghumAndAsh/_source/check.mjs` passed all 108 checks before the diff
review. Where the build moved away from this plan, the target below says so.

**Diff review status (2026-11-28):** the Goldfish diff review returned 5
findings (1 P1, 4 P2). Triage: 5 FIX, 0 CONTEST. All five are fixed (see
"Diff review fixes" below), and the suite passes 119 checks.

**Concept:** Sorghum & Ash, a fictional 24-seat wood-fired tasting-menu
restaurant in Paducah, Kentucky. Open Wednesday to Saturday, seatings at 5:30
and 8:30 pm. Online requests run from tomorrow to 60 days ahead (dates in
Kentucky's calendar), for parties of 1 to 6; same-day and larger parties
call. Tasting menu $145, wine pairing $85, zero-proof pairing $55.
Phone (270) 555-0148 (the 555-0100 to 555-0199 block is reserved for fiction),
email `reservations@sorghumandash.example` (`.example` is a reserved domain).
No street address and no staff names, so nothing points at a real place or
person. A visible line in the header, the meta description and the social
card says it is a demo.

## Change targets

- [x] `SorghumAndAsh/index.html`: the one-page site. Header with the wordmark,
  the demo notice and anchor links (Menu, Story, Visit, Reserve); hero with
  the main call to action; the eight-course tasting menu with prices; the
  kitchen's story; visit details (hours, seatings, dress, dietary needs,
  step-free access); the reservation form; a footer with the
  fictional-restaurant notice and links to privacy and terms. Meta title,
  description (it says demo), absolute https canonical, `og:url` and
  `og:image`, Twitter card tags, preload for both fonts. Every asset and page
  link is relative.
- [x] `SorghumAndAsh/style.css`: all styles. Dark warm palette, Cormorant
  Garamond for display type, Inter for body text, layout that works from
  320 px wide up, type in `rem` so 200% text holds, visible focus styles,
  `[hidden]` always hides, no italics (`font-synthesis: none`), smooth
  scrolling only under `prefers-reduced-motion: no-preference`.
- [x] `SorghumAndAsh/script.js`: the hero fire and the form.
  - Hero fire (unslop "glyphs" treatment): a canvas draws the hearth in
    letters from the winter menu, heat picking each letter's color from ash
    to white heat. Changed in the design pass from a fixed grid of cells to
    running text at Inter's own spacing, so the words read as words; the
    shape is now coals, two dark logs, uneven bending tongues and a few of
    the menu's "·" dots as sparks. Heat is computed once per size; about 2%
    of the letters flicker 8 times a second, paused off screen and static
    under reduced motion. The canvas keeps its space in the layout, so
    nothing jumps when it draws.
  - The form ships with `hidden`; the script shows it. With JavaScript off,
    a `<noscript>` note gives the phone number, so nothing can POST to
    GitHub Pages.
  - "Today" is Kentucky's date (`Intl.DateTimeFormat` with
    `timeZone: "America/Chicago"`, read with `formatToParts`, given an
    explicit `new Date()`). Date math runs on `Date.UTC` calendar values, so
    no time zone or daylight-saving shift can move a day. `min` is tomorrow,
    `max` is today + 60.
  - Rejects a date before tomorrow (call for today), past day 60, or on
    Sunday to Tuesday, each with its own message.
  - Errors appear inline, linked with `aria-describedby`; the name, email
    and date fields get `aria-invalid="true"` and a red border; the seating
    group gets the red border through a class, since ARIA does not allow
    `aria-invalid` on a group; focus moves to the first invalid field.
  - A valid submit shows a confirmation in a `role="status"` region that says
    plainly that nothing was sent. `preventDefault()` on every submit, so the
    URL never changes.
  - No honeypot: the form sends nothing, so there is nothing to protect.
- [x] `SorghumAndAsh/fonts/cormorant-garamond.woff2` and
  `SorghumAndAsh/fonts/inter.woff2`: copied from `salon_elite/fonts`
  (Latin subset, variable weight), `font-display: swap`, so no request goes
  to Google Fonts. Check with fontTools that both contain `& é – — ’ ·`.
- [x] `SorghumAndAsh/favicon.svg` and `SorghumAndAsh/apple-touch-icon.png`
  (180 × 180): the ampersand from Cormorant Garamond, in ember on charcoal.
  The PNG covers iOS home-screen icons, which ignore SVG.
- [x] `SorghumAndAsh/og-image.jpg` (1200 × 630, at most 100 KB) and
  `SorghumAndAsh/_source/og-card.html`: the social preview card, rendered
  from HTML in the site's own fonts with headless Chrome, following
  `salon_elite/_source/og-card.html`. The card text says demo.
- [x] `SorghumAndAsh/privacy.html`: original privacy policy that matches what
  the site does: no cookies, no analytics, fonts self-hosted, the demo form
  sends nothing anywhere.
- [x] `SorghumAndAsh/terms.html`: site terms and the reservation policy
  (a request is not a booking; cancellation window), with the
  fictional-restaurant notice.
- [x] `SorghumAndAsh/sitemap.xml`: the three pages at their GitHub Pages URLs.
- [x] `SorghumAndAsh/README.md`: what the site is, the files, how to run the
  checks, the design direction, and the credits (folded in, so there is no
  separate `CREDITS.md`). The pre-launch status went to `LAUNCH-CHECKLIST.md`,
  as in `salon_elite/`.
- [x] `SorghumAndAsh/fonts/OFL.txt`: added. The fonts' name tables carry the
  copyright and the licence URL but not the licence text, which OFL 1.1 asks
  every copy to include. Text copied from a local OFL.txt, not retyped.
- [x] unslop pass over the finished pages, in its order: spacing, color,
  icons, copy, type, layout, details, visuals, motion. Its changes land in
  the files above.
- [x] Pre-launch checklist walk, in `LAUNCH-CHECKLIST.md`: 15 done, 4 not
  applicable with reasons, 1 needs Cade (analytics).

## Test plan

Tools come from `/home/cade/Programmer-2026/salon_elite/node_modules`
(git-ignored, so absent from this worktree): html-validate, stylelint with
stylelint-config-standard, axe-core, and playwright-core 1.63 driving
`/usr/bin/google-chrome`. No `npm install`. Every check below lives in
`SorghumAndAsh/_source/check.mjs`; `_source/` is not published (see the
hosting facts).

- Serve a path shaped like the live one: the script's own server maps
  `/Programmer-2026/` to the repo, so pages load from
  `http://127.0.0.1:<port>/Programmer-2026/SorghumAndAsh/`.
- grep: no `href="/` or `src="/` in the three pages.
- html-validate (recommended preset) on the three pages: 0 errors.
- stylelint (standard config) on `style.css`: 0 problems, with
  `no-descending-specificity` off and the reason in
  `_source/stylelint.config.mjs`.
- Each page has a title of 10 to 70 characters and a description of 50 to
  160.
- Playwright at 320, 375 and 1440 px wide, all three pages: axe-core 0
  violations (its "incomplete" results reported too), no sideways scroll, no
  console errors, no request to any host but the local server, screenshots
  saved for review.
- Text at 200% (root font size) at 320, 640, 768, 960 and 1280 px wide, all
  three pages: no sideways scroll. The breakpoints are in px and stay put
  when text grows, so the widths between them count.
- `prefers-reduced-motion: reduce` emulated: `scroll-behavior` is `auto`.
- Contrast computed for every text and background pair: at least 4.5:1 for
  body text, 3:1 for large text and control borders.
- Form, run in America/Chicago, Pacific/Auckland and UTC with the clock fixed
  at `2026-11-29T02:00:00Z` (Saturday 28 November, 8 pm in Kentucky; already
  Sunday in Auckland and UTC):
  - `min` is `2026-11-29`, `max` is `2027-01-27`.
  - 27 Nov rejected (past, with its own message); 28 Nov rejected (same
    day); 29 Nov and 1 Dec rejected (closed); 2 Dec accepted; 27 Jan
    accepted (day 60); 28 Jan rejected (day 61).
  - In America/Chicago: a name of only spaces and a half-typed email get
    their own messages, and a party of one reads "1 guest".
  - After a request, no error message, `aria-invalid` or `.is-invalid` is
    left.
  - Empty submit: errors on name, email, date and seating, `aria-invalid` on
    name, email and date, focus on the name field, and the email field's
    border in the error color.
  - axe re-run in the error state and in the success state.
  - The URL is unchanged after every submit.
- Summer clock `2027-07-10T05:30:00Z`: 10 July has just begun in Kentucky
  (UTC-5), so `min` is `2027-07-11` and `max` is `2027-09-08`. A fixed UTC-6
  offset would give 9 July.
- JavaScript off: the form is hidden and the phone note is visible.
- Keyboard-only pass: every link and form control is reachable in order and
  shows a visible focus style. Chrome stops on the date field four times
  (month, day, year, calendar button), so repeats of one element count once.
- Page weight: `index.html` plus everything it loads at most 250 KB; request
  count reported.

## Diff review fixes (2026-11-28)

- [x] [1] [P1] Text at 200% ran off the side at 320, 640 to 800 and 960 to
  1024 px. The header row now wraps above 640 px too, the wordmark may wrap,
  and `.tel` is an inline-block. The 200% check covers five widths on all
  three pages, and a probe found no overflow at 19 widths from 320 to 1440.
- [x] [2] [P2] Form checks added: a past date (now with its own message), a
  name of spaces, a half-typed email, one guest, nothing left invalid after
  a request, and a summer clock. The reviewer's 03:30 UTC instant gives
  9 July under both UTC-5 and a fixed UTC-6, so the check uses 05:30 UTC.
- [x] [3] [P2] The privacy page no longer says typed details are gone on
  reload: Chrome refilled them after Back in a probe, and Firefox refills
  on reload. It now says the site keeps no copy and the browser may refill
  the form, and "stores nothing on your device" became "uses no browser
  storage".
- [x] [4] [P2] The confirmation is set 100 ms after the status is cleared,
  and each submit cancels a pending one, so a repeated request is announced
  again.
- [x] [5] [P2] The README's file list includes README.md and
  LAUNCH-CHECKLIST.md.

## Deferred empirical tests

- [⏳ ACK] Lighthouse mobile score: Lighthouse isn't installed, and adding it
  means downloading an npm package. Measure page weight now; run Lighthouse
  from Chrome DevTools once the site is pushed.
- [⏳ ACK] The live URLs: checkable only after Cade pushes. The host itself
  was checked on 2026-11-28: `http://cader69.github.io/Programmer-2026/salon_elite/`
  answers 301 to https, and the https certificate is valid.
- [⏳ ACK] Link previews: how chat apps and social sites render and cache the
  card is checkable only once the page is public. Paste the live URL into a
  chat app after the push.
- [⏳ ACK] A repeated request read aloud: no screen reader runs in the
  suite. The gap between clearing and setting the confirmation is the usual
  fix; to hear it, turn on a screen reader (Orca on Linux), send the same
  request twice, and listen for the second confirmation.

## Verified hosting facts (2026-11-28)

- `robots.txt`: Google's documentation says the file "must be located at the
  root of the site host". `https://cader69.github.io/robots.txt` returns 404,
  so crawlers may crawl everything. A file in this folder would do nothing.
- 404 page: a missing URL under `salon_elite/`, which has its own `404.html`,
  returned the repo-root page ("Page not found | Programmer-2026"). Folder
  404 pages are ignored; the neutral root page covers this site.
- Jekyll: the GitHub Pages API reports `build_type: legacy` from `main`, `/`.
  `salon_elite/_source/og-card.html` is tracked on `main` and returns 404
  live, while `salon_elite/index.html` returns 200. Folders starting with `_`
  are not published.
- Name: web searches for "Sorghum & Ash" (restaurant; Kentucky) found no
  business by that name. The nearest is Sorghum & Salt in Charleston, SC.

## Pre-review exclusions (decided during planning)

- No photos and no generated images: no licence work and no paid tools (see
  `egm_lite_alternatives.md`).
- No real reservation backend: GitHub Pages has none, and a form service is
  Cade's decision because it hands guest details to a third party.
- Spam protection: not applicable while the form sends nothing. It comes back
  with a form service (Cade's decision).
- Analytics: Cade's decision (GoatCounter, as on CoolBeansCoffee), so the
  privacy page says the site has none.
- No cookie banner: the site sets no cookies.
- `noindex`: Cade's decision. Default is indexable, like the other practice
  sites; the demo notice sits in the meta description, so search snippets
  show it.
- No test file in the published part of the folder: the checks live in
  `_source/check.mjs`, which GitHub Pages leaves out, and the results go in
  `LAUNCH-CHECKLIST.md`.

## Accepted CONTEST rationales

- [11] `robots.txt` reported as a gap: it is not applicable, with the reason
  above. A missing root file means crawl everything, which this site wants.
  The one thing it would add, pointing crawlers at the sitemap, goes to Cade
  as a Search Console submission.

## Needs Cade

- Analytics: GoatCounter (as on CoolBeansCoffee) or none.
- A form service, if the form should ever send, plus its spam filter.
- `noindex` or not.
- After the push: open the live URL, Lighthouse, a link-preview check, and
  the sitemap submitted in Search Console.

---

### 🔍 Assumption Lifecycle Legend:

- `[⚠️ UNVERIFIED]`: Siloed external contract. Requires indisputable evidence
  to verify.
- `[⏳ ACK]`: Acknowledged assumption. Factual evidence unavailable; risk
  accepted and opaque-box empirical test strictly scheduled.
