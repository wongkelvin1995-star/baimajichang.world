// npm run audit:keywords —— 关键词归属与锚文本验收；生成 docs/SEO-CANNIBALIZATION-REPORT.md
import fs from 'node:fs';
import path from 'node:path';
import { loadPages, report, ROOT } from './lib/dist.mjs';
import { allPages, ANCHORS } from '../seo/registry.mjs';
import { allClusters } from '../seo/keywords.mjs';

const errors = [];
const warnings = [];
const reg = allPages();
const pages = loadPages().filter((p) => !p.is404);
const byUrl = new Map(pages.map((p) => [p.url, p]));

// 1. 主关键词唯一归属 + 出现在 Title 或 H1 + 出现在正文
const owner = new Map();
const norm = (s) => s.replace(/[\s、，,：:？?（）()｜|\-·]/g, '').toLowerCase();
for (const r of reg) {
  for (const k of r.primary) {
    if (owner.has(k)) errors.push(`主关键词“${k}”归属冲突：${owner.get(k)} 与 ${r.url}`);
    owner.set(k, r.url);
    const p = byUrl.get(r.url);
    if (!p || ['policy', 'profile'].includes(r.type)) continue; // 政策页、作者页的主关键词是站内导航词
    const kk = norm(k);
    if (!norm(r.title).includes(kk) && !norm(r.h1).includes(kk)) warnings.push(`${r.url} 的主关键词“${k}”未出现在 Title 或 H1`);
    if (!norm(p.text).includes(kk) && !norm(r.title).includes(kk)) warnings.push(`${r.url} 正文未出现主关键词“${k}”`);
  }
}

// 2. 关键词堆砌：主关键词密度
const density = [];
for (const r of reg) {
  const p = byUrl.get(r.url);
  if (!p) continue;
  const text = p.text.replace(/\s/g, '');
  for (const k of r.primary) {
    const kk = k.replace(/\s/g, '');
    const n = text.split(kk).length - 1;
    // 以“每千字出现次数”衡量，避免英文长词被字符长度放大
    const d = (n * 1000) / (text.length || 1);
    density.push({ url: r.url, k, n, d });
    if (d > 10 && n > 8) errors.push(`${r.url} 主关键词“${k}”出现 ${n} 次，约每千字 ${d.toFixed(1)} 次，疑似堆砌`);
  }
}

// 3. 主要锚文本：文字与登记锚文本完全相同的站内链接，必须指向登记 URL
const anchorUse = Object.fromEntries(Object.keys(ANCHORS).map((a) => [a, 0]));
for (const p of pages) {
  for (const a of p.links) {
    if (!a.href.startsWith('/')) continue;
    const target = ANCHORS[a.text];
    if (target === undefined) continue;
    anchorUse[a.text]++;
    if (a.href.split('#')[0] !== target) errors.push(`${p.url} 锚文本“${a.text}”指向 ${a.href}，应指向 ${target}`);
  }
}
for (const [a, n] of Object.entries(anchorUse)) if (n === 0) warnings.push(`主要锚文本“${a}”在全站没有被使用`);

// 4. 同一页面上，链接文字为其他页面主关键词、却指向别处（锚文本互抢）
for (const p of pages) {
  for (const a of p.links) {
    if (!a.href.startsWith('/')) continue;
    const o = owner.get(a.text);
    if (o && a.href.split('#')[0] !== o) errors.push(`${p.url} 链接文字“${a.text}”是 ${o} 的主关键词，却指向 ${a.href}`);
  }
}

// 5. 标题意图重叠（Title 二元组 Jaccard）
const bi = (s) => { const x = s.replace(/ - 白马机场$/, '').replace(/[\s：:，,、（）()？?｜|-]/g, ''); const set = new Set(); for (let i = 0; i < x.length - 1; i++) set.add(x.slice(i, i + 2)); return set; };
const jac = (a, b) => { let n = 0; for (const v of a) if (b.has(v)) n++; return n / (a.size + b.size - n || 1); };
const overlaps = [];
const nonProv = reg.filter((r) => r.type !== 'provider');
for (let i = 0; i < nonProv.length; i++) for (let j = i + 1; j < nonProv.length; j++) {
  const s = jac(bi(nonProv[i].title), bi(nonProv[j].title));
  overlaps.push({ a: nonProv[i].url, b: nonProv[j].url, s });
}
overlaps.sort((x, y) => y.s - x.s);
for (const o of overlaps) if (o.s > 0.5) warnings.push(`Title 意图可能重叠 ${(o.s * 100).toFixed(0)}%：${o.a} ↔ ${o.b}`);

