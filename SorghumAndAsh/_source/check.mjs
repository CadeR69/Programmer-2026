/**
 * Every check for the Sorghum & Ash site, run in a real browser. Nothing in
 * _source/ is published: GitHub Pages leaves folders starting with "_" out.
 *
 *   node SorghumAndAsh/_source/check.mjs            run all checks
 *   node SorghumAndAsh/_source/check.mjs --render   redraw og-image.jpg and apple-touch-icon.png, then check
 *
 * The tools (html-validate, stylelint, axe-core, playwright-core) come from
 * salon_elite/node_modules; set NODE_MODULES to point somewhere else. Google
 * Chrome must be installed. Screenshots go to OUT, or a folder in /tmp.
 */
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const REPO = fileURLToPath(new URL("../..", import.meta.url));
const MODULES = process.env.NODE_MODULES ?? join(REPO, "salon_elite/node_modules");
const OUT = process.env.OUT ?? join(tmpdir(), "sorghum-and-ash-check");
const PAGES = ["index.html", "privacy.html", "terms.html"];
const LIVE = "https://cader69.github.io/Programmer-2026/SorghumAndAsh/";
const { chromium } = await import(pathToFileURL(join(MODULES, "playwright-core/index.mjs")).href);
await mkdir(OUT, { recursive: true });

const failures = [];
function check(ok, message) {
  console.log(`  ${ok ? "ok  " : "FAIL"} ${message}`);
  if (!ok) failures.push(message);
}

/* ---------- A local server shaped like GitHub Pages: the repo lives at /Programmer-2026/ ---------- */

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};
const PREFIX = "/Programmer-2026/";
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  let file = normalize(join(REPO, path.slice(PREFIX.length)));
  if (!path.startsWith(PREFIX) || !file.startsWith(REPO)) return res.writeHead(404).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;
const BASE = `${ORIGIN}${PREFIX}SorghumAndAsh/`;

const browser = await chromium.launch({ channel: "chrome" });
const axeSource = await readFile(join(MODULES, "axe-core/axe.min.js"), "utf8");

async function open(path, { clock, ...contextOptions } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...contextOptions });
  const page = await context.newPage();
  const errors = [];
  const foreign = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => request.url().startsWith(ORIGIN) || foreign.push(request.url()));
  if (clock) await page.clock.setFixedTime(clock);
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return { context, page, errors, foreign };
}

async function axe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const result = await window.axe.run(document, { resultTypes: ["violations", "incomplete"] });
    const list = (items) => items.map((item) => `${item.id} x${item.nodes.length} (${item.nodes[0]?.target})`);
    return { violations: list(result.violations), incomplete: list(result.incomplete) };
  });
}

async function axeCheck(page, label) {
  const { violations, incomplete } = await axe(page);
  check(!violations.length, `${label}: axe finds 0 violations ${violations.join("; ")}`);
  if (incomplete.length) console.log(`       axe could not decide: ${incomplete.join("; ")}`);
}

const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
// Names the elements that reach past the right edge, to say what causes a sideways scroll.
const pastEdge = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5)
      .slice(0, 6)
      .map((el) => [el.tagName.toLowerCase(), ...el.classList].join(".")),
  );

/* ---------- Images: the social card and the home-screen icon ---------- */

async function render() {
  console.log("\nRender");
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${BASE}_source/og-card.html`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  for (const quality of [82, 74, 66]) {
    const jpg = await page.screenshot({ type: "jpeg", quality });
    if (jpg.length <= 100 * 1024 || quality === 66) {
      await writeFile(join(SITE, "og-image.jpg"), jpg);
      console.log(`  og-image.jpg: ${Math.round(jpg.length / 1024)} KB at JPEG quality ${quality}`);
      break;
    }
  }
  // iOS rounds the corners itself, so the icon is a full square in the tile color.
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(
    `<style>html,body{margin:0;background:#161513}</style><img src="${BASE}favicon.svg" width="180" height="180" alt="">`,
  );
  await page.waitForFunction(() => document.images[0].complete);
  await writeFile(join(SITE, "apple-touch-icon.png"), await page.screenshot({ type: "png" }));
  console.log("  apple-touch-icon.png: 180 x 180");
  await context.close();
}

