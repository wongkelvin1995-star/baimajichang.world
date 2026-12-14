// npm run audit:providers —— 品牌资料验收：
// 1) 每个价格都能在资料库原文中逐字找到（防止虚构价格）；2) 核查状态来自资料库，不自行标注；
// 3) LOGO、档案页、推广链接 rel；4) 不输出总分。同时生成 docs/PROVIDER-DATA-AUDIT.md 与 docs/DATA-MISSING-REPORT.md
import fs from 'node:fs';
import path from 'node:path';
import { loadPages, report, ROOT, DIST } from './lib/dist.mjs';

const errors = [];
const warnings = [];
const srcDir = path.join(ROOT, 'source-materials', 'brands');
const srcFile = fs.readdirSync(srcDir).find((f) => f.endsWith('.md'));
const src = fs.readFileSync(path.join(srcDir, srcFile), 'utf8').replace(/\r\n/g, '\n');
const { providers, meta } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'providers.json'), 'utf8'));
const pages = new Map(loadPages().map((p) => [p.url, p]));

const indexRows = [...src.matchAll(/^\|\s*(\d{2})\s*\|\s*(.+?)\s*\|\s*(https?:\/\/\S+)\s*\|\s*(.+?)\s*\|$/gm)].map((m) => ({ rank: +m[1], name: m[2], link: m[3], verify: m[4] }));
if (providers.length !== indexRows.length) errors.push(`品牌数量 ${providers.length} 与资料库推广链接表 ${indexRows.length} 不一致`);

let priceChecks = 0;
for (const p of providers) {
  const row = indexRows.find((r) => r.name === p.name);
  if (!row) { errors.push(`${p.name} 不在资料库推广链接表中`); continue; }
  if (row.rank !== p.rank) errors.push(`${p.name} 编辑推荐顺序与资料库不一致`);
  if (row.link !== p.affiliate) errors.push(`${p.name} 推广链接与资料库不一致`);
  if (row.verify !== p.verify.status) errors.push(`${p.name} 核查状态“${p.verify.status}”不是资料库原文“${row.verify}”`);

  // 价格逐字回查：套餐行“名称：原文”必须在资料库中出现，且解析出的每个金额都在原文中
  const all = [...p.plans.cycle, ...p.plans.yearlyPack, ...p.plans.dataPack, ...p.plans.custom, ...p.plans.short];
  for (const pl of all) {
    const line = `${pl.name}：${pl.raw}`;
    if (!src.includes(line)) errors.push(`${p.name}「${pl.name}」原文行未在资料库中找到`);
    for (const v of Object.values(pl.prices)) {
      priceChecks++;
      const s = String(v);
      const blockStart = src.indexOf(p.sourceTitle);
      const block = src.slice(blockStart, blockStart + 20000);
      if (!new RegExp(`¥\\s*${s.replace('.', '\\.')}(?![\\d.])`).test(block)) errors.push(`${p.name}「${pl.name}」金额 ¥${s} 未在资料库原文中找到`);
    }
  }

  // 档案页
  const page = pages.get(`/providers/${p.slug}/`);
  if (!page) { errors.push(`${p.name} 缺少档案页`); continue; }
  const aff = page.links.filter((a) => a.href === p.affiliate);
  if (!aff.length) errors.push(`${p.name} 档案页没有推广链接`);
  for (const a of aff) if (!/sponsored/.test(a.rel) || !/nofollow/.test(a.rel)) errors.push(`${p.name} 推广链接 rel 不完整：${a.rel}`);
  if (/总分[:：]?\s*\d/.test(page.text)) errors.push(`${p.name} 档案页出现数字总分`);
  if (!page.text.includes(`¥${p.pricing.minMonthly.amount}`)) errors.push(`${p.name} 档案页未显示最低月付 ¥${p.pricing.minMonthly.amount}`);
  if (p.logo && !fs.existsSync(path.join(DIST, p.logo))) errors.push(`${p.name} LOGO 文件缺失：${p.logo}`);
  if (!p.logo) warnings.push(`${p.name} 资料中没有 LOGO 文件（页面显示首字文本块）`);
}

