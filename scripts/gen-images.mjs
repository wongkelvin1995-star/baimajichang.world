// 由原创 SVG 生成站点图片：favicon.svg、favicon-32.png、apple-touch-icon.png、logo-512.png、og-default.png。
// 只在品牌视觉变化时手动运行：node scripts/gen-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from './lib/browser.mjs';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'public');
const strip = (f) => fs.readFileSync(path.join(ROOT, 'src', 'components', f), 'utf8').replace(/^---[\s\S]*?---\s*/, '');

const mark = (size) =>
  strip('HorseMark.astro')
    .replace('{size}', String(size)).replace('{size}', String(size))
    .replace(/class=\{cls\}\s*/, '')
    .replace(/role=\{[^}]+\}\s*aria-hidden=\{[^}]+\}\s*aria-label=\{title\}/, 'xmlns="http://www.w3.org/2000/svg"');
// 分享图右侧使用首页主题插画（先运行 scripts/gen-hero.mjs 生成）
const heroFile = path.join(PUB, 'images', 'hero', 'white-horse-hero-1040.webp');
const heroImg = `<img src="data:image/webp;base64,${fs.readFileSync(heroFile).toString('base64')}" alt="" style="width:100%;height:auto;display:block;border-radius:6.2%/8.3%;box-shadow:0 10px 30px rgba(74,109,156,.16)">`;

fs.writeFileSync(path.join(PUB, 'favicon.svg'), mark(64).trim() + '\n');

const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;font-family:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;
background:linear-gradient(180deg,#E3EDF8 0%,#F5F8FC 60%,#FFFFFF 100%);color:#24354B;display:flex;align-items:center;padding:0 64px;gap:40px}
.l{flex:1}.brand{display:flex;align-items:center;gap:16px;margin-bottom:28px}.brand b{font-size:40px;letter-spacing:4px}
.brand span{display:block;font-size:18px;color:#56667b;letter-spacing:2px}h1{font-size:52px;line-height:1.3;margin:0 0 18px}
p{font-size:26px;color:#334155;margin:0}.r{width:470px}.r svg{width:100%;height:auto;display:block}
</style></head><body><div class="l"><div class="brand">${mark(84)}<div><b>白马机场</b><span>White Horse Airport Guide</span></div></div>
<h1>2026 新手机场推荐<br>与科学上网入门指南</h1><p>从零基础认识机场服务，让第一次选择变得更简单。</p></div><div class="r">${heroImg}</div></body></html>`;

const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: true });
try {
  const pg = await browser.newPage();
  const shot = async (html, w, h, file) => {
    await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await pg.setContent(html, { waitUntil: 'load' });
    await pg.screenshot({ path: path.join(PUB, file), clip: { x: 0, y: 0, width: w, height: h }, omitBackground: false });
    console.log('生成', file);
  };
  const iconPage = (s) => `<!doctype html><html><body style="margin:0;background:transparent">${mark(s)}</body></html>`;
  await shot(iconPage(32), 32, 32, 'favicon-32.png');
  await shot(iconPage(180), 180, 180, 'apple-touch-icon.png');
  await shot(iconPage(512), 512, 512, 'logo-512.png');
  await shot(ogHtml, 1200, 630, 'og-default.png');
  if (process.argv.includes('--preview')) {
    const out = process.argv[process.argv.indexOf('--preview') + 1];
    await pg.setViewport({ width: 1100, height: 420 });
    await pg.setContent(`<!doctype html><body style="margin:0;display:flex;gap:24px;padding:20px;background:#fff">${mark(256)}<div style="width:760px">${heroImg}</div></body>`);
    await pg.screenshot({ path: out });
    console.log('预览', out);
  }
} finally {
  await browser.close();
}
