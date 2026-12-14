// 全站背景图：由站长提供的白马风景原图生成桌面与移动端两种尺寸的 webp（本机 Chrome canvas 编码）。
// 更换背景时：替换 source-materials/background/white-horse-bg-original.webp，运行 node scripts/gen-bg.mjs
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from './lib/browser.mjs';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'source-materials', 'background', 'white-horse-bg-original.webp');
const OUT = path.join(ROOT, 'public', 'images', 'bg');
const SIZES = [{ w: 1672, q: 0.8 }, { w: 1100, q: 0.78 }];

fs.mkdirSync(OUT, { recursive: true });
const b64 = fs.readFileSync(SRC).toString('base64');
const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: true });
try {
  const page = await browser.newPage();
  const files = await page.evaluate(async (src, sizes) => {
    const im = new Image();
    im.src = src;
    await im.decode();
    const out = [];
    for (const { w, q } of sizes) {
      const h = Math.round((im.height / im.width) * w);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, 0, 0, w, h);
      out.push({ w, h, data: c.toDataURL('image/webp', q).split(',')[1] });
    }
    return out;
  }, `data:image/webp;base64,${b64}`, SIZES);
  for (const { w, h, data } of files) {
    const f = path.join(OUT, `white-horse-bg-${w}.webp`);
    fs.writeFileSync(f, Buffer.from(data, 'base64'));
    console.log(`生成 ${path.relative(ROOT, f)}  ${w}×${h}  ${(fs.statSync(f).size / 1024).toFixed(1)} KB`);
  }
} finally {
  await browser.close();
}