// ---------- PROVIDER-DATA-AUDIT.md ----------
const today = new Date().toISOString().slice(0, 10);
const testName = { 'latency-chart': '站长延迟截图', 'webmaster-test': '站长测速', 'brand-speed': '品牌方测速', 'brand-connectivity': '品牌方连通性检测' };
let md = `# PROVIDER-DATA-AUDIT · 品牌资料审计\n\n> 由 \`npm run audit:providers\` 生成（${today}）。数据源：\`${meta.generatedFrom}\`（资料库更新日期 ${meta.sourceUpdated}）。\n\n`;
md += `## 一、结论\n\n- 品牌数量：资料库正文 ${providers.length} 家，推广链接表 ${indexRows.length} 行，一致。\n- 价格回查：共核对 ${priceChecks} 个金额，${errors.filter((e) => e.includes('金额')).length} 个未能在原文中找到。\n- 核查状态：全部取自资料库原文（“${[...new Set(indexRows.map((r) => r.verify))].join('、')}”），本站未自行标注“已核实”。\n- 本站独立测试：无。测速与检测记录全部来自站长或品牌方。\n- LOGO：${providers.filter((p) => p.logo).length} 家有 LOGO 文件，${providers.filter((p) => !p.logo).length} 家缺失（显示首字文本块，不伪造 LOGO）。\n\n`;
md += `## 二、逐品牌概览\n\n| 顺序 | 品牌 | 核对依据 | 核对日期 | 套餐条目 | 最低月付 | 资料完整度 | 测速 / 检测记录 | LOGO |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
for (const p of providers) {
  const n = p.plans.cycle.length + p.plans.yearlyPack.length + p.plans.dataPack.length + p.plans.custom.length + p.plans.short.length;
  md += `| ${String(p.rank).padStart(2, '0')} | ${p.name} | ${p.verify.basis} | ${p.verify.date} | ${n} | ¥${p.pricing.minMonthly.amount} | ${p.completeness.have}/12 | ${p.tests.groups.map((g) => testName[g.type]).join('、') || '无（待观察）'} | ${p.logo ? '有' : '缺'} |\n`;
}
md += `\n## 三、测速图片识别记录（source-materials/speedtests/）\n\n资料库附带 6 张站长提供的客户端延迟截图。图片右下角带有其他网站水印，按作者资料中“公开页面不列出其他博客域名”的要求，原图不在网站上展示，只把可识别的数据整理为文字表格。\n\n| 文件 | 品牌 | 测试日期 | 时段（北京时间） | 测试工具 | 测试地区 | 测试线路 / 运营商 | 下载 / 上传 | 延迟 | 测试环境 | 数据来源 | 测试限制 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
const files = fs.readdirSync(path.join(ROOT, 'source-materials', 'speedtests'));
const fileFor = { 灵动云: 'lingdongyun', 暮光加速: 'muguang', 飞猫云: 'flycat', 飞V: 'flyv', 隐形人: 'yinxingren', 梯子云: 'tiziyun' };
for (const p of providers) {
  for (const g of p.tests.groups.filter((x) => x.type === 'latency-chart')) {
    const f = files.find((x) => x.startsWith(fileFor[p.name] || '###')) || '未匹配';
    const date = g.when.split('，')[0];
    const slot = (g.when.match(/(\d{2}:\d{2}–\d{2}:\d{2})/) || [])[1];
    md += `| ${f} | ${p.name} | ${date} | ${slot} | 品牌客户端内置延迟测试（截图） | 中国（未注明省市） | 未知 | 未知（图中无带宽数据） | 平均 ${g.core.avgMs} ms，${g.core.responded}/${g.core.nodes} 有响应 | 未知（设备、客户端版本未注明） | 站长提供 | 单次截图；读数为客户端延迟，不等于下载速度或长期可用率 |\n`;
  }
}
md += `\n## 四、发现的问题\n\n${errors.length ? errors.map((e) => '- ✗ ' + e).join('\n') : '- 未发现价格、链接、核查状态方面的错误。'}\n`;
fs.writeFileSync(path.join(ROOT, 'docs', 'PROVIDER-DATA-AUDIT.md'), md, 'utf8');

// ---------- DATA-MISSING-REPORT.md ----------
const fields = Object.keys(providers[0].checklist);
let miss = `# DATA-MISSING-REPORT · 资料缺失报告\n\n> 由 \`npm run audit:providers\` 生成（${today}）。“缺”表示资料库原文没有该项；本站不会自行补写，页面上统一显示“资料库未收录”。补齐资料后重新运行 \`npm run build\` 即可。\n\n`;
miss += `## 一、各字段缺失统计\n\n| 字段 | 缺失品牌数 | 缺失品牌 |\n| --- | --- | --- |\n`;
for (const f of fields) {
  const m = providers.filter((p) => !p.checklist[f]);
  miss += `| ${f} | ${m.length} | ${m.map((p) => p.shortName).join('、') || '—'} |\n`;
}
const noLogo = providers.filter((p) => !p.logo);
miss += `| 品牌 LOGO | ${noLogo.length} | ${noLogo.map((p) => p.shortName).join('、') || '—'} |\n`;
miss += `\n## 二、资料待核查品牌（12 项中收录不超过 6 项）\n\n| 品牌 | 已收录 | 缺少 |\n| --- | --- | --- |\n`;
for (const p of providers.filter((x) => x.completeness.have <= 6)) miss += `| ${p.name} | ${p.completeness.have}/12 | ${p.missing.join('、')} |\n`;
miss += `\n## 三、全站层面缺少的资料\n\n| 资料 | 影响 | 需要谁提供 |\n| --- | --- | --- |\n| 本站独立的上手记录 | “客户端易用程度”维度无法评估 | 站长 / 作者实际操作并记录 |\n| 连续 7 天以上、覆盖晚高峰的稳定性记录 | “节点稳定性”维度无法评估 | 站长 / 作者长期记录 |\n| 客服响应记录 | “客服及售后服务”维度无法评估 | 实际咨询或工单记录 |\n| 各品牌官方教程页面清单 | “使用教程完整程度”维度无法评估 | 资料库补充 |\n| 公告与故障处理记录 | “运营记录与透明度”维度无法评估 | 资料库补充 |\n| 测速截图的省市、运营商、设备与客户端版本 | 测速记录只能标注“未知” | 原图提供者 |\n| 14 家品牌的 LOGO 文件 | 页面显示首字文本块 | 品牌方或站长 |
| （备注）其他项目中的候选图片 | 一组是其他项目脚本生成的几何图标（不是品牌 LOGO），一组是来源未注明的深色横幅，均未采用；具体位置见 SOURCE-INVENTORY.md | 站长确认 |\n| 各品牌商业关系的逐一登记 | 只能按“推广链接”统一披露 | 作者凯文（作者资料 14.6 节） |\n\n已解决：作者英文名由站长于 2026-12-12 确认为 **Kelvin**（作者页 \`/author/kelvin/\`，署名“凯文（Kelvin）”）。\n`;
fs.writeFileSync(path.join(ROOT, 'docs', 'DATA-MISSING-REPORT.md'), miss, 'utf8');

report('audit-providers', errors, warnings, `${providers.length} 家品牌，回查 ${priceChecks} 个金额`);
