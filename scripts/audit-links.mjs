// npm run audit:links —— 链接验收：站内死链、尾部斜杠、页内锚点、孤立页面、外链 rel、其他博客域名
import fs from 'node:fs';
import path from 'node:path';
import { loadPages, report, urlToFile, ROOT } from './lib/dist.mjs';
import { allPages } from '../seo/registry.mjs';

const errors = [];
const warnings = [];
const pages = loadPages();
const reg = allPages();
const byUrl = new Map(pages.map((p) => [p.url, p]));
const inbound = new Map(reg.map((r) => [r.url, new Set()]));
const external = new Map();
const { providers } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'providers.json'), 'utf8'));
const affHosts = new Set(providers.map((p) => new URL(p.affiliate).host));

// 同目录下其他博客项目的域名（作者资料要求：公开页面不列出其他博客的域名）
const parent = path.dirname(ROOT);
const siblingDomains = fs.readdirSync(parent, { withFileTypes: true })
  .filter((e) => e.isDirectory() && /\.(blog|world|com|xyz|cc|buzz|cfd|mom|sbs|shop)$/i.test(e.name) && e.name.toLowerCase() !== 'baimajichang.world')
  .map((e) => e.name.toLowerCase());
// 额外禁止出现的域名（例如测速截图水印上的网站），写在本地内部文件中，每行一个，不入库
const extraFile = path.join(ROOT, 'source-materials', 'blocked-domains.txt');
if (fs.existsSync(extraFile)) siblingDomains.push(...fs.readFileSync(extraFile, 'utf8').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter((s) => s && !s.startsWith('#')));

let internalCount = 0;
for (const p of pages) {
  for (const a of p.links) {
    const href = a.href;
    if (href.startsWith('mailto:')) continue;
    if (href.startsWith('#')) {
      if (!p.ids.has(decodeURIComponent(href.slice(1)))) errors.push(`${p.url} 页内锚点不存在：${href}`);
      continue;
    }
    if (/^https?:\/\//.test(href)) {
      const u = new URL(href);
      if (u.host === 'baimajichang.world' || u.host === 'www.baimajichang.world') { errors.push(`${p.url} 站内链接使用了绝对地址：${href}`); continue; }
      if (u.protocol !== 'https:') errors.push(`${p.url} 外链不是 HTTPS：${href}`);
      const isAff = affHosts.has(u.host);
      if (isAff && !(/sponsored/.test(a.rel) && /nofollow/.test(a.rel))) errors.push(`${p.url} 推广链接 rel 不完整：${href}`);
      if (!isAff) warnings.push(`${p.url} 非推广外链：${href}`);
      external.set(u.host, (external.get(u.host) || 0) + 1);
      continue;
    }
    if (!href.startsWith('/')) { warnings.push(`${p.url} 相对路径链接：${href}`); continue; }
    internalCount++;
    const [pathPart, hash] = href.split('#');
    const file = urlToFile(pathPart);
    if (!fs.existsSync(file)) { errors.push(`${p.url} 死链：${href}`); continue; }
    if (!path.extname(pathPart) && !pathPart.endsWith('/')) errors.push(`${p.url} 站内链接缺少尾部斜杠：${href}`);
    if (hash) {
      const target = byUrl.get(pathPart);
      if (target && !target.ids.has(decodeURIComponent(hash))) errors.push(`${p.url} 目标锚点不存在：${href}`);
    }
    if (inbound.has(pathPart) && pathPart !== p.url) inbound.get(pathPart).add(p.url);
  }
  // 其他博客域名不得出现在公开页面
  const low = p.html.toLowerCase();
  for (const d of siblingDomains) if (low.includes(d)) errors.push(`${p.url} 出现其他博客域名：${d}`);
}

// 孤立页面：除首页外，每个登记页面至少有一个来自其他页面的入链（页眉页脚之外的正文入链单独统计）
for (const [u, set] of inbound) {
  if (u === '/') continue;
  if (set.size === 0) errors.push(`孤立页面（没有任何入链）：${u}`);
}

const hostList = [...external.entries()].sort((a, b) => b[1] - a[1]);
report('audit-links', errors, warnings, `站内链接 ${internalCount} 条，外链域名 ${hostList.length} 个（推广 ${[...affHosts].length} 个）`);