// 6. 矩阵关键词与目标页
const clusters = allClusters();
let total = 0;
const notInPage = [];
for (const c of clusters) for (const [kw, , url] of c.rows) {
  total++;
  const p = byUrl.get(url);
  if (!p) { errors.push(`关键词“${kw}”目标页 ${url} 不存在`); continue; }
  if (!norm(p.text + p.title).includes(norm(kw))) notInPage.push(`${kw} → ${url}`);
}
if (total !== 300) errors.push(`关键词矩阵应为 300 个，实际 ${total}`);

// 报告
let md = `# SEO-CANNIBALIZATION-REPORT · 关键词竞争检查报告\n\n> 由 \`npm run audit:keywords\` 生成（${new Date().toISOString().slice(0, 10)}）。\n\n## 一、结论\n\n- 主关键词归属冲突：${errors.filter((e) => e.includes('归属冲突')).length} 处\n- 锚文本指向错误：${errors.filter((e) => e.includes('锚文本')).length} 处\n- 链接文字与其他页面主关键词互抢：${errors.filter((e) => e.includes('主关键词，却指向')).length} 处\n- 疑似关键词堆砌：${errors.filter((e) => e.includes('堆砌')).length} 处\n- Title 意图重叠（>50%）：${overlaps.filter((o) => o.s > 0.5).length} 组\n- 关键词矩阵 ${total} 个，其中 ${total - notInPage.length} 个在目标页的 Title 或正文中自然出现；其余 ${notInPage.length} 个是同义或口语化的辅助词，只作为归属登记，不强行写入正文。\n\n`;
md += `## 二、已合并的同意图选题（不另建竞争 URL）\n\n见 \`seo/registry.mjs\` 中 \`ARTICLE_PLAN\` status=merged 的条目，例如“什么是机场”“永久免费节点风险”“IEPL 与 IPLC 的区别”等均直接由对应专题承接。\n\n`;
md += `## 三、Title 相似度最高的 10 组\n\n| 页面 A | 页面 B | 二元组重合度 |\n| --- | --- | --- |\n${overlaps.slice(0, 10).map((o) => `| ${o.a} | ${o.b} | ${(o.s * 100).toFixed(0)}% |`).join('\n')}\n\n`;
md += `## 四、主要锚文本使用情况\n\n| 锚文本 | 目标 URL | 站内使用次数 |\n| --- | --- | --- |\n${Object.entries(ANCHORS).map(([a, u]) => `| ${a} | ${u} | ${anchorUse[a]} |`).join('\n')}\n\n`;
md += `## 五、主关键词密度（最高 10 项；阈值：每千字超过 10 次且总数超过 8 次）\n\n| URL | 主关键词 | 出现次数 | 每千字次数 |\n| --- | --- | --- | --- |\n${density.sort((a, b) => b.d - a.d).slice(0, 10).map((d) => `| ${d.url} | ${d.k} | ${d.n} | ${d.d.toFixed(1)} |`).join('\n')}\n\n`;
md += `## 六、问题明细\n\n${errors.length ? errors.map((e) => '- ✗ ' + e).join('\n') : '- 无错误'}\n${warnings.length ? '\n' + warnings.map((w) => '- ! ' + w).join('\n') : '\n- 无提醒'}\n\n## 七、只作归属登记的辅助词\n\n${notInPage.map((x) => '- ' + x).join('\n') || '- 无'}\n`;
fs.writeFileSync(path.join(ROOT, 'docs', 'SEO-CANNIBALIZATION-REPORT.md'), md, 'utf8');

report('audit-keywords', errors, warnings, `${reg.length} 个 URL，${total} 个关键词`);
