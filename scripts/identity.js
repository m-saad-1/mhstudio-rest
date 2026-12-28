import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import { monogramBox, monogramPath } from "../src/monogram.js";

const mark =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
  monogramBox +
  '" fill="white"><path d="' +
  monogramPath +
  '"/></svg>';
fs.writeFileSync(
  "public/icon.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="19" fill="#ba400e"/>' +
    mark.replace("<svg ", '<svg x="12" y="16" width="76" height="68" ') +
    "</svg>\n",
);
// Rasterize the brand shapes once. The footer only downloads a transparent WebP.
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 3400, height: 650 } });
let mask;
try {
  const font = fs.readFileSync("public/archivo.woff2").toString("base64");
  await p.setContent(
    `<style>@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${font});font-weight:100 900}body{display:flex;margin:0;align-items:center;color:white;gap:88px;padding:16px}svg{width:418px;flex:none}span{font:650 490px/1.13 Archivo;letter-spacing:-.071em;transform:translateY(12px)}</style>${mark}<span>MhStudio</span>`,
  );
  await p.evaluate(() => document.fonts.ready);
  mask = await p.screenshot({ omitBackground: true });
} finally {
  await b.close();
}
const {
  data,
  info: { width: w, height: h },
} = await sharp(mask)
  .trim()
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
// Distance to the cut edge supplies a rounded bevel with two specular rims.
const dist = new Float32Array(w * h);
for (let i = 0; i < dist.length; i++)
  dist[i] = data[4 * i + 3] > 128 ? 1000 : 0;
for (const step of [1, -1]) {
  for (let i = step === 1 ? 0 : w * h - 1; i >= 0 && i < w * h; i += step) {
    const x = i % w;
    if (!x || x === w - 1 || i < w || i >= w * (h - 1)) {
      dist[i] = 0;
      continue;
    }
    const j = i - step * w;
    dist[i] = Math.min(
      dist[i],
      dist[i - step] + 1,
      dist[j] + 1,
      dist[j + 1] + 1.414,
      dist[j - 1] + 1.414,
    );
  }
}
const soft = await sharp(Buffer.from(dist.map((d) => Math.min(d, 255))), {
  raw: { width: w, height: h, channels: 1 },
})
  .blur(2.6)
  .greyscale()
  .raw()
  .toBuffer();
const light = (x, k) => Math.exp(-((x / k) ** 2));
for (let i = 0; i < w * h; i++) {
  if (!data[4 * i + 3]) continue;
  const x = (i % w) / w,
    y = Math.floor(i / w) / h,
    d = dist[i];
  const nx = ((soft[i + 4] || 0) - (soft[i - 4] || 0)) / 8,
    ny = ((soft[i + 4 * w] || 0) - (soft[i - 4 * w] || 0)) / 8;
  const bevel = light(d, 13);
  const u = x + 0.08 * y + 0.09 * nx * bevel,
    v = y + 0.24 * ny * bevel;
  const streak = 0.5 + 0.5 * Math.sin(u * 37 + Math.sin(v * 4) * 1.6);
  const fire =
    0.23 +
    0.41 * streak +
    0.56 * light(v - 0.86, 0.19) +
    0.25 * Math.sin(8 * v + 12 * u);
  const horizon = v - 0.39 + Math.sin(8 * u + 0.2) * 0.18;
  const pane =
    0.32 * light(v - 0.14 + Math.sin(9 * u) * 0.24, 0.155) +
    0.22 * light(u - 0.27, 0.08) +
    0.26 * light(u - 0.89, 0.05) +
    0.29 * light(horizon, horizon < 0 ? 0.24 : 0.018) +
    0.27 * light(u - 0.69, 0.015);
  const edge = 0.35 + 0.65 * Math.abs(ny * 0.83 + nx * 0.55);
  const shine =
    light(d - 1.4, 1.8) * (0.38 + 1.2 * edge) +
    light(d - 6.5, 3.8) * edge * edge * 0.49 +
    light(d - 15, 1.7) * (0.06 + streak * 0.22);
  const glint =
    pane +
    shine +
    0.24 *
      light(v - 0.24 + Math.sin(9 * u) * 0.22, 0.018) *
      light(u - 0.64, 0.25);
  const tint = fire * (1 - 0.72 * light(d - 11, 4));
  for (let c = 0; c < 3; c++)
    data[4 * i + c] = Math.min(
      255,
      Math.max(
        0,
        [24, 8, 4][c] + [185, 61, 13][c] * tint + [270, 246, 227][c] * glint,
      ),
    );
  data[4 * i + 3] *= Math.min(1, 0.51 + 0.48 * bevel + glint * 0.8 + 0.18 * y);
}
const logo = sharp(data, { raw: { width: w, height: h, channels: 4 } });
await logo.clone().webp({ quality: 90 }).toFile("public/glass-mh.webp");
await logo.resize(980).webp({ quality: 85 }).toFile("public/glass-mh-sm.webp");
