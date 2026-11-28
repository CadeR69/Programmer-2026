// Sorghum & Ash: the hearth drawing and the reservation form. No libraries.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- The hearth, drawn in letters from the winter menu ---------- */

// Each row of the picture is a line of running text: the winter menu, set in Inter
// at its natural spacing. A letter takes the color of the heat where it falls, and
// letters where there is no fire are left out, so the fire is made of the menu.
const MENU_WORDS =
  "white oak · sorghum · ash · benedictine · trout · sweet potato · black walnut · " +
  "hen of the woods · country ham · catfish · benne · quail · persimmon · bourbon · " +
  "strip loin · onion · pawpaw · ";
// Heat ramp, coolest first: ash, smoulder, ember, flame, white heat.
const HEAT = ["#4d4138", "#7f5b40", "#b9653a", "#e08a4f", "#f2d1a4"];
const FONT = 10; // CSS px, and the height of each row of letters

// Positions are shares of the canvas: u runs -1 to 1 from left to right, v 0 to 1 from the bottom up.
// Flame tongues: [centre, height, half-width at the base]. Uneven on purpose, as a real fire is.
const TONGUES = [
  [-0.04, 0.9, 0.27],
  [0.22, 0.74, 0.24],
  [-0.28, 0.6, 0.22],
  [0.47, 0.5, 0.2],
  [-0.52, 0.4, 0.2],
  [0.68, 0.28, 0.15],
  [-0.7, 0.22, 0.13],
];
// Split logs across the coals: [u1, v1, u2, v2, half-thickness as a share of the width].
const LOGS = [
  [-0.62, 0.035, 0.48, 0.13, 0.03],
  [-0.42, 0.14, 0.66, 0.045, 0.028],
];

// A fixed pseudo-random value in [0, 1) for each pair of whole numbers, so the fire
// looks the same on every visit.
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Smooth noise in [0, 1]: hash values blended between whole-number points, in four octaves.
function fbm(x, y) {
  let sum = 0;
  for (let octave = 0, amp = 0.5; octave < 4; octave++, amp /= 2, x *= 2, y *= 2) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const sx = (x - ix) ** 2 * (3 - 2 * (x - ix));
    const sy = (y - iy) ** 2 * (3 - 2 * (y - iy));
    const low = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * sx;
    const high = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * sx;
    sum += amp * (low + (high - low) * sy);
  }
  return sum / 0.9375;
}

// Distance from a point to a log, measured in shares of the canvas width.
function logDistance(u, v, [u1, v1, u2, v2], aspect) {
  const px = (u - u1) / 2;
  const py = (v - v1) * aspect;
  const dx = (u2 - u1) / 2;
  const dy = (v2 - v1) * aspect;
  const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - t * dx, py - t * dy);
}

// How hot the fire is at (u, v): below 0.12 nothing is drawn, and about 1 is white heat.
function heat(u, v, aspect) {
  if (LOGS.some((log) => logDistance(u, v, log, aspect) < log[4])) return 0; // logs show dark on the coals
  if (v < 0.07 * (1 - (u / 0.78) ** 2)) return 0.5 + 0.7 * fbm(u * 10 + 3.3, v * 25); // glowing coals
  if (v < 0.02 && Math.abs(u) < 0.85) return 0.14 + 0.1 * hash(Math.round(u * 200), 7); // the ash bed
  if (v < 0.04) return 0;
  // The higher a tongue reaches, the more it bends, each its own way.
  const x = u + 1.1 * v ** 1.3 * (fbm(u * 1.2 + 4.2, v * 2.2 + 1.1) - 0.5);
  let top = 0;
  for (const [centre, height, width] of TONGUES) {
    const d = Math.abs(x - centre) / width;
    if (d < 1) top = Math.max(top, height * (1 - d ** 0.7) ** 0.5); // full body, pointed tip
  }
  top *= 0.84 + 0.32 * fbm(x * 7 + 3.1, v * 3 + 0.4); // ragged edges and loose licks
  if (v >= top) return 0;
  return (1 - v / top) ** 0.7 * (0.8 + 0.4 * fbm(x * 9 + 1.3, v * 2.2)) * 1.1; // hottest low in each tongue
}