/* ---------- Checks on the files themselves ---------- */

function run(tool, args) {
  try {
    execFileSync(process.execPath, [join(MODULES, tool), ...args], { cwd: SITE, encoding: "utf8", stdio: "pipe" });
    return "";
  } catch (error) {
    return `${error.stdout}${error.stderr}`.trim() || error.message;
  }
}

async function fileChecks() {
  console.log("\nFiles");
  const html = run("html-validate/bin/html-validate.mjs", ["--config", "_source/htmlvalidate.json", ...PAGES]);
  check(!html, `html-validate: 0 errors in ${PAGES.join(", ")}${html ? `\n${html}` : ""}`);
  const css = run("stylelint/bin/stylelint.mjs", [
    "--config",
    "_source/stylelint.config.mjs",
    "--config-basedir",
    MODULES,
    "style.css",
  ]);
  check(!css, `stylelint: 0 problems in style.css${css ? `\n${css}` : ""}`);

  const sitemap = await readFile(join(SITE, "sitemap.xml"), "utf8");
  for (const name of PAGES) {
    const text = await readFile(join(SITE, name), "utf8");
    const rooted = text.match(/\s(?:href|src)="\/(?!\/)[^"]*"/g) ?? [];
    check(!rooted.length, `${name}: no root-absolute links, which would break under /Programmer-2026/ ${rooted.join(" ")}`);
    const canonical = text.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const url = name === "index.html" ? LIVE : LIVE + name;
    check(canonical === url && sitemap.includes(`<loc>${url}</loc>`), `${name}: canonical URL matches the sitemap`);
    const description = (text.match(/name="description"\s+content="([^"]*)"/)?.[1] ?? "").replace(/&amp;/g, "&").replace(/\s+/g, " ");
    const sized = description.length >= 50 && description.length <= 160;
    check(/<title>[^<]{10,70}<\/title>/.test(text) && sized, `${name}: title, and a description of ${description.length} characters (50 to 160)`);
  }
  const index = await readFile(join(SITE, "index.html"), "utf8");
  const og = [...index.matchAll(/property="og:(?:url|image)" content="([^"]+)"/g)].map((m) => m[1]);
  check(og.length === 2 && og.every((u) => u.startsWith(LIVE)), "index.html: og:url and og:image are absolute https URLs");
  for (const asset of ["favicon.svg", "apple-touch-icon.png", "og-image.jpg"]) {
    const size = (await stat(join(SITE, asset)).catch(() => ({ size: 0 }))).size;
    check(size > 0 && (asset !== "og-image.jpg" || size <= 100 * 1024), `${asset}: ${Math.round(size / 1024)} KB`);
  }
}

/* ---------- Contrast, computed from the palette in style.css ---------- */

async function contrast() {
  console.log("\nContrast");
  const css = await readFile(join(SITE, "style.css"), "utf8");
  const vars = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6}|rgb\([^)]*\));/gi)].map((m) => [m[1], m[2]]));
  const rgb = (value, under) => {
    if (value.startsWith("#")) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
    const [r, g, b, a] = value.match(/[\d.]+/g).map(Number);
    const base = rgb(under);
    return [r, g, b].map((c, i) => c * (a / 100) + base[i] * (1 - a / 100));
  };
  const luminance = (channels) => {
    const [r, g, b] = channels.map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (fg, bg) => {
    const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  };
  // [foreground, background, minimum, where it is used]
  const pairs = [
    ["text", "bg", 4.5, "body text"],
    ["text-2", "bg", 4.5, "secondary text"],
    ["muted", "bg", 4.5, "dates and captions"],
    ["text-2", "deep", 4.5, "demo note"],
    ["text-2", "card", 4.5, "form card text"],
    ["muted", "card", 4.5, "form hints"],
    ["text", "raised", 4.5, "inputs and seating choices"],
    ["error", "card", 4.5, "form errors"],
    ["bg", "text", 4.5, "primary button label"],
    ["ember", "bg", 3, "focus ring and the ampersand"],
    ["ink", "paper", 4.5, "menu card text"],
    ["ink-2", "paper", 4.5, "menu card descriptions"],
    ["ink-ember", "paper", 4.5, "fire notes and course numbers"],
  ];
  for (const [fg, bg, min, use] of pairs) {
    const value = ratio(rgb(vars[fg]), rgb(vars[bg]));
    check(value >= min, `${fg} on ${bg}: ${value.toFixed(2)}:1, needs ${min} (${use})`);
  }
  const border = ratio(rgb(vars["line-strong"], vars.raised), rgb(vars.card));
  check(border >= 3, `input border on the form card: ${border.toFixed(2)}:1, needs 3 (control edges)`);
}

