// 读取 source-materials/brands 下的机场资料库 MD，解析为 src/data/providers.json。
// 原则：只解析原文已有的事实，不补写、不推测；原文缺失的字段输出 null，并记入 missing。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'source-materials', 'brands');
const OUT = path.join(ROOT, 'src', 'data', 'providers.json');
const LOGO_DIR = path.join(ROOT, 'public', 'images', 'brands');

// 品牌 → URL slug 与 LOGO 文件名（LOGO 仅登记项目内真实存在的文件）
const SLUGS = {
  灵动云: ['lingdongyun', 'lingdongyun'], 暮光加速: ['muguang', 'muguang'], 微风网络: ['weifeng', 'weifeng'],
  飞猫云: ['feimaoyun', 'flycat'], 大佬云: ['dalaoyun', 'dalaoyun'], 飞V: ['flyv', 'flyv'],
  浪网: ['langwang', 'langwang'], 隐形人: ['yinxingren', 'yinxingren'], 梯子云: ['tiziyun', 'tiziyun'],
  无忧连接: ['wuyou', 'wuyou'], Firefly: ['firefly', 'firefly'], 全球云: ['quanqiuyun', 'quanqiuyun'],
  唯兔云: ['weituyun', 'weituyun'], 灵猫网络: ['lingmao', 'lingmao'], 跨界云: ['kuajieyun', 'kuajieyun'],
  闪跃: ['shanyue', 'shanyue'], Sogo云: ['sogoyun', 'sogoyun'], 星岛梦: ['xingdaomeng', 'xingdaomeng'],
  光速云: ['guangsuyun', 'guangsuyun'], 'U1S1（有一说一）': ['u1s1', 'u1s1'], 极连云: ['jilianyun', 'jilianyun'],
  光年梯: ['guangnianti', 'guangnianti'], 宇宙云: ['yuzhouyun', 'yuzhouyun'], 二猫云: ['ermaoyun', 'ermaoyun'],
  一翻云: ['yifanyun', 'yifanyun'], 边缘节点: ['edgenova', 'edgenova'], 可信云: ['kexinyun', 'kexinyun'],
  速界: ['sujie', 'sujie'], 快狸: ['kuaili', 'kuaili'], 榴莲云: ['liulianyun', 'liulianyun'],
  闪电云: ['shandianyun', 'shandianyun'], 环球云: ['huanqiuyun', 'huanqiuyun'], 神行云: ['shenxingyun', 'shenxingyun'],
  云界云: ['yunjieyun', 'yunjieyun'],
};

const srcFile = fs.existsSync(SRC_DIR) ? fs.readdirSync(SRC_DIR).find((f) => f.endsWith('.md')) : null;
if (!srcFile) {
  // 资料库原文属于内部资料，不提交到代码仓库；在 Cloudflare 等构建环境中沿用已提交的解析结果
  if (fs.existsSync(OUT)) {
    console.log('[import-providers] 未找到资料库原文，沿用已提交的 src/data/providers.json');
    process.exit(0);
  }
  console.error('未找到品牌资料 MD，也没有 src/data/providers.json：', SRC_DIR);
  process.exit(1);
}
const raw = fs.readFileSync(path.join(SRC_DIR, srcFile), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
const lines = raw.split('\n');

/* ---------- 基础工具 ---------- */
const num = (s) => Number(String(s).replace(/,/g, ''));
const round = (n, d = 2) => (n == null || Number.isNaN(n) ? null : Math.round(n * 10 ** d) / 10 ** d);

// 在括号外的第一个全角冒号处切分 key / value
function splitKV(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '（' || c === '(') depth++;
    else if (c === '）' || c === ')') depth = Math.max(0, depth - 1);
    else if (c === '：' && depth === 0) return [text.slice(0, i).trim(), text.slice(i + 1).trim()];
  }
  return null;
}
function topKV(text) {
  const kv = splitKV(text);
  if (!kv) return null;
  const bare = kv[0].replace(/（[^）]*）/g, '');
  if (kv[0].length > 26 || /[，。｜；]/.test(bare)) return null;
  return kv;
}

