// 生成 SEO 管理文件（构建前自动运行）：
// docs/SEO-KEYWORD-CLUSTERS.csv、docs/SEO-ANCHOR-MAP.json、docs/SEO-URL-REGISTRY.json、
// docs/SEO-CONTENT-REGISTRY.json、docs/SEO-KEYWORD-MAP.md
// 关键词归属冲突、关键词数量不符时直接报错退出（阻止构建）。
import fs from 'node:fs';
import path from 'node:path';
import { SITE, ANCHORS, ARTICLE_PLAN, allPages } from '../seo/registry.mjs';
import { allClusters } from '../seo/keywords.mjs';

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'docs');
fs.mkdirSync(DOCS, { recursive: true });
const pages = allPages();
const byUrl = new Map(pages.map((p) => [p.url, p]));
const errors = [];

// 1. 主关键词唯一归属
const owner = new Map();
for (const p of pages) {
  for (const k of p.primary) {
    if (owner.has(k)) errors.push(`主关键词“${k}”同时归属 ${owner.get(k)} 与 ${p.url}`);
    owner.set(k, p.url);
  }
}

// 2. 关键词矩阵
const clusters = allClusters();
const seen = new Map();
const csvRows = [['关键词', '所属主题', '搜索意图', '目标URL', '主词或辅助词', '优先级', '竞争风险', '真实数据来源', '上线状态']];
for (const c of clusters) {
  if (c.rows.length !== c.target) errors.push(`主题簇“${c.name}”应有 ${c.target} 个关键词，实际 ${c.rows.length} 个`);
  for (const [kw, intent, url, pri, risk] of c.rows) {
    if (seen.has(kw)) errors.push(`关键词“${kw}”重复出现（${seen.get(kw)} / ${c.name}）`);
    seen.set(kw, c.name);
    const page = byUrl.get(url);
    if (!page) errors.push(`关键词“${kw}”的目标 URL ${url} 未登记`);
    if (owner.has(kw) && owner.get(kw) !== url) errors.push(`关键词“${kw}”目标为 ${url}，但它是 ${owner.get(kw)} 的主关键词`);
    const role = page && page.primary.includes(kw) ? '主词' : '辅助词';
    csvRows.push([kw, c.name, intent, url, role, pri, `${risk}（编辑判断）`, '无搜索量与排名数据：未接入 Bing 站长平台', page ? '已上线' : '规划中']);
  }
}
const total = csvRows.length - 1;
if (total !== 300) errors.push(`关键词总数应为 300，实际 ${total}`);
// 政策页、作者页的主关键词是站内导航词，不纳入 300 词研究矩阵
for (const [k, u] of owner) {
  if (['policy', 'profile'].includes(byUrl.get(u).type)) continue;
  if (!seen.has(k)) errors.push(`主关键词“${k}”（${u}）未进入关键词矩阵`);
}

// 3. 锚文本目标必须存在
for (const [a, u] of Object.entries(ANCHORS)) if (!byUrl.has(u)) errors.push(`锚文本“${a}”指向未登记的 ${u}`);

if (errors.length) {
  console.error('[gen-seo-files] 发现问题：\n- ' + errors.join('\n- '));
  process.exit(1);
}

const csv = csvRows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\r\n');
fs.writeFileSync(path.join(DOCS, 'SEO-KEYWORD-CLUSTERS.csv'), '﻿' + csv + '\r\n', 'utf8');

fs.writeFileSync(path.join(DOCS, 'SEO-ANCHOR-MAP.json'), JSON.stringify({
  description: '主要锚文本 → 唯一目标 URL。站内链接文字与左侧完全相同时，必须指向右侧地址；允许自然的锚文本变化，不自动链接每一次出现。',
  site: SITE.url,
  anchors: Object.entries(ANCHORS).map(([anchor, url]) => ({ anchor, url, title: byUrl.get(url).title })),
}, null, 2), 'utf8');