/* ---------- Every page at three widths ---------- */

async function pageChecks() {
  for (const width of [320, 375, 1440]) {
    console.log(`\nPages at ${width} px`);
    for (const name of PAGES) {
      const { context, page, errors, foreign } = await open(name === "index.html" ? "" : name, {
        viewport: { width, height: width < 800 ? 812 : 900 },
      });
      const label = `${name} @${width}`;
      const overflow = await sideways(page);
      const culprits = overflow > 0 ? ` from ${(await pastEdge(page)).join(", ")}` : "";
      check(overflow <= 0, `${label}: no sideways scroll (${overflow}px)${culprits}`);
      await axeCheck(page, label);
      check(!errors.length, `${label}: no console errors ${errors.join("; ")}`);
      check(!foreign.length, `${label}: no requests to other hosts ${foreign.join(" ")}`);
      const shot = join(OUT, `${name.replace(".html", "")}-${width}`);
      await page.screenshot({ path: `${shot}.png`, fullPage: true });
      if (name === "index.html") await page.screenshot({ path: `${shot}-top.png` });
      await context.close();
    }
  }
}

async function zoomAndMotion() {
  console.log("\nText size and motion");
  // The px breakpoints stay put when text grows, so the widths between them get checked too
  for (const name of PAGES) {
    const wide = [];
    for (const width of [320, 640, 768, 960, 1280]) {
      const { context, page } = await open(name, { viewport: { width, height: 800 } });
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const overflow = await sideways(page);
      if (overflow > 0) wide.push(`${width} px: ${overflow}px from ${(await pastEdge(page)).join(", ")}`);
      if (name === "index.html") await page.screenshot({ path: join(OUT, `index-200-percent-${width}.png`) });
      await context.close();
    }
    check(!wide.length, `${name} at 200% text, 320 to 1280 px wide: no sideways scroll ${wide.join("; ")}`);
  }
  for (const reducedMotion of ["reduce", "no-preference"]) {
    const { context, page } = await open("", { reducedMotion });
    const behavior = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    await page.waitForTimeout(400);
    const before = await page.evaluate(() => document.getElementById("hearth").toDataURL());
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => document.getElementById("hearth").toDataURL());
    if (reducedMotion === "reduce") {
      check(behavior === "auto", `reduced motion: scroll-behavior is ${behavior}`);
      check(before === after, "reduced motion: the hearth holds still");
    } else {
      check(behavior === "smooth", `no motion preference: scroll-behavior is ${behavior}`);
      check(before !== after, "no motion preference: the hearth flickers");
    }
    await context.close();
  }
}

/* ---------- The form, in three time zones with the clock fixed ---------- */

// Saturday 28 November, 8 pm in Kentucky. It is already Sunday in Auckland and in UTC.
const CLOCK = new Date("2026-11-29T02:00:00Z");
const DATES = [
  ["2026-11-27", "has passed", "yesterday in Kentucky"],
  ["2026-11-28", "start tomorrow", "today in Kentucky"],
  ["2026-11-29", "Wednesday to Saturday", "a Sunday"],
  ["2026-12-01", "Wednesday to Saturday", "a Tuesday"],
  ["2026-12-02", "", "a Wednesday"],
  ["2027-01-28", "60 days ahead", "day 61"],
  ["2027-01-27", "", "day 60"], // last, so the screenshot after it shows a sent request
];
// A request's confirmation appears 100 ms after the click (see script.js), so wait up to 2 s for it
const confirmation = (page, text = "nothing was sent") =>
  page
    .waitForFunction((t) => document.getElementById("form-status").textContent.includes(t), text, { timeout: 2000 })
    .catch(() => {});