// 把一段原文行解析为节点：h（【】小标题）/ kv / li / ol / table / p
function parseNodes(ls) {
  const nodes = [];
  let i = 0;
  while (i < ls.length) {
    let line = ls[i].replace(/^- 官网: /, '- 官网：');
    if (!line.trim()) { i++; continue; }
    if (/^【[^】]+】/.test(line)) {
      const m = line.match(/^【([^】]+)】\s*(.*)$/);
      nodes.push({ t: 'h', label: m[1], text: m[2] });
      i++; continue;
    }
    if (/^\|/.test(line)) {
      const rows = [];
      while (i < ls.length && /^\|/.test(ls[i])) {
        const cells = ls[i].split('|').slice(1, -1).map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      nodes.push({ t: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }
    if (/^- /.test(line)) {
      const text = line.slice(2).trim();
      const kv = topKV(text);
      const node = kv ? { t: 'kv', k: kv[0], v: kv[1], children: [] } : { t: 'li', text, children: [] };
      i++;
      while (i < ls.length && /^\s{2,}- /.test(ls[i])) {
        const ct = ls[i].replace(/^\s+- /, '').trim();
        const ckv = splitKV(ct);
        node.children.push(ckv ? { k: ckv[0], v: ckv[1] } : { text: ct });
        i++;
      }
      nodes.push(node);
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < ls.length && /^\d+\.\s/.test(ls[i])) {
        const m = ls[i].match(/^(\d+)\.\s+(.*)$/);
        items.push({ n: Number(m[1]), text: m[2].trim() });
        i++;
      }
      nodes.push({ t: 'ol', items });
      continue;
    }
    nodes.push({ t: 'p', text: line.trim() });
    i++;
  }
  return nodes;
}
const kvOf = (nodes, key) => nodes.find((n) => n.t === 'kv' && n.k === key) || null;
const valOf = (nodes, key) => {
  const n = kvOf(nodes, key);
  return n && n.v ? n.v : null;
};
const allOf = (nodes, key) => nodes.filter((n) => n.t === 'kv' && n.k === key).map((n) => n.v);

/* ---------- 顶部推广链接表 ---------- */
const indexRows = [];
for (const l of lines) {
  const m = l.match(/^\|\s*(\d{2})\s*\|\s*(.+?)\s*\|\s*(https?:\/\/\S+)\s*\|\s*(.+?)\s*\|$/);
  if (m) indexRows.push({ rank: Number(m[1]), name: m[2], link: m[3], verify: m[4] });
}

/* ---------- 切分品牌区块 ---------- */
const starts = [];
for (let i = 0; i < lines.length - 1; i++) {
  if (/^={10,}$/.test(lines[i + 1]) && /机场测评/.test(lines[i])) starts.push(i);
}
const appendixAt = lines.findIndex((l) => /^# 宽带节点实测图/.test(l));
const blocks = starts.map((s, idx) => {
  const end = idx + 1 < starts.length ? starts[idx + 1] : appendixAt > -1 ? appendixAt : lines.length;
  return { start: s, lines: lines.slice(s, end) };
});

/* ---------- 套餐解析 ---------- */
const PERIODS = { 月付: 'monthly', 季付: 'quarterly', 半年付: 'halfYear', 年付: 'yearly', 两年付: 'twoYear', 二年付: 'twoYear', 三年付: 'threeYear' };
function stripParens(s) {
  const notes = [];
  let main = '';
  let depth = 0;
  let cur = '';
  for (const c of s) {
    if (c === '（') { if (depth === 0) cur = ''; else cur += c; depth++; continue; }
    if (c === '）') { depth--; if (depth === 0) notes.push(cur); else cur += c; continue; }
    if (depth > 0) cur += c; else main += c;
  }
  return { main: main.trim(), notes };
}
function parsePlan(name, rest, category) {
  const { main, notes } = stripParens(rest);
  const plan = { name, category, gb: null, perMonth: false, prices: {}, note: notes.join('；') || null, raw: rest };
  const tr = main.match(/(\d+(?:\.\d+)?)\s*(GB|TB)(\/月)?/);
  if (tr) {
    plan.gb = tr[2] === 'TB' ? num(tr[1]) * 1000 : num(tr[1]);
    plan.perMonth = Boolean(tr[3]);
  }
  for (const m of main.matchAll(/(半年付|两年付|二年付|三年付|月付|季付|年付)\s*¥\s*([\d.,]+)/g)) plan.prices[PERIODS[m[1]]] = num(m[2]);
  for (const n of notes) for (const m of n.matchAll(/(两年付|二年付|三年付)\s*¥\s*([\d.,]+)/g)) plan.prices[PERIODS[m[1]]] = num(m[2]);
  for (const m of main.matchAll(/¥\s*([\d.,]+)\s*\/\s*(月|年|天|周)/g)) {
    const key = { 月: 'monthly', 年: 'yearly', 天: 'daily', 周: 'weekly' }[m[2]];
    if (plan.prices[key] == null) plan.prices[key] = num(m[1]);
  }
  if (!Object.keys(plan.prices).length) {
    const one = main.match(/¥\s*([\d.,]+)/);
    if (one) plan.prices.oneTime = num(one[1]);
  }
  plan.limitedOpen = /限时开放/.test(rest);
  const dl = rest.match(/限\s*(\d+)\s*台/);
  plan.deviceLimit = dl ? Number(dl[1]) : null;
  return plan;
}
const CATEGORY = [
  [/^周期套餐/, 'cycle'], [/^长周期/, 'long'], [/^年付小包|^年付轻量版/, 'yearlyPack'],
  [/^不限时流量包|^流量包/, 'dataPack'], [/^独享/, 'custom'], [/^短期套餐/, 'short'],
];
function parsePlans(nodes) {
  const out = { cycle: [], yearlyPack: [], dataPack: [], custom: [], short: [], longNotes: [], dataPackLabel: null };
  for (const n of nodes) {
    if (n.t !== 'kv') continue;
    const cat = (CATEGORY.find(([re]) => re.test(n.k)) || [])[1];
    if (!cat) continue;
    if (cat === 'dataPack') out.dataPackLabel = n.k;
    for (const c of n.children) {
      if (cat === 'long') {
        if (c.k && /¥/.test(c.v)) {
          const target = out.cycle.find((p) => p.name === c.k);
          const extra = parsePlan(c.k, c.v, 'cycle');
          if (target) Object.assign(target.prices, extra.prices);
          else out.longNotes.push(`${c.k}：${c.v}`);
        } else out.longNotes.push(c.k ? `${c.k}：${c.v}` : c.text);
        continue;
      }
      if (!c.k) continue;
      out[cat].push(parsePlan(c.k, c.v, cat));
    }
  }
  return out;
}

/* ---------- 测速 / 实测记录解析 ---------- */
const TEST_TYPES = {
  宽带节点实测图: { type: 'latency-chart', source: '站长提供的客户端延迟截图整理' },
  站长实测: { type: 'webmaster-test', source: '站长提供的测速记录' },
  品牌方提供测速: { type: 'brand-speed', source: '品牌方提供的测速数据' },
  品牌方提供连通性检测: { type: 'brand-connectivity', source: '品牌方提供的连通性检测' },
};
function parseTests(nodes) {
  if (nodes.some((n) => n.t === 'p' && /待观察实测中/.test(n.text))) return { status: 'none', groups: [] };
  const groups = [];
  let cur = null;
  let sub = '';
  for (const n of nodes) {
    if (n.t === 'h') {
      const meta = TEST_TYPES[n.label] || { type: 'other', source: n.label };
      cur = { ...meta, label: n.label, when: n.text, items: [], limits: [], table: null, core: null, perNode: [] };
      groups.push(cur);
      sub = '';
      continue;
    }
    if (!cur) continue;
    if (n.t === 'p') { sub = n.text.replace(/：$/, ''); if (/^结论：/.test(n.text)) cur.conclusion = n.text.replace(/^结论：/, ''); continue; }
    if (cur.type === 'latency-chart') {
      if (n.t === 'table') { cur.table = { head: n.head, rows: n.rows }; continue; }
      if (/^读图要点|^适合时段/.test(sub)) continue; // 图片上的营销性解读不收录
      if (/^数据说明/.test(sub)) { if (n.t === 'li') cur.limits.push(n.text); continue; }
      if (/^逐节点延迟/.test(sub)) { if (n.t === 'kv') cur.perNode.push({ k: n.k, v: n.v }); continue; }
      if (/^核心数据/.test(sub) && n.t === 'li') {
        cur.core = cur.core || {};
        const t = n.text;
        const g = (re) => { const m = t.match(re); return m ? num(m[1]) : undefined; };
        const nodesN = g(/节点\s*(\d+)\s*个/); if (nodesN !== undefined) cur.core.nodes = nodesN;
        const resp = g(/响应\s*(\d+)\s*个/); if (resp !== undefined) cur.core.responded = resp;
        const to = t.match(/超时\s*(\d+)\s*个(?:（([^）]+)）)?/); if (to) { cur.core.timeouts = num(to[1]); cur.core.timeoutNodes = to[2] || null; }
        const rate = g(/响应率\s*([\d.]+)%/); if (rate !== undefined) cur.core.responseRate = rate;
        const avg = g(/平均延迟\s*([\d.]+)\s*ms/); if (avg !== undefined) cur.core.avgMs = avg;
        const lo = g(/最低\s*([\d.]+)\s*ms/); if (lo !== undefined) cur.core.minMs = lo;
        const hi = g(/最高\s*([\d.]+)\s*ms/); if (hi !== undefined) cur.core.maxMs = hi;
        continue;
      }
      if (n.t === 'kv' && ['测试时段', '测试地点', '数据来源', '协议', '测试内容', '统计口径', '样本范围'].includes(n.k)) cur.items.push({ k: n.k, v: n.v });
      continue;
    }
    if (n.t === 'kv') cur.items.push({ k: n.k, v: n.v, children: n.children });
    else if (n.t === 'li') cur.items.push({ text: n.text, children: n.children });
  }
  for (const g of groups) {
    if (g.type !== 'brand-speed') continue;
    const tn = g.items.find((it) => it.k === '测试节点');
    g.regionSpeeds = (tn?.children || []).map((c) => {
      const m = `${c.k}：${c.v}`.match(/^(.+?)（(\d+)\s*个节点）：平均速度中位数\s*([\d.,]+)\s*MB\/s（约\s*([\d.,]+)\s*Mbps），TLS 延迟中位数\s*([\d.,]+)\s*ms/);
      return m ? { region: m[1], nodes: num(m[2]), mbs: num(m[3]), mbps: num(m[4]), tlsMs: num(m[5]) } : null;
    }).filter(Boolean);
  }
  return { status: 'recorded', groups };
}

/* ---------- 分类辅助 ---------- */
function refundClass(t) {
  if (!t) return null;
  if (/特殊商品/.test(t)) return 'partial';
  if (/不支持退款|不接受退款|不提供退款/.test(t)) return 'no';
  if (/未公开|未见|未公布|后续公布/.test(t)) return 'undisclosed';
  if (/支持不满意退款|可申请退款与|提供退款/.test(t)) return 'supported';
  return 'ask';
}
function platformsOf(t) {
  if (!t) return [];
  const out = [];
  if (/Windows/i.test(t)) out.push('Windows');
  if (/macOS/i.test(t)) out.push('macOS');
  if (/Android/i.test(t)) out.push('Android');
  if (/iOS/i.test(t)) out.push('iOS');
  if (/Linux/i.test(t)) out.push('Linux');
  if (/路由器|软路由/.test(t)) out.push('路由器');
  return out;
}
function bucketOf(price) {
  if (price == null) return null;
  if (price <= 10) return 'lt10';
  if (price <= 20) return '10-20';
  if (price <= 50) return '20-50';
  return 'gt50';
}

/* ---------- 逐品牌解析 ---------- */
const providers = blocks.map((b, idx) => {
  const bl = b.lines;
  const sourceTitle = bl[0].trim();
  const secIdx = [];
  for (let i = 0; i < bl.length - 1; i++) {
    const m = bl[i].match(/^([一二三四五六七八九十]+)、(.+)$/);
    if (m && /^-{10,}$/.test(bl[i + 1])) secIdx.push({ i, no: m[1], title: m[2] });
  }
  const sections = {};
  secIdx.forEach((s, k) => {
    const end = k + 1 < secIdx.length ? secIdx[k + 1].i : bl.length;
    sections[s.no] = parseNodes(bl.slice(s.i + 2, end));
  });
  const introLines = bl.slice(2, secIdx[0].i).filter((l) => l.trim());
  const introText = introLines.join('\n');
  const verifyLine = introLines.find((l) => /^资料核实：/.test(l)) || '';
  const vm = verifyLine.match(/依据(.+?)，(\d{4}-\d{2}-\d{2})\s*核对/);
  const um = verifyLine.match(/更新日期：(\d{4}-\d{2}-\d{2})/);

  const basic = sections['一'] || [];
  const net = sections['二'] || [];
  const dev = sections['五'] || [];
  const media = sections['六'] || [];
  const coupon = sections['七'] || [];
  const sup = sections['八'] || [];
  const buy = sections['九'] || [];

  const name = valOf(basic, '中文名');
  const idxRow = indexRows.find((r) => r.name === name) || indexRows[idx];
  const [slug, logoBase] = SLUGS[name] || [];
  if (!slug) throw new Error(`品牌缺少 slug 映射：${name}`);
  const logoFile = `${logoBase}.webp`;
  const hasLogo = fs.existsSync(path.join(LOGO_DIR, logoFile));

  // 成立时间：优先取字段；否则只取简介原文中的明确表述
  let founded = valOf(basic, '成立时间');
  let foundedSource = founded ? '基本信息字段' : null;
  if (!founded) {
    const m = introText.match(/成立于\s*(\d{4}\s*年(?:\s*\d+\s*月)?)/) || introText.match(/(\d{4}\s*年\s*\d+\s*月)上线/);
    if (m) { founded = m[1]; foundedSource = '品牌简介原文'; }
  }

  const regionsRaw = valOf(net, '节点地区');
  const nodeCountText = regionsRaw ? (regionsRaw.match(/(\d+\+?)\s*个节点/) || [])[1] || null : null;
  const regionCount = regionsRaw ? (regionsRaw.match(/共\s*(\d+)\s*个地区/) || [])[1] || null : null;
  const regionList = regionsRaw
    ? regionsRaw.split('，')[0].replace(/等$/, '').split('、').map((s) => s.trim()).filter(Boolean)
    : [];
  const perTier = kvOf(net, '线路类型（按套餐档位）');
  const perRegionLines = kvOf(net, '各地区线路类型');
  let lineType = valOf(net, '线路类型');
  if (!lineType && perTier) lineType = perTier.children.map((c) => `${c.k}为${c.v}`).join('；');
  if (!lineType && perRegionLines) lineType = perRegionLines.children.map((c) => `${c.k}：${c.v.replace(/\s*x\d+节点/, '')}`).join('；');
  let perRegion = valOf(net, '各地区节点数');
  if (!perRegion && perRegionLines) {
    perRegion = perRegionLines.children.map((c) => `${c.k} ${(c.v.match(/x(\d+)节点/) || [])[1] || ''}`.trim()).join('、');
  }

  const plans = parsePlans(sections['三'] || []);
  const monthlyPlans = plans.cycle.filter((p) => p.prices.monthly != null && !p.limitedOpen);
  const minMonthlyPlan = monthlyPlans.slice().sort((a, c) => a.prices.monthly - c.prices.monthly || (c.gb || 0) - (a.gb || 0))[0] || null;
  // 常规入门档：周期套餐中第一档（资料库排在首位的常规套餐）
  const entryPlan = plans.cycle.find((p) => p.prices.monthly != null && !p.limitedOpen && !/小包|试用|体验|小套餐/.test(p.name)) || minMonthlyPlan;
  const shortMin = plans.short.slice().sort((a, c) => Object.values(a.prices)[0] - Object.values(c.prices)[0])[0] || null;
  let threshold = null;
  if (shortMin) {
    const [pk, pv] = Object.entries(shortMin.prices)[0];
    threshold = { amount: pv, unit: { daily: '天', weekly: '周', monthly: '月' }[pk] || '', plan: shortMin.name, gb: shortMin.gb };
  }
  if (minMonthlyPlan && (!threshold || minMonthlyPlan.prices.monthly < threshold.amount)) {
    threshold = { amount: minMonthlyPlan.prices.monthly, unit: '月', plan: minMonthlyPlan.name, gb: minMonthlyPlan.gb };
  }
  const yearlyPack = plans.yearlyPack.slice().sort((a, c) => (a.prices.yearly || 1e9) - (c.prices.yearly || 1e9))[0] || null;
  const pricing = {
    minMonthly: minMonthlyPlan ? { amount: minMonthlyPlan.prices.monthly, plan: minMonthlyPlan.name, gb: minMonthlyPlan.gb } : null,
    threshold,
    entry: entryPlan
      ? {
          plan: entryPlan.name,
          gb: entryPlan.gb,
          monthly: entryPlan.prices.monthly,
          yearly: entryPlan.prices.yearly ?? null,
          yearlyPerMonth: entryPlan.prices.yearly != null ? round(entryPlan.prices.yearly / 12) : null,
          perGbMonthly: entryPlan.gb ? round(entryPlan.prices.monthly / entryPlan.gb, 3) : null,
          perGbYearly: entryPlan.gb && entryPlan.prices.yearly != null ? round(entryPlan.prices.yearly / (entryPlan.gb * 12), 3) : null,
        }
      : null,
    yearlyPack: yearlyPack && yearlyPack.prices.yearly != null
      ? {
          plan: yearlyPack.name,
          gb: yearlyPack.gb,
          yearly: yearlyPack.prices.yearly,
          perMonth: round(yearlyPack.prices.yearly / 12),
          perGb: yearlyPack.gb ? round(yearlyPack.prices.yearly / (yearlyPack.gb * 12), 3) : null,
        }
      : null,
    maxMonthlyGb: plans.cycle.reduce((m, p) => Math.max(m, p.perMonth ? p.gb || 0 : 0), 0) || null,
    hasQuarterly: plans.cycle.some((p) => p.prices.quarterly != null),
    hasHalfYear: plans.cycle.some((p) => p.prices.halfYear != null),
    hasYearly: plans.cycle.some((p) => p.prices.yearly != null),
    hasMultiYear: plans.cycle.some((p) => p.prices.twoYear != null || p.prices.threeYear != null),
    hasDataPack: plans.dataPack.length > 0,
    hasShort: plans.short.length > 0,
    hasTrialPack: plans.cycle.some((p) => p.prices.monthly != null && p.prices.monthly <= 15 && !p.limitedOpen),
    bucket: bucketOf(minMonthlyPlan?.prices.monthly),
  };

  const systems = valOf(dev, '支持系统');
  const subscription = valOf(dev, '订阅链接获取');
  const devices = valOf(dev, '设备数');
  const client = {
    devices,
    deviceLimited: devices ? /按套餐限制|限\s*\d/.test(devices) : null,
    systems,
    platforms: platformsOf(systems),
    viaNextin: systems ? /Nextin/.test(systems) : null,
    usage: valOf(dev, '使用方式'),
    clash: valOf(dev, '可导入 Clash'),
    thirdParty: valOf(dev, '第三方客户端'),
    subscription,
    subscriptionHidden: subscription ? /不在用户中心直接显示/.test(subscription) : null,
    download: valOf(dev, '下载渠道'),
    extra: dev.filter((n) => n.t === 'kv' && /电视盒子/.test(n.k)).map((n) => `${n.k}：${n.v}`),
  };

  const refund = valOf(sup, '退款');
  const support = {
    channels: valOf(sup, '客服渠道'),
    hours: valOf(sup, '客服时间'),
    refund,
    refundClass: refundClass(refund),
    trial: valOf(sup, '试用'),
    payment: valOf(sup, '付款方式'),
    paymentNote: valOf(sup, '付款提示'),
    antiFraud: [...allOf(sup, '防骗提醒'), ...sup.filter((n) => n.t === 'li').map((n) => n.text)],
  };

  const tests = parseTests(sections['十'] || []);
  const firstBuy = (buy.find((n) => n.t === 'ol')?.items || []).find((it) => /首次购买/.test(it.text))?.text || null;

  const mediaItems = media.map((n) => (n.t === 'kv' ? { k: n.k, v: n.v, children: n.children } : n.t === 'li' ? { text: n.text, children: n.children } : null)).filter(Boolean);

  // 新手关键资料 12 项：资料库是否收录（只统计“有没有”，不代表质量）
  const checklist = {
    成立时间: Boolean(founded),
    节点地区与数量: Boolean(regionsRaw && nodeCountText),
    各地区节点数: Boolean(perRegion),
    线路类型: Boolean(lineType),
    协议: Boolean(valOf(net, '协议')),
    支持系统: Boolean(systems),
    客服渠道: Boolean(support.channels),
    客服时间: Boolean(support.hours),
    退款政策: Boolean(refund) && support.refundClass !== 'undisclosed',
    试用说明: Boolean(support.trial),
    付款方式: Boolean(support.payment),
    测速或检测记录: tests.status === 'recorded',
  };
  const missing = Object.entries(checklist).filter(([, v]) => !v).map(([k]) => k);
  if (!hasLogo) missing.push('品牌 LOGO');

  return {
    rank: idxRow.rank,
    slug,
    name,
    shortName: name.replace(/（.*）$/, ''),
    english: valOf(basic, '英文名') || valOf(basic, '英文品牌'),
    alias: valOf(basic, '别名'),
    logo: hasLogo ? `/images/brands/${logoFile}` : null,
    affiliate: valOf(basic, '推广链接') || idxRow.link,
    officialSite: valOf(basic, '官网'),
    founded,
    foundedSource,
    positioning: valOf(basic, '品牌定位'),
    advantage: valOf(basic, '最大优势'),
    audience: valOf(basic, '适合人群'),
    sourceTitle,
    verify: { status: idxRow.verify, basis: vm ? vm[1] : null, date: vm ? vm[2] : null, updated: um ? um[1] : null },
    network: {
      regionsRaw,
      regionList,
      regionCount: regionCount ? Number(regionCount) : null,
      nodeCountText,
      perRegion,
      lineType,
      protocol: valOf(net, '协议'),
      rate: valOf(net, '倍率'),
      feature: valOf(net, '线路特点'),
      history: valOf(net, '历史记录'),
      extra: valOf(net, '轻量B版节点'),
    },
    plans,
    pricing,
    trafficRules: (sections['四'] || []).filter((n) => n.t === 'li' || n.t === 'kv').map((n) => (n.t === 'kv' ? `${n.k}：${n.v}` : n.text)),
    client,
    media: mediaItems,
    coupon: {
      code: valOf(coupon, '优惠码'),
      discount: valOf(coupon, '折扣'),
      applies: valOf(coupon, '适用套餐'),
      excludes: valOf(coupon, '不适用'),
      limit: valOf(coupon, '使用限制'),
      stack: valOf(coupon, '叠加'),
    },
    support,
    firstBuy,
    tests,
    checklist,
    completeness: { have: Object.values(checklist).filter(Boolean).length, total: Object.keys(checklist).length },
    missing,
  };
});

// 个别品牌的“最大优势 / 适合人群”在原文中是多段长文而非单行字段：按原文小标题逐条摘录，不新增事实。
const lingdong = providers.find((p) => p.name === '灵动云');
if (lingdong) {
  const bl = blocks[providers.indexOf(lingdong)].lines;
  const sec = bl.slice(bl.findIndex((l) => /^一、基本信息/.test(l)), bl.findIndex((l) => /^二、线路与节点/.test(l)));
  const adv = sec.filter((l) => /^\d+\.\s/.test(l)).map((l) => l.replace(/^\d+\.\s+/, '').trim());
  const aud = sec.filter((l) => /^[①-⑩]\s*/.test(l)).map((l) => l.replace(/^[①-⑩]\s*/, '').trim());
  if (!lingdong.advantage && adv.length) lingdong.advantage = adv.join('；');
  if (!lingdong.audience && aud.length) lingdong.audience = aud.join('、');
}

providers.sort((a, b) => a.rank - b.rank);

const meta = {
  generatedFrom: `source-materials/brands/${srcFile}`,
  sourceUpdated: (raw.match(/更新日期：(\d{4}-\d{2}-\d{2})/) || [])[1] || null,
  count: providers.length,
  indexCount: indexRows.length,
  note: '由 scripts/import-providers.mjs 自动解析；字段为 null 表示资料库原文未提供。',
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ meta, providers }, null, 1), 'utf8');

if (process.argv.includes('--verbose') || !process.env.npm_lifecycle_event) {
  console.log(`已解析 ${providers.length} 家品牌（推广链接表 ${indexRows.length} 行）→ src/data/providers.json`);
  for (const p of providers) {
    const pm = p.pricing.minMonthly;
    console.log(
      `${String(p.rank).padStart(2, '0')} ${p.name.padEnd(10, '　')} 月付最低 ¥${pm?.amount ?? '—'}/${pm?.gb ?? '—'}GB 门槛 ¥${p.pricing.threshold?.amount}/${p.pricing.threshold?.unit} ` +
        `入门年付折月 ${p.pricing.entry?.yearlyPerMonth ?? '—'} 套餐 ${p.plans.cycle.length}+${p.plans.yearlyPack.length}+${p.plans.dataPack.length}+${p.plans.custom.length}+${p.plans.short.length} ` +
        `资料 ${p.completeness.have}/${p.completeness.total} 测试 ${p.tests.groups.map((g) => g.type).join(',') || '无'} LOGO ${p.logo ? '有' : '缺'}`,
    );
  }
} else {
  console.log(`[import-providers] ${providers.length} 家品牌 → src/data/providers.json`);
}
if (providers.length !== indexRows.length) {
  console.error(`品牌数量不一致：正文 ${providers.length}，推广链接表 ${indexRows.length}`);
  process.exit(1);
}