fs.writeFileSync(path.join(DOCS, 'SEO-URL-REGISTRY.json'), JSON.stringify({
  site: SITE.url,
  rules: { https: true, www: false, trailingSlash: 'always', canonical: 'self' },
  count: pages.length,
  urls: pages.map((p) => ({ url: p.url, canonical: SITE.url + p.url, type: p.type, phase: p.phase, index: p.index, parent: p.parent, primary: p.primary })),
}, null, 2), 'utf8');

fs.writeFileSync(path.join(DOCS, 'SEO-CONTENT-REGISTRY.json'), JSON.stringify({
  generated: 'scripts/gen-seo-files.mjs',
  articlePlan: ARTICLE_PLAN.map((a) => ({ id: a.id, group: a.group, status: a.status, topic: a.topic, url: a.slug ? `/articles/${a.slug}/` : a.mergedInto || null })),
  pages: pages.map((p) => ({ url: p.url, type: p.type, phase: p.phase, title: p.title, h1: p.h1, description: p.description, primary: p.primary, secondary: p.secondary, published: p.published, updated: p.updated })),
}, null, 2), 'utf8');

// 4. 关键词地图（按 URL）
const kwByUrl = new Map();
for (const r of csvRows.slice(1)) {
  if (!kwByUrl.has(r[3])) kwByUrl.set(r[3], []);
  kwByUrl.get(r[3]).push(r);
}
const nonBrand = pages.filter((p) => p.type !== 'provider');
let md = `# SEO-KEYWORD-MAP · 白马机场关键词唯一主要 URL 地图\n\n> 由 \`scripts/gen-seo-files.mjs\` 依据 \`seo/registry.mjs\` 与 \`seo/keywords.mjs\` 自动生成，请勿手改。\n> 搜索量、竞争度与排名数据：**无**（未接入 Bing 站长平台，不做估算）。竞争风险为编辑判断。\n\n`;
md += `## 一、核心关键词归属（White Horse Keyword Authority System）\n\n| 目标 URL | 页面 H1 | 主关键词（唯一归属） | 辅助关键词 | 矩阵中指向本页的关键词数 |\n| --- | --- | --- | --- | --- |\n`;
for (const p of nonBrand) md += `| \`${p.url}\` | ${p.h1} | ${p.primary.join('、')} | ${p.secondary.join('、') || '—'} | ${(kwByUrl.get(p.url) || []).length} |\n`;
md += `\n## 二、品牌档案（每个品牌页只主攻本品牌词，不主攻“机场推荐”）\n\n| URL | 主关键词 | 辅助关键词 |\n| --- | --- | --- |\n`;
for (const p of pages.filter((x) => x.type === 'provider')) md += `| \`${p.url}\` | ${p.primary.join('、')} | ${p.secondary.join('、')} |\n`;
md += `\n## 三、主题簇统计\n\n| 主题簇 | 关键词数 | 指向的 URL 数 |\n| --- | --- | --- |\n`;
for (const c of clusters) md += `| ${c.name} | ${c.rows.length} | ${new Set(c.rows.map((r) => r[2])).size} |\n`;
md += `| **合计** | **${total}** | ${kwByUrl.size} |\n\n## 四、使用规则\n\n1. 新增页面前，先在 \`seo/registry.mjs\` 登记，并确认主关键词没有被其他 URL 占用（脚本会自动检查）。\n2. 搜索意图相同的选题并入已有专题，不另建竞争 URL（见 \`ARTICLE_PLAN\` 中 status=merged 的条目）。\n3. 筛选、排序参数不生成新的可索引 URL。\n4. 不为单个关键词建立低价值页面；矩阵中的关键词都指向已有页面。\n`;
fs.writeFileSync(path.join(DOCS, 'SEO-KEYWORD-MAP.md'), md, 'utf8');

console.log(`[gen-seo-files] ${pages.length} 个 URL，${total} 个关键词，${Object.keys(ANCHORS).length} 条主要锚文本 → docs/`);
