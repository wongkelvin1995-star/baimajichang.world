// npm run audit:seo —— 技术 SEO 验收：Title / H1 / Description / Canonical / OG / robots / sitemap / 结构化数据 / 图片 ALT
import fs from 'node:fs';
import path from 'node:path';
import { loadPages, graphNodes, report, DIST, SITE_URL, ROOT } from './lib/dist.mjs';
import { allPages } from '../seo/registry.mjs';

const errors = [];
const warnings = [];
const pages = loadPages();
const reg = allPages();
const byUrl = new Map(pages.map((p) => [p.url, p]));
const ALLOWED_TYPES = new Set(['WebSite', 'WebPage', 'CollectionPage', 'ProfilePage', 'Organization', 'Person', 'Article', 'BlogPosting', 'BreadcrumbList', 'ItemList', 'ListItem', 'FAQPage', 'Question', 'Answer', 'ImageObject']);
const FORBIDDEN_TYPES = new Set(['AggregateRating', 'Review', 'Rating', 'Product', 'Offer']);

// 1. 登记页面必须全部生成
for (const r of reg) if (!byUrl.has(r.url)) errors.push(`登记的页面未生成：${r.url}`);
const htmlPages = pages.filter((p) => !p.is404);
for (const p of htmlPages) if (!reg.find((r) => r.url === p.url)) errors.push(`生成了未登记的页面：${p.url}`);

// 2. 逐页检查
const seen = { title: new Map(), h1: new Map(), description: new Map() };
for (const r of reg) {
  const p = byUrl.get(r.url);
  if (!p) continue;
  const where = r.url;
  if (p.lang !== 'zh-CN') errors.push(`${where} html lang 不是 zh-CN`);
  if (!p.viewport) errors.push(`${where} 缺少 viewport`);
  if (p.title !== r.title) errors.push(`${where} Title 与登记不一致`);
  if (p.h1.length !== 1) errors.push(`${where} H1 数量为 ${p.h1.length}`);
  else if (p.h1[0] !== r.h1) errors.push(`${where} H1 与登记不一致：${p.h1[0]}`);
  if (p.description !== r.description) errors.push(`${where} Description 与登记不一致`);
  const dl = [...(p.description || '')].length;
  if (dl < 50 || dl > 160) warnings.push(`${where} Description 长度 ${dl} 字（建议 50–160）`);
  const tl = [...p.title].length;
  if (tl > 48) warnings.push(`${where} Title 较长（${tl} 字），搜索结果中可能被截断`);
  for (const k of ['title', 'h1', 'description']) {
    const v = k === 'h1' ? p.h1[0] : p[k];
    if (seen[k].has(v)) errors.push(`重复 ${k}：${where} 与 ${seen[k].get(v)}`);
    seen[k].set(v, where);
  }
  const canon = SITE_URL + r.url;
  if (p.canonical !== canon) errors.push(`${where} Canonical 应为 ${canon}，实际 ${p.canonical}`);
  if (p.og.url !== canon) errors.push(`${where} og:url 不一致`);
  if (!p.og.title || !p.og.description || !p.og.image) errors.push(`${where} Open Graph 不完整`);
  if (r.index && !/^index/.test(p.robots || '')) errors.push(`${where} 应可索引，robots=${p.robots}`);
  // 标题层级不跳级
  let last = 1;
  for (const h of p.headings.filter((h) => h.level > 1)) {
    if (h.level > last + 1) { warnings.push(`${where} 标题层级跳跃：h${last} → h${h.level}「${h.text.slice(0, 20)}」`); break; }
    last = h.level;
  }
  // 图片 ALT
  for (const img of p.images) {
    if (img.alt == null) errors.push(`${where} 图片缺少 alt：${img.src}`);
    if (!img.width || !img.height) warnings.push(`${where} 图片未写宽高（可能引起布局偏移）：${img.src}`);
    if (img.src && img.src.startsWith('/') && !fs.existsSync(path.join(DIST, img.src))) errors.push(`${where} 图片不存在：${img.src}`);
  }
  // 结构化数据
  const nodes = graphNodes(p);
  if (p.jsonld.some((j) => j.__error)) errors.push(`${where} JSON-LD 解析失败`);
  const walkTypes = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walkTypes);
    if (o['@type']) {
      const types = [].concat(o['@type']);
      for (const t of types) {
        if (FORBIDDEN_TYPES.has(t)) errors.push(`${where} 结构化数据使用了禁止的类型 ${t}`);
        else if (!ALLOWED_TYPES.has(t)) warnings.push(`${where} 结构化数据类型 ${t} 未在白名单中`);
      }
    }
    for (const v of Object.values(o)) walkTypes(v);
  };
  walkTypes(nodes);
  const bc = nodes.find((n) => n['@type'] === 'BreadcrumbList');
  if (r.url !== '/') {
    if (!bc) errors.push(`${where} 缺少 BreadcrumbList`);
    else {
      const names = bc.itemListElement.map((i) => i.name);
      if (names.join('>') !== p.crumbs.join('>')) errors.push(`${where} BreadcrumbList 与可见面包屑不一致`);
    }
  }
  const faq = nodes.find((n) => n['@type'] === 'FAQPage');
  if (faq) {
    const qs = faq.mainEntity.map((q) => q.name);
    const missing = qs.filter((q) => !p.summaries.includes(q));
    if (missing.length) errors.push(`${where} FAQPage 中有 ${missing.length} 个问题在页面上不可见`);
  }
  const lists = nodes.filter((n) => n['@type'] === 'ItemList');
  for (const l of lists) {
    const hrefs = new Set(p.links.map((a) => a.href));
    const miss = l.itemListElement.filter((i) => !hrefs.has(i.url.replace(SITE_URL, '')));
    if (miss.length) errors.push(`${where} ItemList 中有 ${miss.length} 项在页面上没有对应链接`);
  }
  const art = nodes.find((n) => ['Article', 'BlogPosting'].includes(n['@type']));
  if (art && (art.datePublished !== r.published || art.dateModified !== r.updated)) errors.push(`${where} 结构化数据日期与登记不一致`);
  if (['article', 'blog', 'provider'].includes(r.type) && !art) errors.push(`${where} 缺少 Article / BlogPosting`);
}

