// npm run audit:content —— 内容质量验收：正文长度、禁用说法、推广披露、正文相似度、年份一致性
// 同时生成 docs/CONTENT-QUALITY-REPORT.md
import fs from 'node:fs';
import path from 'node:path';
import { loadPages, report, ROOT } from './lib/dist.mjs';
import { allPages } from '../seo/registry.mjs';

const errors = [];
const warnings = [];
const pages = loadPages().filter((p) => !p.is404);
const reg = new Map(allPages().map((r) => [r.url, r]));

// 1. 禁用说法：本站没有独立测试，也不使用绝对化、背书式措辞
const BANNED = [
  [/实测|亲测/g, '本站没有独立测试，不使用“实测 / 亲测”'],
  [/长期使用(?!.*?(?:之前|前))/g, '没有长期使用记录'],
  [/独立评测|客观中立|第三方推荐/g, '含推广关系的内容不得自称独立或中立'],
  [/100%\s*稳定|永不跑路|绝对安全|保证稳定|稳定性保证|最稳定的|最好的机场|第一名/g, '绝对化或保证性说法'],
  [/用户评价|网友好评|万人好评/g, '不得出现虚构用户评价'],
];
// 允许出现的上下文：解释“本站不使用某说法”的句子
const ALLOW_CTX = /不使用|不把|不得|不会|不写|不称|称为“?独立|不以|禁止|不收录|没有“/;

