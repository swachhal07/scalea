// The glass on the pricing cards: each card shows the giant word and the light behind it bent
// through a thick edge, with the colour split real glass gives. It is worked out pixel by pixel
// once, when the page opens, resizes or switches service, and left as a still picture, so
// scrolling costs nothing and it looks the same in every browser. Until it is ready (or if the
// browser blocks reading a canvas) the cards are plain dark glass.

import { canvasDpr } from '../lib.js';

// How the word fades downward: [position, opacity]. The page's CSS gradient and the glass both
// read this, so what shows through a card always matches what shows above it.
const WORD_FADE = [[0.3, 1], [0.58, 0.7], [0.8, 0.26], [0.9, 0]];
export const wordGradient = `linear-gradient(180deg, ${WORD_FADE.map(([at, o]) => `rgba(255, 255, 255, ${o}) ${at * 100}%`).join(', ')})`;

const SRC = 0.5; // the scene is drawn at half size: glass softens it anyway
const DIM = 0.62; // how much light gets through the card
const SPLIT = [-0.055, 0, 0.055]; // how differently red, green and blue bend

// Streaks of light behind the lower part of the cards: start, two curve handles, end, brightness,
// width in px. Across, 1 is the stage's width; down, 1 is the cards' bottom edge. They leave the
// middle below the cards clear, where the note sits; stacked cards keep them to the last one.
const STREAKS = [
  [[-0.07, 0.79], [0.08, 0.85], [0.16, 0.97], [0.2, 1.25], 0.6, 2],
  [[0.3, 0.89], [0.4, 1.03], [0.54, 1.05], [0.72, 0.93], 0.7, 2],
  [[0.82, 1.25], [0.85, 1.06], [0.92, 0.93], [1.07, 0.84], 0.6, 2],
];
const STACKED = [
  [[-0.1, 0.62], [0.3, 0.7], [0.6, 0.9], [1.1, 0.93], 0.8, 1.8],
  [[1.1, 0.66], [0.7, 0.74], [0.45, 0.96], [-0.1, 0.9], 0.5, 1.4],
];

