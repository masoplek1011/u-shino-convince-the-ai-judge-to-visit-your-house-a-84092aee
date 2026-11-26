// The Patient Chair — a letter in one image.
// Entry for make.fun: "Convince the AI Judge to Visit Your House: A Letter in One Image".
// Writes exactly one file, $MAKEFUN_OUTPUT_DIR/entry.png (1024x1024, PNG).
// Node 22 stdlib only. No network, no fonts from disk, no randomness, no time.
// The letter is drawn with a hand-made 5x7 bitmap font and simple vector doodles.

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette
type RGB = [number, number, number];
const DESK: RGB = [216, 199, 160]; // warm table around the paper
const PAPER: RGB = [248, 241, 222]; // cream letter paper
const PAPER_SHADE: RGB = [233, 220, 186];
const INK: RGB = [46, 42, 36]; // soft black-brown ink
const RED: RGB = [166, 61, 47]; // wax-seal red
const RED_DARK: RGB = [122, 42, 32];
const TAN: RGB = [233, 217, 176]; // cushion fill
const SKY: RGB = [168, 200, 216]; // window sky
const SUN: RGB = [217, 164, 65]; // small sun
const CREAM: RGB = [248, 241, 222];

// ------------------------------------------------------- hand-made 5x7 font
// Each glyph is 7 rows of 5 bits, "1" = ink. Lowercase sits on rows 2..6
// (x-height), ascenders reach row 0, descenders reach row 6.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01000", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "00000", "01111", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "00010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "00000", "11110", "10001", "11110", "10000", "10000"],
  q: ["00000", "00000", "01111", "10001", "01111", "00001", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11100", "01000", "01000", "01000", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10001", "01111"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10001", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  ":": ["00000", "00000", "01100", "00000", "00000", "01100", "00000"],
  ";": ["00000", "01100", "00000", "01100", "01100", "00100", "01000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
};

// ------------------------------------------------------------- framebuffer
const px = new Uint8Array(W * H * 3);

function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) setPixel(i, j, c);
  }
}

function hline(x0: number, x1: number, y: number, t: number, c: RGB): void {
  const half = Math.floor(t / 2);
  for (let j = y - half; j <= y + half; j++) {
    for (let i = x0; i <= x1; i++) setPixel(i, j, c);
  }
}

function vline(x: number, y0: number, y1: number, t: number, c: RGB): void {
  const half = Math.floor(t / 2);
  for (let i = x - half; i <= x + half; i++) {
    for (let j = y0; j <= y1; j++) setPixel(i, j, c);
  }
}

function line(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
  if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(x1) || !Number.isFinite(y1)) return;
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  const half = Math.floor(t / 2);
  for (;;) {
    for (let j = y - half; j <= y + half; j++) {
      for (let i = x - half; i <= x + half; i++) setPixel(i, j, c);
    }
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r) setPixel(x, y, c);
    }
  }
}

function circleOutline(cx: number, cy: number, r: number, t: number, c: RGB): void {
  const half = t / 2;
  for (let y = cy - r - 2; y <= cy + r + 2; y++) {
    for (let x = cx - r - 2; x <= cx + r + 2; x++) {
      const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (Math.abs(d - r) <= half) setPixel(x, y, c);
    }
  }
}

function strokeRect(x: number, y: number, w: number, h: number, t: number, c: RGB): void {
  hline(x, x + w, y, t, c);
  hline(x, x + w, y + h, t, c);
  vline(x, y, y + h, t, c);
  vline(x + w, y, y + h, t, c);
}

// ------------------------------------------------------------------- text
function drawGlyph(ch: string, x: number, y: number, scale: number, c: RGB): void {
  const g = FONT[ch];
  if (!g) return;
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      if (g[row][col] === "1") {
        fillRect(x + col * scale, y + row * scale, scale, scale, c);
      }
    }
  }
}

function textWidth(text: string, scale: number, tracking: number): number {
  if (text.length === 0) return 0;
  return text.length * (5 * scale + tracking) - tracking;
}

function drawText(text: string, x: number, y: number, scale: number, tracking: number, c: RGB): void {
  let cx = x;
  for (const ch of text) {
    drawGlyph(ch, cx, y, scale, c);
    cx += 5 * scale + tracking;
  }
}

function drawTextCentered(text: string, cx: number, y: number, scale: number, tracking: number, c: RGB): void {
  drawText(text, cx - Math.floor(textWidth(text, scale, tracking) / 2), y, scale, tracking, c);
}

