/**
 * Records the home page as a phone video for Instagram Reels: 1080 x 1920 at 30 fps,
 * about 34 seconds, with a silent audio track to put music over. The page runs on a
 * frozen clock that moves one frame at a time, and each frame is a screenshot piped
 * into ffmpeg, so every frame is evenly timed however slow the computer is.
 *
 *   node SorghumAndAsh/_source/record.mjs ~/Videos/SorghumAndAsh-instagram.mp4
 *   node SorghumAndAsh/_source/record.mjs --dry-run    every step, but no frames and no video
 *
 * Needs Google Chrome, ffmpeg, and playwright-core from salon_elite/node_modules (set
 * NODE_MODULES to point somewhere else).
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const REPO = fileURLToPath(new URL("../..", import.meta.url));
const MODULES = process.env.NODE_MODULES ?? join(REPO, "salon_elite/node_modules");
const FPS = 30;
const H = 768; // viewport height in CSS px
// Instagram lays its header over the top of a reel and the caption and buttons over the
// bottom, so whatever matters in a shot sits between these margins (CSS px)
const SAFE_TOP = 110;
const SAFE_BOTTOM = 170;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

const out = process.argv[2];
if (!out) {
  console.log("Usage: node SorghumAndAsh/_source/record.mjs <video.mp4>, or --dry-run");
  process.exit(1);
}
const render = out !== "--dry-run";

const server = createServer(async (req, res) => {
  let file = normalize(join(SITE, decodeURIComponent(new URL(req.url, "http://localhost").pathname)));
  if (!file.startsWith(SITE)) return res.writeHead(404).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

const { chromium } = await import(pathToFileURL(join(MODULES, "playwright-core/index.mjs")).href);
const browser = await chromium.launch({ channel: "chrome" });
// 432 x 768 CSS px at 2.5x gives 1080 x 1920 frames: a phone layout at Instagram's size
const context = await browser.newContext({
  viewport: { width: 432, height: H },
  deviceScaleFactor: 2.5,
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
  timezoneId: "America/Chicago",
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
// A fixed date, so the date typed into the form (Friday 4 December 2026) is always bookable
await page.clock.install({ time: new Date("2026-11-28T18:00:00Z") });
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.clock.pauseAt(new Date("2026-11-28T18:00:10Z"));

/* ---------- Where each shot sits, from the page's own layout ---------- */

const g = await page.evaluate(() => {
  const box = (sel) => {
    const b = document.querySelector(sel).getBoundingClientRect();
    return [b.top + scrollY, b.bottom + scrollY];
  };
  const sels = [".hero-visual", "#menu-title", ".menu-card", "#story-title", ".facts", "#reserve-title", "#name"];
  return { page: document.documentElement.scrollHeight, ...Object.fromEntries(sels.map((s) => [s, box(s)])) };
});
const at = {
  fire: (g[".hero-visual"][0] + g[".hero-visual"][1]) / 2 - 360,
  menu: g["#menu-title"][0] - SAFE_TOP,
  menuEnd: g[".menu-card"][1] + SAFE_BOTTOM - H,
  story: g["#story-title"][0] - SAFE_TOP,
  facts: g[".facts"][1] + SAFE_BOTTOM - H,
  reserve: g["#reserve-title"][0] - SAFE_TOP,
  form: g["#name"][0] - SAFE_TOP - 30, // 30 more for the field's label
  end: g.page - H,
};
for (const key in at) at[key] = Math.round(at[key]);
console.log(`scroll positions: ${JSON.stringify(at)}`);

// [what, seconds or field, where to or what to type]
const steps = [
  ["hold", 2.5],
  ["move", 1.2, at.fire],
  ["hold", 2.5],
  ["move", 1.2, at.menu],
  ["hold", 0.8],
  ["glide", 7, at.menuEnd],
  ["hold", 0.8],
  ["move", 1.3, at.story],
  ["hold", 1.5],
  ["glide", 1.5, at.facts],
  ["hold", 1.2],
  ["move", 2.4, at.reserve],
  ["hold", 1.2],
  ["move", 0.8, at.form],
  ["type", "#name", "Ana Ruiz"],
  ["hold", 0.3],
  ["type", "#email", "ana@example.com"],
  ["hold", 0.3],
  ["type", "#date", ["12", "04", "2026"]], // month, day, year: each part typed whole
  ["hold", 0.5],
  ["move", 0.9, at.end],
  ["hold", 0.3],
  ["pick", 'input[name="seating"][value="8:30 pm"]'],
  ["hold", 0.7],
  ["submit"],
  ["hold", 3.3],
];

/* ---------- Frames: move the clock on one frame, screenshot, pipe to ffmpeg ---------- */

const ffmpeg = render
  ? spawn(
      "ffmpeg",
      [
        ["-y", "-loglevel", "error"],
        ["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-"],
        ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000", "-shortest"],
        // The screenshots are BT.601 full-range JPEGs; phones expect BT.709 video range
        ["-vf", "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p"],
        ["-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high"],
        ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"],
        ["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out],
      ].flat(),
      { stdio: ["pipe", "inherit", "inherit"] },
    )
  : null;

let frame = 0;
async function shoot(count = 1) {
  for (; count > 0; count--) {
    await page.clock.runFor(Math.round(((frame + 1) * 1000) / FPS) - Math.round((frame * 1000) / FPS));
    frame++;
    if (!ffmpeg) continue;
    const jpeg = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!ffmpeg.stdin.write(jpeg)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
    if (frame % 150 === 0) console.log(`${frame} frames`);
  }
}

const scrollTo = (top) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
const cubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2); // ease in and out
const sine = (t) => (1 - Math.cos(Math.PI * t)) / 2; // gentler, for the long scrolls

const started = Date.now();
let y = 0;
for (const [kind, a, b] of steps) {
  if (kind === "hold") await shoot(Math.round(a * FPS));
  if (kind === "move" || kind === "glide") {
    const from = y;
    const frames = Math.round(a * FPS);
    const curve = kind === "move" ? cubic : sine;
    for (let i = 1; i <= frames; i++) {
      y = from + (b - from) * curve(i / frames);
      await scrollTo(y);
      await shoot();
    }
  }
  if (kind === "type") {
    await page.evaluate((sel) => document.querySelector(sel).focus({ preventScroll: true }), a);
    for (const chunk of Array.isArray(b) ? b : [...b]) {
      await page.keyboard.type(chunk);
      await shoot(Array.isArray(b) ? 6 : 2);
    }
  }
  if (kind === "pick") {
    await page.evaluate((sel) => {
      document.activeElement.blur();
      document.querySelector(sel).click();
    }, a);
  }
  if (kind === "submit") await page.evaluate(() => document.getElementById("reserve-form").requestSubmit());
}

const result = await page.evaluate(() => ({
  date: document.getElementById("date").value,
  status: document.getElementById("form-status").textContent,
}));
console.log(`form: ${JSON.stringify(result)}`);
console.log(`${frame} frames, ${(frame / FPS).toFixed(1)} s of video, made in ${Math.round((Date.now() - started) / 1000)} s`);
if (ffmpeg) {
  ffmpeg.stdin.end();
  const code = await new Promise((resolve) => ffmpeg.on("close", resolve));
  if (code !== 0) errors.push(`ffmpeg exited with ${code}`);
}
await browser.close();
server.close();
if (errors.length || result.date !== "2026-12-04" || !result.status.includes("nothing was sent")) {
  console.log(`PROBLEM ${errors.join("; ")}`);
  process.exit(1);
}
if (render) console.log(`saved ${out}`);
