// 首页主题插画：从站长提供的原图裁出内层圆角卡片区域，生成多尺寸 webp（用本机 Chrome 的 canvas 编码）。
// 更换插画时：替换 source-materials/hero/white-horse-hero-original.webp，按需调整 CROP，运行 node scripts/gen-hero.mjs
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from './lib/browser.mjs';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'source-materials', 'hero', 'white-horse-hero-original.webp');
const OUT = path.join(ROOT, 'public', 'images', 'hero');
// 原图 1448×1086；内层圆角卡片实测位置 x 49–1400、y 36–1040，圆角半径约 80px
const CROP = { x: 49, y: 36, w: 1351, h: 1004 };
const WIDTHS = [560, 1040, 1351];
const QUALITY = 0.84;

fs.mkdirSync(OUT, { recursive: true });
const b64 = fs.readFileSync(SRC).toString('base64');
const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: true });
try {
  const page = await browser.newPage();
  const files = await page.evaluate(async (src, crop, widths, q) => {
    const im = new Image();
    im.src = src;
    await im.decode();
    const out = {};
    for (const w of widths) {
      const h = Math.round((crop.h / crop.w) * w);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, crop.x, crop.y, crop.w, crop.h, 0, 0, w, h);
      out[w] = { h, data: c.toDataURL('image/webp', q).split(',')[1] };
    }
    return out;
  }, `data:image/webp;base64,${b64}`, CROP, WIDTHS, QUALITY);
  for (const [w, { h, data }] of Object.entries(files)) {
    const f = path.join(OUT, `white-horse-hero-${w}.webp`);
    fs.writeFileSync(f, Buffer.from(data, 'base64'));
    console.log(`生成 ${path.relative(ROOT, f)}  ${w}×${h}  ${(fs.statSync(f).size / 1024).toFixed(1)} KB`);
  }
} finally {
  await browser.close();
}
