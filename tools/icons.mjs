// Minimalist Canadian spruce & rising-bar emblem for Canada CCB (180, 192, 512 PNGs).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = x < rx + rad ? rx + rad : x > rx + rw - rad ? rx + rw - rad : x;
  const cy = y < ry + rad ? ry + rad : y > ry + rh - rad ? ry + rh - rad : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= rad ** 2;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x2c5241;   // Spruce green
  const fg = 0xf5f3ec;   // Warm paper
  const soft = 0xc9d8cf; // Muted sage accent

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // Subtle outer paper frame ring inside the spruce tile
      const frameOuter = inRoundedRect(nx, ny, 0.14, 0.14, 0.72, 0.72, 0.12);
      const frameInner = inRoundedRect(nx, ny, 0.185, 0.185, 0.63, 0.63, 0.085);
      const isRing = frameOuter && !frameInner;

      // Base CCB bar (left) + RRSP boosted bar (right, taller)
      const leftBar = inRoundedRect(nx, ny, 0.28, 0.44, 0.17, 0.29, 0.035);
      const rightBar = inRoundedRect(nx, ny, 0.53, 0.29, 0.17, 0.44, 0.035);

      // Small maple-diamond crest above the left bar
      const dx = Math.abs(nx - 0.365);
      const dy = Math.abs(ny - 0.325);
      const crest = dx + dy <= 0.068;

      let color = bg;
      if (isRing) color = soft;
      if (leftBar || rightBar) color = fg;
      if (crest) color = soft;

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(`icons/app-${n}.png`, png);
}