const rows = [];
for (const p of pages) {
  const r = reg.get(p.url);
  const len = [...p.text.replace(/\s/g, '')].length;
  rows.push({ url: p.url, type: r?.type, len });
  for (const [re, why] of BANNED) {
    for (const m of p.text.matchAll(re)) {
      const ctx = p.text.slice(Math.max(0, m.index - 30), m.index + 20);
      if (ALLOW_CTX.test(ctx)) continue;
      errors.push(`${p.url} 出现“${m[0]}”（${why}）：…${ctx}…`);
    }
  }
  // 年份：2026 年度内容；“2027”只允许出现在说明年度更新策略的句子中
  for (const m of p.text.matchAll(/2027/g)) {
    const ctx = p.text.slice(Math.max(0, m.index - 20), m.index + 20);
    if (!/进入 2027 年后/.test(ctx)) warnings.push(`${p.url} 出现 2027：…${ctx}…`);
  }
  // 推广链接必须有披露，且披露在第一个推广链接之前
  const sponsoredIdx = p.html.search(/rel="sponsored nofollow noopener"/);
  if (sponsoredIdx > -1) {
    const disclosureIdx = p.html.search(/class="note note-disclosure"/);
    if (disclosureIdx === -1) errors.push(`${p.url} 含推广链接但没有披露块`);
    else if (disclosureIdx > sponsoredIdx) errors.push(`${p.url} 披露块出现在第一个推广链接之后`);
  }
  for (const a of p.links) {
    const external = /^https?:\/\//.test(a.href) && !a.href.startsWith('https://baimajichang.world');
    if (external && /[#/]\?code=|\?code=/.test(a.href) && !/sponsored/.test(a.rel)) errors.push(`${p.url} 推广链接缺少 rel="sponsored"：${a.href}`);
  }
  // 篇幅
  if (r && ['blog', 'article'].includes(r.type) && len < 1100) warnings.push(`${p.url} 正文约 ${len} 字，少于 1100 字`);
}

// 2. 正文相似度（字符 5-gram Jaccard）
const shingles = (t) => {
  const s = new Set();
  const x = t.replace(/\s/g, '');
  for (let i = 0; i + 5 <= x.length; i += 2) s.add(x.slice(i, i + 5));
  return s;
};
const jac = (a, b) => {
  let inter = 0;
  for (const v of a) if (b.has(v)) inter++;
  return inter / (a.size + b.size - inter || 1);
};
const sh = new Map(pages.map((p) => [p.url, shingles(p.text)]));
const pairs = [];
const list = pages.map((p) => ({ url: p.url, type: reg.get(p.url)?.type }));
for (let i = 0; i < list.length; i++) {
  for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    const sim = jac(sh.get(a.url), sh.get(b.url));
    pairs.push({ a: a.url, b: b.url, sim, both: a.type === 'provider' && b.type === 'provider' });
  }
}
const nonProv = pairs.filter((x) => !x.both).sort((x, y) => y.sim - x.sim);
const prov = pairs.filter((x) => x.both).sort((x, y) => y.sim - x.sim);
for (const x of nonProv) if (x.sim > 0.45) errors.push(`正文相似度过高 ${(x.sim * 100).toFixed(1)}%：${x.a} ↔ ${x.b}`);
for (const x of prov) if (x.sim > 0.8) warnings.push(`品牌档案相似度 ${(x.sim * 100).toFixed(1)}%：${x.a} ↔ ${x.b}`);
const avgProv = prov.reduce((s, x) => s + x.sim, 0) / (prov.length || 1);

// 3. 报告
const byType = {};
for (const r of rows) (byType[r.type] ||= []).push(r.len);
const fmt = (n) => (n * 100).toFixed(1) + '%';
let md = `# CONTENT-QUALITY-REPORT · 内容质量报告\n\n> 由 \`npm run audit:content\` 生成（${new Date().toISOString().slice(0, 10)}）。字数为页面主体区域去除面包屑、目录、作者卡片与侧栏后的字符数（不含空白）。\n\n`;
md += `## 一、检查结论\n\n- 错误：${errors.length} 项；提醒：${warnings.length} 项\n- 禁用说法（实测 / 亲测 / 独立评测 / 绝对化保证 / 虚构评价）：${errors.filter((e) => e.includes('出现“')).length} 处\n- 推广披露：所有含 \`rel="sponsored"\` 链接的页面均检查“披露块位于第一个推广链接之前”\n- 非品牌页之间最高正文相似度：${nonProv[0] ? `${fmt(nonProv[0].sim)}（${nonProv[0].a} ↔ ${nonProv[0].b}）` : '—'}，阈值 45%\n- 品牌档案页之间平均相似度：${fmt(avgProv)}，最高 ${prov[0] ? `${fmt(prov[0].sim)}（${prov[0].a} ↔ ${prov[0].b}）` : '—'}（同一模板结构，提醒阈值 80%）\n\n`;
md += `## 二、各类型页面篇幅\n\n| 类型 | 页数 | 最短 | 中位数 | 最长 |\n| --- | --- | --- | --- | --- |\n`;
for (const [t, arr] of Object.entries(byType)) {
  const s = arr.slice().sort((a, b) => a - b);
  md += `| ${t} | ${s.length} | ${s[0]} | ${s[Math.floor(s.length / 2)]} | ${s[s.length - 1]} |\n`;
}
md += `\n## 三、相似度最高的 10 组非品牌页面\n\n| 页面 A | 页面 B | 相似度 |\n| --- | --- | --- |\n`;
for (const x of nonProv.slice(0, 10)) md += `| ${x.a} | ${x.b} | ${fmt(x.sim)} |\n`;
md += `\n## 四、品牌档案页的差异化说明\n\n品牌档案页使用同一结构（便于新手对照），但正文由每个品牌自己的资料生成：套餐档位与价格、付款周期、线路与节点、客户端与订阅条件、退款与付款、测速记录、优点与限制、新手注意事项均来自该品牌的资料库原文，资料缺失的字段如实写“资料库未收录”，不使用替换品牌名的方式批量生成文章。\n\n## 五、逐页篇幅\n\n| URL | 类型 | 字数 |\n| --- | --- | --- |\n`;
for (const r of rows.sort((a, b) => a.url.localeCompare(b.url))) md += `| ${r.url} | ${r.type} | ${r.len} |\n`;
md += `\n## 六、错误与提醒明细\n\n${errors.length ? errors.map((e) => '- ✗ ' + e).join('\n') : '- 无错误'}\n${warnings.length ? '\n' + warnings.map((w) => '- ! ' + w).join('\n') : '\n- 无提醒'}\n`;
fs.writeFileSync(path.join(ROOT, 'docs', 'CONTENT-QUALITY-REPORT.md'), md, 'utf8');

report('audit-content', errors, warnings, `检查 ${pages.length} 页`);
