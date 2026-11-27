const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const fontSize = 12;
ctx.font = `bold ${fontSize}px monospace`;
ctx.fillStyle = "#120a05";
ctx.fillRect(0, 0, canvas.width, canvas.height);

const colors = ["#e8a33d", "#f2c14e", "#d9622b", "#c0392b"];

const stencil = document.createElement("canvas");
stencil.width = canvas.width;
stencil.height = canvas.height;
const stencilCtx = stencil.getContext("2d");

const middle = canvas.width / 2;
const textSize = Math.min(canvas.width / 10, canvas.height / 6);

stencilCtx.textAlign = "center";
stencilCtx.textBaseline = "middle";
stencilCtx.font = `${canvas.height * 0.42}px sans-serif`;
stencilCtx.fillText("🦃", middle, canvas.height * 0.29);
stencilCtx.fillStyle = "#fff3d6";
stencilCtx.font = `bold ${textSize}px sans-serif`;
stencilCtx.fillText("HAPPY", middle, canvas.height * 0.64);
stencilCtx.fillText("THANKSGIVING", middle, canvas.height * 0.84);

const pixels = stencilCtx.getImageData(0, 0, canvas.width, canvas.height).data;

function pictureColor(x, y) {
  const spot = (y * canvas.width + x) * 4;
  if (pixels[spot + 3] > 128) {
    return `rgb(${pixels[spot]}, ${pixels[spot + 1]}, ${pixels[spot + 2]})`;
  }
  return null;
}

const wipe = document.createElement("canvas");
wipe.width = canvas.width;
wipe.height = canvas.height;
const wipeCtx = wipe.getContext("2d");
wipeCtx.fillStyle = "rgba(18, 10, 5, 0.1)";
wipeCtx.fillRect(0, 0, canvas.width, canvas.height);

for (let x = 0; x < canvas.width; x += fontSize) {
  for (let y = fontSize; y < canvas.height; y += fontSize) {
    if (pictureColor(x, y)) {
      wipeCtx.clearRect(x, y - fontSize, fontSize, fontSize);
    }
  }
}

const columns = Math.floor(canvas.width / fontSize);
const drops = [];

for (let i = 0; i < columns; i++) {
  drops[i] = 1;
}

function draw() {
  ctx.drawImage(wipe, 0, 0);

  for (let i = 0; i < drops.length; i++) {
    const digit = Math.random() < 0.5 ? "0" : "1";
    const x = i * fontSize;
    const y = drops[i] * fontSize;
    const color = pictureColor(x, y);

    if (color) {
      ctx.fillStyle = "#120a05";
      ctx.fillRect(x, y - fontSize, fontSize, fontSize);
      ctx.fillStyle = color;
    } else {
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    }
    ctx.fillText(digit, x, y);

    drops[i]++;

    if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }
  }
}

setInterval(draw, 50);