function paintStreaks(ctx, w, bottom) {
  const tall = Math.min(bottom, 1000);
  const y = (v) => bottom + (v - 1) * tall;
  ctx.lineCap = 'round';
  for (const [a, b, c, d, light, width] of w < 900 ? STACKED : STREAKS) {
    const fade = ctx.createLinearGradient(a[0] * w, y(a[1]), d[0] * w, y(d[1]));
    fade.addColorStop(0, 'rgba(255,255,255,0)');
    fade.addColorStop(0.45, `rgba(255,255,255,${light})`);
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = fade;
    // Strokes stacked wide to narrow make a soft glow (not every browser can blur a canvas)
    for (const spread of [36, 29, 23, 18, 14, 10, 7, 4.5, 2.5, 1]) {
      ctx.globalAlpha = spread === 1 ? 0.6 : 0.022;
      ctx.lineWidth = width * spread;
      ctx.beginPath();
      ctx.moveTo(a[0] * w, y(a[1]));
      ctx.bezierCurveTo(b[0] * w, y(b[1]), c[0] * w, y(c[1]), d[0] * w, y(d[1]));
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// Draws the word exactly where the page has it, letter by letter from the laid-out text.
function paintWord(ctx, word) {
  const box = word.getBoundingClientRect();
  const style = getComputedStyle(word);
  const text = word.firstChild;
  const range = document.createRange();
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const ascent = ctx.measureText('P').fontBoundingBoxAscent;
  const fade = ctx.createLinearGradient(0, word.offsetTop, 0, word.offsetTop + word.offsetHeight);
  WORD_FADE.forEach(([at, o]) => fade.addColorStop(at, `rgba(255,255,255,${o})`));
  ctx.fillStyle = fade;
  for (let i = 0; i < text.length; i++) {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const r = range.getBoundingClientRect();
    ctx.fillText(text.data[i], word.offsetLeft + r.left - box.left, word.offsetTop + r.top - box.top + ascent);
  }
}

// Softens the scene a touch: each pixel becomes the average of the nine around it. Dark rows
// stay as they are.
function soften(light, lit, w, h) {
  const across = new Float32Array(light.length);
  for (let y = 0; y < h; y++) {
    if (!lit[y]) continue;
    for (let i = y * w + 1, end = (y + 1) * w - 1; i < end; i++) across[i] = light[i - 1] + light[i] + light[i + 1];
  }
  for (let y = 1; y < h - 1; y++) {
    if (!lit[y - 1] && !lit[y] && !lit[y + 1]) continue;
    for (let i = y * w, end = i + w; i < end; i++) light[i] = (across[i - w] + across[i] + across[i + w]) / 9;
  }
}

function readScene(stage, word, bottom, margin) {
  const w = Math.ceil((stage.offsetWidth + margin * 2) * SRC);
  const h = Math.ceil((stage.offsetHeight + margin * 2) * SRC);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(SRC, 0, 0, SRC, margin * SRC, margin * SRC);
  paintWord(ctx, word);
  paintStreaks(ctx, stage.offsetWidth, bottom);
  const { data } = ctx.getImageData(0, 0, w, h);
  // Privacy modes hand back noise instead of the drawing; the corner is always black in ours.
  if (data[0] > 12 || data[1] > 12) return null;
  const light = new Float32Array(w * h);
  // Rows with any light in them, so the glass can skip the dark middle of each card.
  const lit = new Uint8Array(h);
  for (let y = 0; y < h; y++) {
    for (let i = y * w, end = i + w; i < end; i++) {
      light[i] = data[i * 4];
      if (light[i] > 1) lit[y] = 1;
    }
  }
  soften(light, lit, w, h);
  return { light, lit, w, h };
}

// From the stage's top: cards sit in a positioned list, the list in the stage
const topOf = (card) => card.offsetTop + card.offsetParent.offsetTop;

function paintCard(card, canvas, scene, margin, edge) {
  // One dot per CSS pixel on every screen: what shows through the glass is soft already
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(cw, ch);
  const out = image.data;
  const { light, lit, w, h } = scene;
  const bend = edge * 1.25;
  const round = edge * 1.15; // corners of the lens, rounder than the card's so the bend has no crease
  const left = card.offsetLeft + card.offsetParent.offsetLeft + margin;
  const top = topOf(card) + margin;

  const sample = (x, y) => {
    const sx = Math.min(w - 2, Math.max(0, x * SRC - 0.5));
    const sy = Math.min(h - 2, Math.max(0, y * SRC - 0.5));
    const ix = sx | 0;
    const iy = sy | 0;
    const fx = sx - ix;
    const fy = sy - iy;
    const i = iy * w + ix;
    return (light[i] * (1 - fx) + light[i + 1] * fx) * (1 - fy) + (light[i + w] * (1 - fx) + light[i + w + 1] * fx) * fy;
  };

  for (let j = 0; j < ch; j++) {
    const y = j + 0.5;
    const reach = y < edge || y > ch - edge ? bend * 1.15 : 2;
    let any = false;
    for (let r = Math.max(0, ((top + y - reach) * SRC) | 0), end = Math.min(h - 1, (top + y + reach) * SRC); r <= end && !any; r++) any = lit[r] === 1;
    if (!any) continue;

    const py = y - ch / 2;
    const qy = Math.abs(py) - (ch / 2 - round);
    for (let i = 0; i < cw; i++) {
      const x = i + 0.5;
      const px = x - cw / 2;
      const qx = Math.abs(px) - (cw / 2 - round);
      // Distance in from the edge, and which way the edge faces
      let d;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        d = round - len;
        nx = (qx / len) * Math.sign(px);
        ny = (qy / len) * Math.sign(py);
      } else if (qx > qy) {
        d = round - qx;
        nx = Math.sign(px);
      } else {
        d = round - qy;
        ny = Math.sign(py);
      }
      const t = Math.min(1, Math.max(0, d / edge));
      const pull = t < 1 ? (1 - Math.sqrt(1 - (1 - t) * (1 - t))) * bend : 0;
      const gain = DIM + (1 - t) * 0.2;
      let r;
      let g;
      let b;
      if (pull < 0.2) {
        r = g = b = sample(left + x, top + y) * gain;
      } else {
        r = sample(left + x + nx * pull * (1 + SPLIT[0]), top + y + ny * pull * (1 + SPLIT[0])) * gain;
        g = sample(left + x + nx * pull, top + y + ny * pull) * gain;
        b = sample(left + x + nx * pull * (1 + SPLIT[2]), top + y + ny * pull * (1 + SPLIT[2])) * gain;
      }
      const a = Math.max(r, g, b);
      if (a < 0.5) continue;
      const p = (j * cw + i) * 4;
      out[p] = (r / a) * 255;
      out[p + 1] = (g / a) * 255;
      out[p + 2] = (b / a) * 255;
      out[p + 3] = a;
    }
  }
  ctx.putImageData(image, 0, 0);
}

// Paints the light behind the cards, then the glass of every card on show.
export function paintGlass({ stage, word, streaks, cards }) {
  const dpr = canvasDpr();
  const bottom = Math.max(...cards.map((c) => topOf(c) + c.offsetHeight));
  streaks.width = streaks.offsetWidth * dpr;
  streaks.height = streaks.offsetHeight * dpr;
  const ctx = streaks.getContext('2d');
  // The light's canvas reaches past the stage on every side but is drawn from the stage's corner
  ctx.setTransform(dpr, 0, 0, dpr, -streaks.offsetLeft * dpr, -streaks.offsetTop * dpr);
  paintStreaks(ctx, stage.offsetWidth, bottom);

  const size = parseFloat(getComputedStyle(word).fontSize);
  const edge = Math.min(72, Math.max(24, size * 0.2));
  const margin = Math.ceil(edge * 1.5);
  const scene = readScene(stage, word, bottom, margin);
  if (!scene) return false;
  // On a wide screen both services' cards stand in the same three places, so each place is
  // worked out once and copied.
  const painted = new Map();
  for (const card of cards) {
    const canvas = card.querySelector('canvas');
    const place = [card.offsetLeft, topOf(card), card.offsetWidth, card.offsetHeight].join();
    const same = painted.get(place);
    if (same) {
      canvas.width = same.width;
      canvas.height = same.height;
      canvas.getContext('2d').drawImage(same, 0, 0);
    } else {
      paintCard(card, canvas, scene, margin, edge);
      painted.set(place, canvas);
    }
  }
  return true;
}