// 3. 404 页面
const nf = byUrl.get('/404.html');
if (!nf) errors.push('缺少 404.html');
else if (!/noindex/.test(nf.robots || '')) errors.push('404.html 应为 noindex');

// 4. sitemap.xml
const smFile = path.join(DIST, 'sitemap.xml');
if (!fs.existsSync(smFile)) errors.push('缺少 sitemap.xml');
else {
  const sm = fs.readFileSync(smFile, 'utf8');
  const entries = [...sm.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => ({ loc: m[1], lastmod: m[2] }));
  const expected = reg.filter((r) => r.index);
  if (entries.length !== expected.length) errors.push(`sitemap 收录 ${entries.length} 个 URL，应为 ${expected.length}`);
  for (const e of entries) {
    const r = reg.find((x) => SITE_URL + x.url === e.loc);
    if (!r) errors.push(`sitemap 含未登记 URL：${e.loc}`);
    else {
      if (r.updated !== e.lastmod) errors.push(`sitemap lastmod 与页面更新日期不一致：${e.loc}`);
      const p = byUrl.get(r.url);
      if (!p) errors.push(`sitemap URL 对应页面不存在：${e.loc}`);
      else if (/noindex/.test(p.robots || '')) errors.push(`sitemap 收录了 noindex 页面：${e.loc}`);
    }
    if (!e.loc.startsWith('https://baimajichang.world/') || !e.loc.endsWith('/')) errors.push(`sitemap URL 格式不统一：${e.loc}`);
  }
}

// 5. robots.txt 与 IndexNow
const robots = fs.existsSync(path.join(DIST, 'robots.txt')) ? fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8') : '';
if (!/Sitemap:\s*https:\/\/baimajichang\.world\/sitemap\.xml/.test(robots)) errors.push('robots.txt 未声明 sitemap');
if (/Disallow:\s*\/\s*$/m.test(robots)) errors.push('robots.txt 屏蔽了全站');
const inCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'indexnow.config.json'), 'utf8'));
const keyFile = path.join(DIST, `${inCfg.key}.txt`);
if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, 'utf8').trim() !== inCfg.key) errors.push('IndexNow 验证文件缺失或内容不符');

report('audit-seo', errors, warnings, `检查 ${reg.length} 个登记页面`);