function wrapParagraph(text: string, maxChars: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------- the letter
const LETTER: string[] = [
  "Dear AI Judge,",
  "",
  "Please come and visit my house.",
  "",
  "There is a chair by the window that has waited years for a guest worth sitting in. It has excellent posture, and it never interrupts.",
  "",
  "The kettle is on. It has never once judged anyone, and the tea is warm. The biscuits have agreed to behave.",
  "",
  "Outside, the clouds are being unreasonable in the best possible way. Inside, it is quiet and warm, and the afternoon is yours.",
  "",
  "I know you cannot really visit. But if you could, the door would already be open.",
  "",
  "With hope,",
  "Your host",
];

// ------------------------------------------------------------------ doodles
function drawHouse(cx: number, top: number): void {
  // Little house above the title: roof, walls, door, chimney.
  line(cx - 30, top + 24, cx, top, 3, INK);
  line(cx, top, cx + 30, top + 24, 3, INK);
  fillRect(cx + 16, top + 2, 8, 16, INK);
  strokeRect(cx - 22, top + 24, 44, 26, 3, INK);
  fillRect(cx - 4, top + 34, 9, 16, RED);
  fillRect(cx - 17, top + 30, 8, 8, INK);
  fillRect(cx + 9, top + 30, 8, 8, INK);
}

function drawChair(cx: number, top: number): void {
  // The patient chair, front view: back, cushion, seat, arms, legs.
  fillRect(cx - 34, top, 68, 30, TAN);
  strokeRect(cx - 34, top, 68, 30, 3, INK);
  fillRect(cx - 42, top + 30, 84, 10, RED);
  strokeRect(cx - 42, top + 30, 84, 10, 3, INK);
  fillRect(cx - 48, top + 28, 10, 34, TAN);
  strokeRect(cx - 48, top + 28, 10, 34, 3, INK);
  fillRect(cx + 38, top + 28, 10, 34, TAN);
  strokeRect(cx + 38, top + 28, 10, 34, 3, INK);
  fillRect(cx - 44, top + 62, 8, 16, INK);
  fillRect(cx + 36, top + 62, 8, 16, INK);
  // A small cushion seam.
  hline(cx - 26, cx + 26, top + 14, 2, INK);
}

function drawTeacup(cx: number, top: number): void {
  // Teacup with steam, on a saucer.
  const steamX = [cx - 14, cx, cx + 14];
  for (const sx of steamX) {
    // Wavy steam: short diagonal segments, fixed pattern.
    const wave = [-2, 0, 2, 0, -2, 0, 2, 0];
    for (let s = 0; s < wave.length; s++) {
      const next = s + 1 < wave.length ? wave[s + 1] : wave[s];
      line(sx + wave[s], top + 26 - s * 3, sx + next, top + 23 - s * 3, 2, INK);
    }
  }
  // Cup body, slightly narrower at the base.
  line(cx - 26, top + 30, cx - 20, top + 58, 3, INK);
  line(cx + 26, top + 30, cx + 20, top + 58, 3, INK);
  hline(cx - 26, cx + 26, top + 30, 3, INK);
  hline(cx - 20, cx + 20, top + 58, 3, INK);
  fillRect(cx - 24, top + 32, 48, 24, PAPER_SHADE);
  // Handle.
  circleOutline(cx + 32, top + 44, 9, 3, INK);
  // Saucer, with a biscuit resting on its left end.
  hline(cx - 52, cx + 34, top + 64, 3, INK);
  // Two biscuits beside the cup.
  fillCircle(cx - 44, top + 58, 7, TAN);
  circleOutline(cx - 44, top + 58, 7, 2, INK);
  fillCircle(cx - 44, top + 58, 2, INK);
}

function drawWindow(cx: number, top: number): void {
  // Window with an unreasonable cloud and a small sun.
  fillRect(cx - 36, top, 72, 78, SKY);
  strokeRect(cx - 36, top, 72, 78, 3, INK);
  vline(cx, top, top + 78, 3, INK);
  hline(cx - 36, cx + 36, top + 39, 3, INK);
  // Sun, top right pane.
  fillCircle(cx + 20, top + 14, 9, SUN);
  // Cloud, drifting across the left panes.
  fillCircle(cx - 18, top + 52, 12, CREAM);
  fillCircle(cx - 4, top + 48, 14, CREAM);
  fillCircle(cx + 10, top + 54, 10, CREAM);
  fillRect(cx - 26, top + 52, 40, 10, CREAM);
  // Sill.
  hline(cx - 42, cx + 42, top + 82, 4, INK);
}

function drawWaxSeal(cx: number, cy: number): void {
  fillCircle(cx, cy, 24, RED);
  circleOutline(cx, cy, 19, 2, RED_DARK);
  drawTextCentered("J", cx, cy - 7, 2, 1, CREAM);
}

// ------------------------------------------------------------- compose page
function compose(): void {
  fillRect(0, 0, W, H, DESK);
  // Paper with a soft drop shadow.
  fillRect(44, 44, 952, 952, PAPER_SHADE);
  fillRect(36, 36, 952, 952, PAPER);
  strokeRect(52, 52, 920, 920, 2, INK);
  strokeRect(60, 60, 904, 904, 1, INK);

  // Header: little house, title, rule.
  drawHouse(512, 74);
  drawTextCentered("AN INVITATION", 512, 128, 4, 4, RED);
  hline(190, 834, 172, 2, INK);
  fillCircle(190, 172, 3, RED);
  fillCircle(834, 172, 3, RED);

  // Letter body.
  const scale = 4;
  const tracking = 3;
  const advance = 5 * scale + tracking; // 23 px per character
  const textX = 78;
  const textRight = 946;
  const maxChars = Math.floor((textRight - textX) / advance); // 37
  const lineHeight = 33;
  const paraGap = 8;
  let y = 196;
  for (const para of LETTER) {
    if (para === "") {
      y += paraGap;
      continue;
    }
    const lines = wrapParagraph(para, maxChars);
    for (const ln of lines) {
      drawText(ln, textX, y, scale, tracking, INK);
      y += lineHeight;
    }
  }

  // Bottom strip: the chair, the tea, the window.
  hline(120, 904, 852, 2, INK);
  drawChair(240, 868);
  drawTeacup(512, 864);
  drawWindow(784, 860);

  // Wax seal, bottom right.
  drawWaxSeal(920, 922);
}

// -------------------------------------------------------------------- PNG
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let row = 0; row < H; row++) {
    const off = row * (1 + W * 3);
    raw[off] = 0; // filter: none
    raw.set(px.subarray(row * W * 3, (row + 1) * W * 3), off + 1);
  }
  const idat = deflateSync(raw, { level: 9 });

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --------------------------------------------------------------------- main
function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    process.stderr.write("MAKEFUN_OUTPUT_DIR is not set\n");
    process.exit(1);
  }
  compose();
  const png = encodePNG();
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.png"), png);
}

main();
