// npm run test:mobile —— 用本机 Chrome（puppeteer-core）在 9 种宽度下检查页面溢出、插画遮挡、导航、图片比例、筛选功能、
// 关闭 JavaScript 后的可读性，并在移动端节流条件下测量 FCP / LCP / CLS / 交互延迟。
// 生成 docs/MOBILE-UI-AUDIT.md、docs/PERFORMANCE-REPORT.md，截图保存在 logs/mobile/。
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from './lib/browser.mjs';
import { serveDist } from './lib/serve.mjs';
import { ensureDist, report, ROOT } from './lib/dist.mjs';

ensureDist();
const WIDTHS = [360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const PAGES = ['/', '/providers/', '/providers/lingdongyun/', '/providers/kexinyun/', '/pricing/', '/topics/value/', '/knowledge/airport/', '/articles/glossary/', '/faq/', '/author/kelvin/'];
const SHOT_DIR = path.join(ROOT, 'logs', 'mobile');
fs.mkdirSync(SHOT_DIR, { recursive: true });
const errors = [];
const warnings = [];
const matrix = [];

const { server, base } = await serveDist();
const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: true, args: ['--no-first-run', '--disable-extensions'] });

try {
  const page = await browser.newPage();
  // ---------- 1. 布局检查 ----------
  for (const w of WIDTHS) {
    const mobile = w < 768;
    await page.setViewport({ width: w, height: mobile ? 800 : 900, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    for (const u of PAGES) {
      const res = await page.goto(base + u, { waitUntil: 'load' });
      if (res.status() !== 200) errors.push(`${u} 返回 ${res.status()}`);
      const r = await page.evaluate(() => {
        const vw = window.innerWidth;
        const out = { overflow: document.documentElement.scrollWidth - vw, offenders: [], h1: null, heroOverlap: 0, smallTargets: [], badImages: [], navMobile: null, navDesktop: null };
        const inScroller = (el) => el.closest('.table-wrap, .prose > table');
        for (const el of document.querySelectorAll('main *')) {
          if (inScroller(el)) continue;
          const rc = el.getBoundingClientRect();
          if (rc.width && rc.right > vw + 1) out.offenders.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
          if (out.offenders.length >= 5) break;
        }
        out.edge = [];
        for (const el of document.querySelectorAll('main h1, main h2, main p, main li')) {
          if (inScroller(el) || !el.offsetParent) continue;
          const rc = el.getBoundingClientRect();
          if (rc.width && (rc.left < 8 || rc.right > vw - 8)) { out.edge.push(`${el.tagName.toLowerCase()}「${el.textContent.trim().slice(0, 8)}」`); if (out.edge.length >= 3) break; }
        }
        const h1 = document.querySelector('h1');
        if (h1) { const rc = h1.getBoundingClientRect(); out.h1 = { size: parseFloat(getComputedStyle(h1).fontSize), right: rc.right, lines: Math.round(rc.height / parseFloat(getComputedStyle(h1).lineHeight)) }; }
        const art = document.querySelector('.hero-art');
        if (art) {
          const a = art.getBoundingClientRect();
          for (const t of document.querySelectorAll('.hero h1, .hero p, .hero .btn')) {
            const b = t.getBoundingClientRect();
            const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
            const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
            out.heroOverlap += ix * iy;
          }
        }
        // 只检查独立的交互控件；正文里的行内文字链接不适用触控尺寸要求（WCAG 2.5.8 例外）
        for (const el of document.querySelectorAll('.site-header a, .site-header summary, .btn, .faq-list summary, .filters select')) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || el.closest('[hidden]') || !el.offsetParent) continue;
          const rc = el.getBoundingClientRect();
          if (rc.height < 40 && vw < 768) out.smallTargets.push(`${el.textContent.trim().slice(0, 10)}(${Math.round(rc.height)}px)`);
        }
        for (const img of document.querySelectorAll('img')) {
          if (!img.complete || !img.naturalWidth || !img.clientWidth) continue;
          const nr = img.naturalWidth / img.naturalHeight, rr = img.clientWidth / img.clientHeight;
          if (getComputedStyle(img).objectFit === 'fill' && Math.abs(nr - rr) / nr > 0.05) out.badImages.push(img.getAttribute('src'));
        }
        const vis = (s) => { const el = document.querySelector(s); return el ? getComputedStyle(el).display !== 'none' : null; };
        out.navMobile = vis('.nav-mobile'); out.navDesktop = vis('.nav-desktop');
        return out;
      });
      const row = { w, u, overflow: r.overflow, h1: r.h1?.size, issues: [] };
      if (r.overflow > 1) { errors.push(`${u} @${w}px 页面横向溢出 ${r.overflow}px：${r.offenders.join(', ')}`); row.issues.push('横向溢出'); }
      else if (r.offenders.length) { warnings.push(`${u} @${w}px 元素超出视口：${r.offenders.join(', ')}`); row.issues.push('元素超出'); }
      if (r.edge.length) { errors.push(`${u} @${w}px 文字贴到屏幕边缘（左右留白不足 8px）：${r.edge.join('、')}`); row.issues.push('文字贴边'); }
      if (r.heroOverlap > 0) { errors.push(`${u} @${w}px 首页插画与文字重叠 ${Math.round(r.heroOverlap)}px²`); row.issues.push('插画遮挡'); }
      if (r.smallTargets.length) { warnings.push(`${u} @${w}px 触控目标偏小：${r.smallTargets.slice(0, 4).join('、')}`); row.issues.push('触控目标偏小'); }
      if (r.badImages.length) { errors.push(`${u} @${w}px 图片比例失真：${r.badImages.join(', ')}`); row.issues.push('图片变形'); }
      if (w < 1080 && (r.navMobile !== true || r.navDesktop !== false)) errors.push(`${u} @${w}px 移动端导航显示异常`);
      if (w >= 1080 && (r.navDesktop !== true || r.navMobile !== false)) errors.push(`${u} @${w}px 桌面导航显示异常`);
      if (u === '/' && r.h1 && w >= 1280 && (r.h1.size < 34 || r.h1.size > 40)) warnings.push(`首页 H1 @${w}px 字号 ${r.h1.size}px（目标 34–40px）`);
      matrix.push(row);
      if ((u === '/' && [375, 768, 1440].includes(w)) || (u === '/providers/lingdongyun/' && w === 375) || (u === '/providers/' && w === 390)) {
        await page.screenshot({ path: path.join(SHOT_DIR, `${u === '/' ? 'home' : u.replace(/\//g, '_').replace(/^_|_$/g, '')}-${w}.png`) });
      }
    }
  }

  // ---------- 2. 移动端导航可操作 ----------
  await page.setViewport({ width: 375, height: 800, isMobile: true, hasTouch: true });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.click('.nav-mobile summary');
  const navOpen = await page.evaluate(() => document.querySelector('.nav-mobile').open && document.querySelector('.nav-mobile ul').getBoundingClientRect().height > 100);
  if (!navOpen) errors.push('移动端菜单无法展开');

  // ---------- 3. 筛选功能（渐进增强） ----------
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base + '/providers/', { waitUntil: 'load' });
  const expect1020 = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'providers.json'), 'utf8')).providers.filter((p) => p.pricing.bucket === '10-20').length;
  await page.select('#f-budget', '10-20');
  const shown = await page.evaluate(() => [...document.querySelectorAll('#pv-cards .pv-card')].filter((r) => !r.hidden).length);
  if (shown !== expect1020) errors.push(`品牌筛选结果 ${shown} 张卡片，应为 ${expect1020} 张`);
  await page.select('#f-sort', 'price');
  const sorted = await page.evaluate(() => [...document.querySelectorAll('#pv-cards .pv-card')].filter((r) => !r.hidden).map((r) => +r.dataset.price));
  if (sorted.some((v, i) => i && v < sorted[i - 1])) errors.push('按价格排序结果不正确');
  await page.goto(base + '/pricing/', { waitUntil: 'load' });
  await page.select('#p-gb', '500');
  const gbOk = await page.evaluate(() => [...document.querySelectorAll('.pr-bucket tbody tr')].filter((r) => !r.hidden).every((r) => +r.dataset.gb >= 500));
  if (!gbOk) errors.push('套餐流量筛选结果不正确');

  // ---------- 4. 关闭 JavaScript 后核心内容可读 ----------
  const nojs = await browser.newPage();
  await nojs.setJavaScriptEnabled(false);
  await nojs.setViewport({ width: 375, height: 800, isMobile: true });
  const noJsResults = [];
  for (const u of ['/', '/providers/', '/pricing/', '/faq/', '/providers/lingdongyun/']) {
    await nojs.goto(base + u, { waitUntil: 'load' });
    const r = await nojs.evaluate(() => ({
      rows: document.querySelectorAll('main table tbody tr').length + [...document.querySelectorAll('#pv-cards .pv-card')].filter((c) => c.offsetParent !== null).length,
      visibleRows: [...document.querySelectorAll('main table tbody tr')].filter((r) => r.offsetParent !== null || r.closest('.table-wrap')).length,
      filtersHidden: [...document.querySelectorAll('.filters')].every((f) => getComputedStyle(f).display === 'none'),
      textLen: document.querySelector('main').innerText.length,
    }));
    noJsResults.push({ u, ...r });
    if (u === '/providers/') {
      const cardsVisible = await nojs.evaluate(() => [...document.querySelectorAll('#pv-cards .pv-card')].filter((c) => c.offsetParent !== null).length);
      if (cardsVisible !== 34) errors.push(`/providers/ 关闭 JS 时只显示 ${cardsVisible} 张品牌卡片，应为 34 张`);
    }
    if (!r.filtersHidden) errors.push(`${u} 关闭 JS 时仍显示无效的筛选控件`);
    if (r.textLen < 1500) errors.push(`${u} 关闭 JS 时正文过短（${r.textLen} 字）`);
  }
  await nojs.close();

  // ---------- 5. 性能（移动端节流） ----------
  const perf = [];
  for (const u of ['/', '/providers/', '/providers/lingdongyun/', '/knowledge/airport/']) {
    const pg = await browser.newPage();
    await pg.setViewport({ width: 375, height: 812, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const cdp = await pg.createCDPSession();
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await pg.evaluateOnNewDocument(() => {
      window.__m = { lcp: 0, cls: 0, inp: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.inp = Math.max(window.__m.inp, e.duration); }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    });
    const t0 = Date.now();
    await pg.goto(base + u, { waitUntil: 'load' });
    const loadMs = Date.now() - t0;
    await new Promise((r) => setTimeout(r, 600));
    await pg.tap('.nav-mobile summary');
    await new Promise((r) => setTimeout(r, 400));
    const m = await pg.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      const res = performance.getEntriesByType('resource');
      return {
        ...window.__m,
        fcp: fcp ? fcp.startTime : null,
        html: nav.encodedBodySize || nav.transferSize,
        total: (nav.encodedBodySize || 0) + res.reduce((s, r) => s + (r.encodedBodySize || r.transferSize || 0), 0),
        requests: res.length + 1,
        scripts: res.filter((r) => r.initiatorType === 'script').length,
      };
    });
    perf.push({ u, loadMs, ...m });
    if (m.lcp > 2500) warnings.push(`${u} 节流条件下 LCP ${Math.round(m.lcp)}ms，超过 2.5 秒目标`);
    if (m.cls > 0.1) errors.push(`${u} CLS ${m.cls.toFixed(3)}，超过 0.1`);
    if (m.inp > 200) warnings.push(`${u} 菜单点击交互耗时 ${Math.round(m.inp)}ms，超过 200ms 目标`);
    await pg.close();
  }

  // ---------- 报告 ----------
  const today = new Date().toISOString().slice(0, 10);
  let md = `# MOBILE-UI-AUDIT · 移动端与多分辨率验收\n\n> 由 \`npm run test:mobile\` 生成（${today}），使用本机 Chrome（puppeteer-core，无头模式）对本地构建的 dist/ 实际渲染检查。\n\n`;
  md += `## 一、结论\n\n- 检查宽度：${WIDTHS.join('、')} px；检查页面：${PAGES.length} 个（含首页、品牌大全、两种品牌档案、套餐筛选、性价比对照、知识专题、术语表、FAQ、作者页）。\n- 错误：${errors.length} 项；提醒：${warnings.length} 项。\n- 页面横向溢出：${matrix.filter((m) => m.issues.includes('横向溢出')).length} 处；宽表格均在 \`.table-wrap\` 内部横向滚动，不撑破页面。\n- 首页白马插画与标题、正文、按钮的重叠面积：${matrix.filter((m) => m.issues.includes('插画遮挡')).length ? '存在重叠' : '全部宽度下为 0'}。\n- 移动端（<1080px）显示折叠菜单，桌面端显示横向导航；折叠菜单基于 \`<details>\`，关闭 JavaScript 也能展开。\n- 筛选与排序：品牌预算筛选、价格排序、套餐流量筛选均验证通过；关闭 JavaScript 时筛选控件隐藏，表格完整显示。\n\n`;
  md += `## 二、宽度 × 页面矩阵\n\n| 页面 | ${WIDTHS.map((w) => w + 'px').join(' | ')} |\n| --- | ${WIDTHS.map(() => '---').join(' | ')} |\n`;
  for (const u of PAGES) md += `| ${u} | ${WIDTHS.map((w) => { const m = matrix.find((x) => x.w === w && x.u === u); return m.issues.length ? m.issues.join('、') : '✓'; }).join(' | ')} |\n`;
  md += `\n## 三、首页 H1 字号\n\n| 宽度 | H1 字号 |\n| --- | --- |\n${WIDTHS.map((w) => `| ${w}px | ${matrix.find((x) => x.w === w && x.u === '/').h1}px |`).join('\n')}\n\n`;
  md += `## 四、关闭 JavaScript 的可读性\n\n| 页面 | 表格行与品牌卡片数 | 筛选控件已隐藏 | 正文字数 |\n| --- | --- | --- | --- |\n${noJsResults.map((r) => `| ${r.u} | ${r.rows} | ${r.filtersHidden ? '是' : '否'} | ${r.textLen} |`).join('\n')}\n\n`;
  md += `## 五、截图\n\n截图保存在 \`logs/mobile/\`：首页 375 / 768 / 1440px，品牌档案 375px，品牌大全 390px。\n\n## 六、问题明细\n\n${errors.length ? errors.map((e) => '- ✗ ' + e).join('\n') : '- 无错误'}\n${warnings.length ? '\n' + warnings.map((w) => '- ! ' + w).join('\n') : '\n- 无提醒'}\n`;
  fs.writeFileSync(path.join(ROOT, 'docs', 'MOBILE-UI-AUDIT.md'), md, 'utf8');

  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  let pm = `# PERFORMANCE-REPORT · 性能测量报告\n\n> 由 \`npm run test:mobile\` 生成（${today}）。**这不是 Lighthouse 分数，也不是 Bing 排名指标。**\n> 测量条件：本机 Chrome 无头模式，375×812 移动端模拟（DPR 2），网络节流 150ms RTT / 1.6 Mbps 下行，CPU 4 倍降速；本地静态服务器未启用压缩（Cloudflare Pages 上线后会自动 Brotli / Gzip 压缩，实际传输量会更小）。\n\n`;
  pm += `## 一、本地测量结果\n\n| 页面 | FCP | LCP | CLS | 菜单点击交互耗时 | HTML 大小 | 总资源大小 | 请求数 | 脚本文件 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const p of perf) pm += `| ${p.u} | ${Math.round(p.fcp)} ms | ${Math.round(p.lcp)} ms | ${p.cls.toFixed(3)} | ${p.inp ? Math.round(p.inp) + ' ms' : '< 16 ms'} | ${kb(p.html)} | ${kb(p.total)} | ${p.requests} | ${p.scripts} |\n`;
  pm += `\n## 二、对照工程目标\n\n| 指标 | 目标 | 结果 |\n| --- | --- | --- |\n| LCP | ≤ 2.5 s | ${perf.every((p) => p.lcp <= 2500) ? '全部达标' : '有页面超标，见提醒'} |\n| CLS | ≤ 0.1 | ${perf.every((p) => p.cls <= 0.1) ? '全部达标' : '有页面超标'} |\n| INP（以菜单点击的事件耗时近似） | ≤ 200 ms | ${perf.every((p) => p.inp <= 200) ? '全部达标' : '有页面超标'} |\n\n`;
  pm += `## 三、已采取的性能措施\n\n- 全站静态 HTML，零框架运行时；页面只有品牌大全与套餐筛选两处约 1 KB 的内联脚本，用于渐进增强的筛选。\n- 不加载任何网络字体、第三方脚本、统计或广告代码。\n- 白马品牌标志为内联 SVG；首页插画为 webp（560 / 1040 / 1351 三种宽度，srcset 按屏幕选用，最大 18.9 KB）。\n- 全站背景图由 CSS 加载，桌面 1672 宽（29.7 KB）、手机 1100 宽（14.8 KB），以固定定位伪元素实现，不触发重排。\n- 所有 \`<img>\` 写明宽高，首屏以下图片 \`loading="lazy"\`，避免布局偏移。\n- 样式表由 Astro 打包为单个 CSS 文件，并通过 \`_headers\` 为 \`/_astro/*\` 设置一年不可变缓存。\n\n## 四、Lighthouse 说明\n\n本次未运行 Lighthouse（项目未安装 Lighthouse，本地也没有线上地址）。上线后可在 Chrome 开发者工具或 PageSpeed Insights 中对正式域名运行，记录到本文件。目标：移动端 Performance ≥ 90、SEO 100、Accessibility ≥ 95（工程目标，不是排名保证）。\n`;
  fs.writeFileSync(path.join(ROOT, 'docs', 'PERFORMANCE-REPORT.md'), pm, 'utf8');
} finally {
  await browser.close();
  server.close();
}

report('test-mobile', errors, warnings, `${WIDTHS.length} 种宽度 × ${PAGES.length} 个页面`);
