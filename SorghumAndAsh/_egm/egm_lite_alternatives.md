# Sorghum & Ash: alternatives considered

> **BLUF:** Build a hand-coded static site with no photos, the two fonts
> already in this repo, and a demo reservation form that sends nothing. It
> costs nothing, needs no licence work, and every file the visitor loads comes
> from the site's own host. The trade-off: a restaurant site with no food
> photos looks less real, so photos are the first upgrade if this ever becomes
> a client site.

---

## Alternatives Considered

### 1. Visuals

| Option | Cost | Licence work | Verdict |
| --- | --- | --- | --- |
| Drawn in SVG and CSS (monogram seal, rules, menu card) | Free | None | **Chosen** |
| CC0 stock photos found through Openverse, as on CoolBeansCoffee | Free | One CREDITS.md row per photo | Upgrade path |
| Generated hero image (unslop can call an image tool) | Paid credits | Check the tool's terms | Skipped: paid |

### 2. Fonts

| Option | Trade-off | Verdict |
| --- | --- | --- |
| Self-hosted Cormorant Garamond and Inter, copied from `salon_elite/fonts` | 85 KB; no request to Google; both SIL Open Font License 1.1 | **Chosen** |
| Google Fonts link | Sends every visitor's IP address to Google; the privacy page must say so | No |
| System fonts only | No elegant serif on Linux or Android | No |

### 3. Reservation form

| Option | Trade-off | Verdict |
| --- | --- | --- |
| Demo form: checks every field, then says plainly that nothing was sent | Can't take real bookings | **Chosen** (GitHub Pages has no backend) |
| Form service (Formspree and similar) | Needs an account and hands guest details to a third party | Cade's decision |
| `mailto:` link | Opens the visitor's mail app; no field checks | No |
