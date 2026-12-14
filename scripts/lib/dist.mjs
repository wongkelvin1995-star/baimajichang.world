// 读取 dist/ 中的全部 HTML，解析为验收脚本通用的页面对象。
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';

export const ROOT = process.cwd();
export const DIST = path.join(ROOT, 'dist');
export const SITE_URL = 'https://baimajichang.world';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function ensureDist() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.error('未找到 dist/，请先运行 npm run build');
    process.exit(1);
  }
}

export function fileToUrl(file) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

export function urlToFile(url) {
  const clean = url.split('#')[0].split('?')[0];
  if (clean.endsWith('/')) return path.join(DIST, ...clean.split('/').filter(Boolean), 'index.html');
  return path.join(DIST, ...clean.split('/').filter(Boolean));
}

const textOf = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

export function loadPages() {
  ensureDist();
  const files = walk(DIST).filter((f) => f.endsWith('.html'));
  return files.map((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const root = parse(html, { comment: false });
    const url = fileToUrl(file);
    const meta = (sel) => root.querySelector(sel)?.getAttribute('content') ?? null;
    const main = root.querySelector('main');
    const article = root.querySelector('article .prose') || root.querySelector('article') || main;
    // 正文：去掉面包屑、目录、作者卡片、侧栏后的文字
    const mainClone = parse(main ? main.toString() : '');
    for (const sel of ['.crumbs', '.toc', '.author-card', '.side-col', 'script', 'style', 'nav.related']) mainClone.querySelectorAll(sel).forEach((n) => n.remove());
    const jsonld = root.querySelectorAll('script[type="application/ld+json"]').map((s) => {
      try { return JSON.parse(s.textContent); } catch (e) { return { __error: e.message }; }
    });
    const mainLinks = new Set(main ? main.querySelectorAll('a[href]') : []);
    const links = root.querySelectorAll('a[href]').map((a) => ({
      href: a.getAttribute('href'), rel: a.getAttribute('rel') || '', text: textOf(a), inMain: mainLinks.has(a),
    }));
    return {
      file, url, html, root,
      is404: url === '/404.html',
      lang: root.querySelector('html')?.getAttribute('lang'),
      title: textOf(root.querySelector('title')),
      description: meta('meta[name="description"]'),
      robots: meta('meta[name="robots"]'),
      viewport: meta('meta[name="viewport"]'),
      canonical: root.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      og: {
        title: meta('meta[property="og:title"]'), description: meta('meta[property="og:description"]'),
        url: meta('meta[property="og:url"]'), image: meta('meta[property="og:image"]'), type: meta('meta[property="og:type"]'),
      },
      h1: root.querySelectorAll('h1').map(textOf),
      headings: root.querySelectorAll('h1,h2,h3,h4,h5,h6').map((h) => ({ level: Number(h.tagName[1]), text: textOf(h) })),
      images: root.querySelectorAll('img').map((i) => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), width: i.getAttribute('width'), height: i.getAttribute('height') })),
      links,
      ids: new Set(root.querySelectorAll('[id]').map((n) => n.getAttribute('id'))),
      jsonld,
      crumbs: root.querySelectorAll('.crumbs li').map(textOf),
      text: textOf(mainClone),
      articleText: textOf(article),
      summaries: root.querySelectorAll('.faq-list summary').map(textOf),
    };
  });
}

export function graphNodes(page) {
  const out = [];
  for (const j of page.jsonld) {
    if (j.__error) continue;
    const g = j['@graph'] || [j];
    out.push(...g);
  }
  return out;
}

export function writeJson(rel, data) {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(data, null, 2), 'utf8');
}

export function report(name, errors, warnings, extra = '') {
  const status = errors.length ? '未通过' : '通过';
  console.log(`\n[${name}] ${status}：错误 ${errors.length} 项，提醒 ${warnings.length} 项${extra ? ' · ' + extra : ''}`);
  for (const e of errors.slice(0, 40)) console.log('  ✗ ' + e);
  if (errors.length > 40) console.log(`  …另有 ${errors.length - 40} 项错误，见 logs/`);
  for (const w of warnings.slice(0, 25)) console.log('  ! ' + w);
  if (warnings.length > 25) console.log(`  …另有 ${warnings.length - 25} 项提醒，见 logs/`);
  writeJson(`logs/${name}.json`, { date: new Date().toISOString(), status, errors, warnings });
  if (errors.length) process.exitCode = 1;
}