async function formChecks() {
  for (const timezoneId of ["America/Chicago", "Pacific/Auckland", "UTC"]) {
    console.log(`\nForm in ${timezoneId}`);
    const { context, page, errors } = await open("", { timezoneId, clock: CLOCK });
    const url = page.url();
    const range = await page.$eval("#date", (input) => `${input.min} to ${input.max}`);
    check(range === "2026-11-29 to 2027-01-27", `date range ${range}`);

    await page.click("#reserve-form [type=submit]");
    const empty = await page.evaluate(() => ({
      errors: ["name", "email", "date", "seating"].filter((f) => document.getElementById(`${f}-error`).textContent),
      invalid: ["name", "email", "date"].filter((f) => document.getElementById(f).getAttribute("aria-invalid") === "true"),
      focus: document.activeElement.id,
    }));
    check(
      empty.errors.length === 4 && empty.invalid.length === 3 && empty.focus === "name",
      `empty submit: errors on ${empty.errors.join(", ")}; aria-invalid on ${empty.invalid.join(", ")}; focus on ${empty.focus}`,
    );
    if (timezoneId === "America/Chicago") {
      await page.waitForTimeout(250); // let the 160 ms border transition finish
      const border = await page.$eval("#email", (input) => getComputedStyle(input).borderTopColor);
      check(border === "rgb(239, 111, 108)", `an invalid field turns its border the error color (${border})`);
      await axeCheck(page, "form with errors");
      await page.locator("#reserve").screenshot({ path: join(OUT, "form-errors.png") });

      // The two messages an empty form never reaches
      await page.fill("#name", "   ");
      await page.fill("#email", "ana@");
      await page.click("#reserve-form [type=submit]");
      const [nameError, emailError] = await page.evaluate(() =>
        ["name-error", "email-error"].map((id) => document.getElementById(id).textContent),
      );
      check(
        nameError === "Enter your name" && emailError.includes("like name@example.com"),
        `a name of spaces and a half-typed email: "${nameError}", "${emailError}"`,
      );
    }

    await page.fill("#name", "Ana Ruiz");
    await page.fill("#email", "ana@example.com");
    await page.check('input[name="seating"][value="8:30 pm"]');
    for (const [value, expected, what] of DATES) {
      await page.fill("#date", value);
      await page.click("#reserve-form [type=submit]");
      if (!expected) await confirmation(page);
      const [error, status] = await page.evaluate(() => [
        document.getElementById("date-error").textContent,
        document.getElementById("form-status").textContent,
      ]);
      const ok = expected ? error.includes(expected) && !status : !error && status.includes("nothing was sent");
      check(ok, `${value} (${what}) ${expected ? `rejected: "${error}"` : "accepted"}`);
    }
    check(page.url() === url, "the URL never changes, so no detail ends up in it");
    const leftover = await page.evaluate(() => [
      ...["name", "email", "date", "seating"].filter((f) => document.getElementById(`${f}-error`).textContent),
      ...[...document.querySelectorAll('[aria-invalid="true"], .is-invalid')].map((el) => el.id || el.className),
    ]);
    check(!leftover.length, `after a request, no error message or invalid mark is left ${leftover.join(" ")}`);
    if (timezoneId === "America/Chicago") {
      await axeCheck(page, "form after a request");
      await page.locator("#reserve").screenshot({ path: join(OUT, "form-sent.png") });
      await page.selectOption("#guests", "1");
      await page.click("#reserve-form [type=submit]");
      await confirmation(page, "for 1 guest on");
      const one = await page.$eval("#form-status", (el) => el.textContent);
      check(one.includes("for 1 guest on"), `one guest reads "${one.split(". ")[1]}"`);
    }
    check(!errors.length, `no console errors ${errors.join("; ")}`);
    await context.close();
  }

  // In summer Kentucky is UTC-5, so 10 July has begun there by 05:30 UTC; a fixed UTC-6 would still say 9 July
  {
    const { context, page } = await open("", { timezoneId: "UTC", clock: new Date("2027-07-10T05:30:00Z") });
    const range = await page.$eval("#date", (input) => `${input.min} to ${input.max}`);
    check(range === "2027-07-11 to 2027-09-08", `summer date range ${range}`);
    await context.close();
  }

  console.log("\nJavaScript off");
  const { context, page } = await open("", { javaScriptEnabled: false });
  const form = await page.locator("#reserve-form").isVisible();
  const note = await page.locator(".noscript-note").isVisible();
  check(!form && note, "the form stays hidden and the phone note shows, so nothing can post to GitHub Pages");
  await context.close();
}

