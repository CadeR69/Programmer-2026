# Sorghum & Ash

A demo site for a fictional restaurant: 24 seats and one wood-fired tasting menu in
Paducah, Kentucky. One page, plus privacy and terms. Plain HTML, CSS and JavaScript,
with no build step and no libraries.

Nothing here is a real business. The phone number sits in the 555-0100 to 555-0199
range set aside for fiction, the email addresses use the reserved `.example` domain,
and the reservation form checks what you type and sends nothing. Every page says so.

Live: https://cader69.github.io/Programmer-2026/SorghumAndAsh/

[LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md) has the pre-launch checklist and its results.
One item needs a decision (analytics), and three checks can only run on the live URL.

## Files

```
index.html           home page: hero, winter menu, story, visit details, reservation form
privacy.html         privacy policy, matched to what the site actually does
terms.html           terms, including how the reservation policy would work
style.css            the one stylesheet, design tokens at the top
script.js            the hearth drawing and the form
fonts/               Cormorant Garamond and Inter, self-hosted, with their licence in OFL.txt
favicon.svg  apple-touch-icon.png  og-image.jpg  sitemap.xml
README.md            this file
LAUNCH-CHECKLIST.md  the pre-launch checklist and its results
_source/             not published: the checks, the video recorder, linter settings and
                     the social card's source
_egm/                not published: the EGM Lite plan and review notes for this build
```

GitHub Pages leaves out folders whose names start with `_`, so `_source/` and `_egm/`
are in the repo but not on the site.

## Run the checks

From the repo root:

```bash
node SorghumAndAsh/_source/check.mjs
```

It needs Google Chrome, and borrows html-validate, stylelint, axe-core and
playwright-core from `salon_elite/node_modules` (run `npm install` there once, or set
`NODE_MODULES`). Add `--render` after changing the hearth or the favicon, to redraw
`og-image.jpg` and `apple-touch-icon.png`.

One run serves the folder at the same path as GitHub Pages and checks HTML and CSS,
contrast, every page at 320, 375 and 1440 px with axe, 200% text at five widths, reduced
motion, the form in three time zones and in summer time, the form with JavaScript off,
the keyboard order and focus rings, and the page weight. It exits non-zero if anything
fails.

## Make a phone video

```bash
node SorghumAndAsh/_source/record.mjs ~/Videos/SorghumAndAsh-instagram.mp4
```

It plays the home page in Chrome at phone size and records it for Instagram Reels: 34
seconds at 1080 × 1920 and 30 fps, from the headline to the fire, the menu, the story and
a filled-in reservation, with a silent audio track to put music over. The page runs on a
frozen clock that moves one frame at a time, so every frame is evenly timed. It needs
ffmpeg as well. Pass `--dry-run` in place of the file name to run the steps without
making a video.

## Design

Direction, written before any styling, with the unslop skill:

- **Product:** a 24-seat restaurant that cooks one tasting menu over a wood fire
- **Character:** smoky, patient, exact
- **World:** a white-oak hearth, cast iron, a menu printed on cotton paper, Kentucky
  river country, sorghum and bourbon staves
- **Moments:** the hearth in the hero, drawn in letters from the menu, and the menu
  itself as a printed paper card
- **Signature:** the fire note on each course (how it meets the fire), in rust ink

The hearth is running text: each row is a line of the winter menu, and each letter
takes the color of the heat where it falls. About 2% of the letters shift a step
hotter or cooler eight times a second. The drawing holds still for anyone who asks
for reduced motion, and pauses when it is off screen.

Three deliberate departures from the skill's defaults:

- On phones the three nav links sit in a second row instead of behind a menu button,
  because three links fit and a button labelled "Menu" would clash with the food menu
- The wordmark is set in the display face, Cormorant Garamond, not in Inter
- The menu card has 4 px corners and a square printed frame, like card stock, not
  the 12 to 16 px of an interface card

## Credits

- [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) by Christian
  Thalmann, and [Inter](https://github.com/rsms/inter) by Rasmus Andersson. Both are
  under the SIL Open Font License 1.1; the licence and copyright lines are in
  `fonts/OFL.txt`.
- The favicon is the ampersand from Cormorant Garamond. Every other picture is drawn
  in code.
- Design pass: [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky
  ([@heydamir](https://x.com/heydamir)), CC BY 4.0.
