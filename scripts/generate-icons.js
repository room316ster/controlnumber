/**
 * Pure Node.js PNG App Icon Generator (zero external dependencies)
 * Generates valid 192x192 and 512x512 PNG icons in icons/
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function drawIconPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const navyTop = [15, 23, 42];
  const navyBot = [30, 58, 138];
  const gold = [245, 158, 11];
  const white = [255, 255, 255];
  const slate = [100, 116, 139];

  const inRoundedRect = (x, y, rx, ry, rw, rh, r) => {
    if (x < rx || x >= rx + rw || y < ry || y >= ry + rh) return false;
    const cx = x < rx + r ? rx + r : (x >= rx + rw - r ? rx + rw - r - 1 : x);
    const cy = y < ry + r ? ry + r : (y >= ry + rh - r ? ry + rh - r - 1 : y);
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  };

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter none
    const t = y / (size - 1);
    const bgR = Math.round(navyTop[0] * (1 - t) + navyBot[0] * t);
    const bgG = Math.round(navyTop[1] * (1 - t) + navyBot[1] * t);
    const bgB = Math.round(navyTop[2] * (1 - t) + navyBot[2] * t);

    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const nx = x / size;
      const ny = y / size;

      let r = bgR;
      let g = bgG;
      let b = bgB;
      let a = 255;

      // Outer rounded border highlight
      const inOuter = inRoundedRect(x, y, size * 0.06, size * 0.06, size * 0.88, size * 0.88, size * 0.16);
      const inInner = inRoundedRect(x, y, size * 0.08, size * 0.08, size * 0.84, size * 0.84, size * 0.14);
      if (inOuter && !inInner) {
        r = gold[0];
        g = gold[1];
        b = gold[2];
      }

      // White official document sheet
      if (inRoundedRect(x, y, size * 0.27, size * 0.20, size * 0.46, size * 0.60, size * 0.045)) {
        r = white[0];
        g = white[1];
        b = white[2];

        // Header navy bar on sheet
        if (nx >= 0.34 && nx <= 0.66 && ny >= 0.30 && ny <= 0.35) {
          r = navyBot[0];
          g = navyBot[1];
          b = navyBot[2];
        }
        // Text lines
        if (
          (nx >= 0.34 && nx <= 0.66 && ny >= 0.40 && ny <= 0.43) ||
          (nx >= 0.34 && nx <= 0.60 && ny >= 0.48 && ny <= 0.51) ||
          (nx >= 0.34 && nx <= 0.62 && ny >= 0.56 && ny <= 0.59)
        ) {
          r = slate[0];
          g = slate[1];
          b = slate[2];
        }
      }

      // Gold seal badge bottom-right
      const dx = nx - 0.68;
      const dy = ny - 0.68;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= 0.12) {
        r = gold[0];
        g = gold[1];
        b = gold[2];
        // Simple check mark inside badge
        const checkArm1 = Math.abs((nx - 0.65) - (ny - 0.70)) < 0.016 && nx >= 0.62 && nx <= 0.67;
        const checkArm2 = Math.abs((nx - 0.67) + (ny - 0.72)) < 0.016 && nx >= 0.66 && nx <= 0.74;
        if (checkArm1 || checkArm2) {
          r = navyTop[0];
          g = navyTop[1];
          b = navyTop[2];
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

const outDir = path.join(__dirname, '..', 'icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

[192, 512].forEach((sz) => {
  const pngBuf = drawIconPng(sz);
  const outPath = path.join(outDir, `icon-${sz}.png`);
  fs.writeFileSync(outPath, pngBuf);
  console.log('Generated', outPath, pngBuf.length, 'bytes');
});