/* ---------- Keyboard: every control in page order, each with a focus ring ---------- */

async function keyboard() {
  console.log("\nKeyboard");
  const { context, page } = await open("");
  // Each expected stop is numbered on the element itself, so two links to the same
  // place stay two stops. The radios of one group are a single stop.
  const stops = await page.evaluate(() => {
    const groups = new Set();
    return [...document.querySelectorAll("a[href], button, input, select, textarea")]
      .filter((el) => el.getClientRects().length && !el.disabled)
      .filter((el) => el.type !== "radio" || (!groups.has(el.name) && groups.add(el.name)))
      .map((el, i) => {
        el.stopNumber = i;
        return el.id || el.getAttribute("href") || (el.name ? `${el.name}=${el.value}` : el.textContent.trim());
      });
  });
  // Chrome stops on the date field four times (month, day, year, then its calendar
  // button), so the same element twice in a row counts once. The spare presses cover them.
  const visited = [];
  const noRing = new Set();
  for (let press = 0; visited.length < stops.length && press < stops.length + 10; press++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { number: el.stopNumber ?? -1, ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 };
    });
    if (stop.number !== visited.at(-1)) visited.push(stop.number);
    if (!stop.ring) noRing.add(stops[stop.number] ?? "an element outside the list");
  }
  const order = visited.length === stops.length && visited.every((number, i) => number === i);
  const got = visited.map((number) => stops[number] ?? "?");
  check(order, `${stops.length} tab stops, in page order${order ? "" : `\n       expected ${stops}\n       got      ${got}`}`);
  check(!noRing.size, `every tab stop shows a focus ring ${[...noRing].join(", ")}`);
  await context.close();
}

/* ---------- Weight of the home page ---------- */

async function weight() {
  console.log("\nWeight");
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const responses = [];
  page.on("response", (response) => responses.push(response));
  await page.goto(BASE, { waitUntil: "networkidle" });
  const sizes = await Promise.all(responses.map((r) => r.body().then((b) => b.length, () => 0)));
  const kb = Math.round(sizes.reduce((sum, size) => sum + size, 0) / 1024);
  responses.forEach((r, i) => console.log(`       ${String(Math.round(sizes[i] / 1024)).padStart(3)} KB  ${r.url().slice(BASE.length) || "index.html"}`));
  check(kb <= 250, `index.html and everything it loads: ${kb} KB in ${responses.length} requests (budget 250 KB)`);
  await page.goto(`${BASE}og-image.jpg`);
  const card = await page.evaluate(() => `${document.images[0].naturalWidth}x${document.images[0].naturalHeight}`);
  check(card === "1200x630", `og-image.jpg is ${card}`);
  await context.close();
}

try {
  if (process.argv.includes("--render")) await render();
  await fileChecks();
  await contrast();
  await pageChecks();
  await zoomAndMotion();
  await formChecks();
  await keyboard();
  await weight();
} finally {
  await browser.close();
  server.close();
}

console.log(`\nScreenshots: ${OUT}`);
console.log(failures.length ? `\n${failures.length} check(s) failed` : "\nAll checks passed");
process.exitCode = failures.length ? 1 : 0;
