# Sorghum & Ash: pre-launch checklist

Run date: 28 November 2026
Site: `SorghumAndAsh/`, a GitHub Pages folder of the public Programmer-2026 repo.
Static HTML, CSS and JavaScript. A demo for a fictional restaurant.
Checked in Chrome at 320, 375 and 1440 px wide, and with text at 200% from 320 to 1440 px.

```bash
node SorghumAndAsh/_source/check.mjs
```

119 checks, all passing:

| Check                                   | Result                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------- |
| HTML validity (html-validate)           | 0 errors on all 3 pages                                                   |
| CSS (stylelint, standard config)        | 0 problems                                                                |
| Accessibility (axe-core)                | 0 violations: 3 pages at 3 widths, plus the form's error and sent states  |
| Contrast, computed from the palette     | 14 pairs pass; the lowest is 4.68:1 (hints on the form card)              |
| Keyboard                                | 21 tab stops in page order, each with a visible focus ring                |
| Form                                    | date rules hold in Kentucky, Auckland and UTC time; the URL never changes |
| JavaScript off                          | the form stays hidden, and the phone and email show instead               |
| Reduced motion                          | the hearth holds still and smooth scrolling is off                        |
| Weight of the home page                 | 127 KB in 6 requests, nothing from other hosts                            |

## Scoreboard

| #   | Item                  | Status                 |
| --- | --------------------- | ---------------------- |
| 1   | Privacy policy        | Done                   |
| 2   | Terms and conditions  | Done                   |
| 3   | HTTPS                 | Done, by GitHub Pages  |
| 4   | Cookie consent banner | Not applicable         |
| 5   | Meta titles           | Done                   |
| 6   | Meta descriptions     | Done                   |
| 7   | Social preview image  | Done                   |
| 8   | Favicon               | Done                   |
| 9   | sitemap.xml           | Done                   |
| 10  | robots.txt            | Not applicable         |
| 11  | Alt text              | Done                   |
| 12  | Image compression     | Done                   |
| 13  | Color contrast        | Done                   |
| 14  | Mobile friendly       | Done                   |
| 15  | Page load speed       | Done locally           |
| 16  | Custom 404 page       | Not applicable         |
| 17  | Form validation       | Done                   |
| 18  | Spam protection       | Not applicable         |
| 19  | Analytics             | **Needs Cade**         |
| 20  | Clear call to action  | Done                   |

15 done, 4 not applicable with a reason, 1 needs a decision.

## Item by item

1. **Privacy policy.** `privacy.html`, linked from every footer. It says what the site
   really does: no cookies, no storage, no analytics, a form that stays in the browser,
   fonts served from the same folder, and GitHub's own logging of visitor IP addresses.
2. **Terms.** `terms.html`: a request is not a booking, a confirmed table is held 15
   minutes, cancellation is free up to 48 hours and $50 a guest after. It states that
   the demo takes no bookings and no payments.
3. **HTTPS.** GitHub Pages serves `cader69.github.io` over HTTPS. Checked today on the
   live host: plain http answers 301 to https, and the certificate is valid.
4. **Cookie banner.** Not applicable: the site sets no cookies and stores nothing, and
   the code has no cookie or storage calls. A banner is for non-essential cookies or
   trackers, and there are none.
5. **Titles.** One per page, 21 to 60 characters.
6. **Descriptions.** One per page, 87 to 154 characters. The check enforces 50 to 160.
7. **Social image.** `og-image.jpg`, 1200 × 630, 69 KB, with absolute `og:image`,
   `og:url`, alt text and a large Twitter card. Drawn from `_source/og-card.html`.
8. **Favicon.** `favicon.svg` (the ampersand from Cormorant Garamond) and a 180 px
   `apple-touch-icon.png`, linked on all three pages.
9. **sitemap.xml.** Lists the three pages at their live URLs, and matches each page's
   canonical link.
10. **robots.txt.** Not applicable: a robots.txt only counts at the root of the host
    (`cader69.github.io/robots.txt`), which this repo does not serve; that address
    returns 404 today. Search engines learn about the sitemap through Search Console
    instead (see "After the push").
11. **Alt text.** There are no `<img>` elements. The hearth canvas has `role="img"` and
    a label, and the social card has `og:image:alt`. axe finds nothing missing.
12. **Image compression.** The social card is a quality-82 JPEG at 69 KB, the icons
    total 10 KB, and both fonts are WOFF2 (37 and 47 KB).
13. **Contrast.** Every text color passes WCAG AA against the surface it sits on, and
    the form's control edges pass 3:1. Computed from the palette in `style.css`, and
    confirmed by axe in every state.
14. **Mobile.** No sideways scrolling at 320, 375 or 1440 px, or with text at 200% at
    any width from 320 to 1440 px: the header wraps onto a second row instead. The main
    buttons are 48 px tall, the header's Reserve button 36 px, and the fields 44 px.
15. **Speed.** 127 KB in 6 requests: no frameworks, no third parties, fonts preloaded,
    the script deferred, and the hearth paused when off screen. A Lighthouse score
    needs the live URL (see "After the push").
16. **Custom 404.** Not applicable: GitHub Pages serves one 404 page per site, the
    repo-root `404.html` ("Page not found | Programmer-2026"). A `404.html` inside this
    folder would never be shown; checked under `salon_elite/`, which has its own and
    still gets the root page.
17. **Form validation.** Name, email, date and seating are required. The date follows
    Kentucky's calendar, summer time included: from tomorrow to 60 days ahead, Wednesday
    to Saturday only, and a past date gets its own message. Errors appear under each
    field, are tied to it with `aria-describedby`, and turn its border red; the text
    fields also get `aria-invalid`. Focus moves to the first error.
18. **Spam protection.** Not applicable: the form sends nothing anywhere, and with
    JavaScript off it stays hidden, so it cannot post to GitHub Pages. A real form
    service would bring its own spam filter (see "Needs Cade").
19. **Analytics.** None installed, which matches the privacy page. Your call below.
20. **Call to action.** "Request a table" is the primary button in the hero, "Reserve"
    sits in the header, and both lead to the form. One primary action per screen.

## Needs Cade

1. **Analytics.** Leave it out, or add GoatCounter (cookie-free, as on
   CoolBeansCoffee). If you add it, the privacy page's "What the site collects" section
   needs updating, and so does the check that allows no requests to other hosts.
2. **Search engines.** The pages can be indexed today. Every page says the restaurant
   is fictional, but it does name a real town. To keep it out of search results, add
   `<meta name="robots" content="noindex">` to the three pages and drop the sitemap.
3. **A real form, only if this ever stops being a demo.** It would need a form service
   (Formspree, Netlify Forms or similar), that service's spam filter, and a privacy
   page that names it.

## After the push

These can only run on the live URL:

1. Open https://cader69.github.io/Programmer-2026/SorghumAndAsh/ and run Lighthouse
   on mobile.
2. Paste the URL into a link-preview checker to see the social card as other sites
   will.
3. Submit `SorghumAndAsh/sitemap.xml` in Google Search Console, if you want it
   indexed.