function drawHearth(canvas) {
  const ctx = canvas.getContext("2d");
  let cells = [];
  let size = "";

  function paint(cell) {
    ctx.clearRect(cell.x - cell.w / 2, cell.y - FONT / 2, cell.w, FONT);
    ctx.fillStyle = HEAT[cell.level];
    ctx.fillText(cell.ch, cell.x, cell.y);
  }

  function layout() {
    const { width, height } = canvas.getBoundingClientRect();
    if (`${width}x${height}` === size || !width || !height) return;
    size = `${width}x${height}`;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.font = `500 ${FONT}px Inter, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const advances = new Map();
    const advance = (ch) => advances.get(ch) ?? advances.set(ch, ctx.measureText(ch).width).get(ch);
    const rows = Math.floor(height / FONT);
    const offset = height - rows * FONT; // rows sit on the bottom edge, where the fire does
    cells = [];
    // The text runs on from row to row, like a page, so each row starts somewhere new.
    for (let y = 0, i = 0; y < rows; y++) {
      const v = 1 - (y + 0.5) / rows;
      for (let x = 0; x < width; i++) {
        const ch = MENU_WORDS[i % MENU_WORDS.length];
        const w = advance(ch);
        const u = ((x + w / 2) / width) * 2 - 1;
        let b = ch === " " ? 0 : heat(u, v, height / width);
        // A few of the menu's own dots float above the fire as sparks.
        if (b < 0.12 && ch === "·" && v > 0.35 && v < 0.95 && Math.abs(u) < 0.45 && hash(i, 3) > 0.9) b = 0.75;
        if (b >= 0.12) {
          const level = Math.min(HEAT.length - 1, Math.floor(((b - 0.12) / 0.88) * HEAT.length));
          cells.push({ ch, x: x + w / 2, y: offset + y * FONT + FONT / 2, w, base: level, level });
        }
        x += w;
      }
    }
    ctx.clearRect(0, 0, width, height);
    cells.forEach(paint);
  }

  // The fire breathes: about 2% of the letters shift one step hotter or cooler, 8 times a second.
  let visible = true;
  let last = 0;
  function flicker(now) {
    requestAnimationFrame(flicker);
    if (!visible || now - last < 125 || !cells.length) return;
    last = now;
    for (let k = Math.ceil(cells.length * 0.02); k > 0; k--) {
      const cell = cells[Math.floor(Math.random() * cells.length)];
      cell.level = Math.max(0, Math.min(HEAT.length - 1, cell.base + Math.floor(Math.random() * 3) - 1));
      paint(cell);
    }
  }

  // Canvas text does not redraw when a web font arrives, so wait for Inter first.
  document.fonts.load(`500 ${FONT}px Inter`).finally(() => {
    new ResizeObserver(layout).observe(canvas);
    if (reduceMotion) return;
    new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas);
    requestAnimationFrame(flicker);
  });
}

const hearth = document.getElementById("hearth");
if (hearth) drawHearth(hearth);

/* ---------- Reservation form: a demo that checks the details and sends nothing ---------- */

const DAY = 86_400_000;
const MAX_DAYS = 60;
const OPEN_DAYS = [3, 4, 5, 6]; // Wednesday to Saturday, as getUTCDay() numbers them

// Kentucky's calendar date right now, as a UTC midnight timestamp. Visitors in
// other time zones get the restaurant's date, not their own. All date math
// below runs on UTC midnights, so daylight saving can never move a day.
function kentuckyToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());
  const part = (type) => Number(parts.find((p) => p.type === type).value);
  return Date.UTC(part("year"), part("month") - 1, part("day"));
}

const isoDate = (time) => new Date(time).toISOString().slice(0, 10);

const longDate = (time) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(time);

// "2026-12-02" -> UTC midnight of that calendar day. new Date("2026-12-02") would
// also give UTC midnight, but getDay() then reads it in local time and can land
// on the day before.
function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : NaN;
}

function dateError(value, today) {
  const time = parseDate(value);
  if (Number.isNaN(time)) return "Choose a date";
  if (time < today) return "That date has passed, so choose tomorrow or later";
  if (time === today) return "Online requests start tomorrow; for tonight, please call";
  const last = today + MAX_DAYS * DAY;
  if (time > last) return `We take requests up to 60 days ahead, so choose ${longDate(last)} or earlier`;
  if (!OPEN_DAYS.includes(new Date(time).getUTCDay())) return "We’re open Wednesday to Saturday, so choose another day";
  return "";
}

const form = document.getElementById("reserve-form");

if (form) {
  const fields = form.elements;
  const status = document.getElementById("form-status");
  const seating = form.querySelector(".seating");
  const today = kentuckyToday();
  fields.date.min = isoDate(today + DAY);
  fields.date.max = isoDate(today + MAX_DAYS * DAY);

  const checks = {
    name: () => (fields.name.value.trim() ? "" : "Enter your name"),
    email: () => {
      if (!fields.email.value.trim()) return "Enter your email address";
      return fields.email.validity.typeMismatch ? "Enter an email address like name@example.com" : "";
    },
    date: () => dateError(fields.date.value, kentuckyToday()),
    seating: () => (fields.seating.value ? "" : "Choose a seating"),
  };

  let announce;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(announce);
    status.textContent = "";
    let firstInvalid = null;

    for (const [name, check] of Object.entries(checks)) {
      const message = check();
      document.getElementById(`${name}-error`).textContent = message;
      const control = name === "seating" ? form.querySelector('[name="seating"]') : fields[name];
      if (name === "seating") seating.classList.toggle("is-invalid", Boolean(message));
      else if (message) control.setAttribute("aria-invalid", "true");
      else control.removeAttribute("aria-invalid");
      if (message && !firstInvalid) firstInvalid = control;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const guests = Number(fields.guests.value);
    const message =
      `Thank you, ${fields.name.value.trim()}. Your request for ${guests} ${guests === 1 ? "guest" : "guests"} ` +
      `on ${longDate(parseDate(fields.date.value))} at ${fields.seating.value} is ready. ` +
      "This is a demo site, so nothing was sent and no table is held.";
    // Set a beat after the clear above, so a screen reader also announces a repeat of the same request
    announce = setTimeout(() => (status.textContent = message), 100);
  });

  // Shown only once the submit handler is in place, so the form can never post to the host.
  form.hidden = false;
}
