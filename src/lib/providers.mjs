// 品牌资料读取与新手分类（规则全部写在这里，页面与验收脚本共用）
import fs from 'node:fs';
import path from 'node:path';
import { evaluate } from './scoring.mjs';

// 以项目根目录定位（打包后 import.meta.url 不再指向源码位置）
const FILE = path.join(process.cwd(), 'src', 'data', 'providers.json');

export const CATEGORIES = [
  { id: 'editorPick', name: '新手编辑首选', rule: '编辑推荐顺序第 1 位（顺序由站长提供，含推广关系，不是测试排名）。' },
  { id: 'pending', name: '资料待核查', rule: '12 项新手关键资料中，资料库收录不超过 6 项。' },
  { id: 'stabilityData', name: '稳定性资料精选', rule: '资料库中有站长提供的节点延迟图记录（单次测试，不代表长期稳定性）。' },
  { id: 'supportData', name: '客服资料精选', rule: '资料库同时记录了至少两种客服渠道、客服时间，且写明可以申请或咨询退款。教程资料暂未收录。' },
  { id: 'clientEasy', name: '客户端易用精选', rule: '资料库记录 Windows、macOS、Android、iOS 四个平台都有专属客户端，且 iOS 不需要借助第三方应用 Nextin。' },
  { id: 'shortTerm', name: '短周期套餐精选', rule: '资料库列出月付 ¥15 以内的低价档位，或按天、按周付费的套餐，适合小额试用。' },
  { id: 'lowBudget', name: '低预算精选', rule: '最低月付金额不超过 ¥20。' },
  { id: 'general', name: '常规收录', rule: '资料齐全度一般，未归入以上类别。' },
];
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// 面向新手的类别介绍（首页推荐榜与 README 共用）
export const CATEGORY_INTRO = {
  editorPick: '编辑推荐顺序第 1 位，也是资料库中新手关键资料最完整的一家。第一次挑选时，可以先从这里了解。',
  stabilityData: '资料库收录了站长提供的节点延迟截图。截图只代表某一个时段，但可以先看看测试时段与节点响应情况。',
  supportData: '客服渠道、服务时间与退款说明写得比较清楚，适合在意售后、担心出了问题找不到人的新手。',
  clientEasy: 'Windows、macOS、Android、iOS 都有专属客户端，iPhone 也不用借助第三方应用，登录即可连接。',
  shortTerm: '有月付 ¥15 以内的档位或按天、按周付费的套餐，适合先花小钱试一试。',
  lowBudget: '最低月付不超过 ¥20，预算有限时可以先从这里看起。',
  general: '资料齐全，但没有进入以上类别的品牌。',
};

// 适合人群：取资料库“适合人群”字段的前 4 项（品牌说明）
export function audienceOf(x) {
  const parts = clean(x.audience || '').split(/[、，,；;]/).map((s) => s.trim()).filter(Boolean);
  return parts.length ? parts.slice(0, 4).join('、') + (parts.length > 4 ? ' 等' : '') : '资料库未收录';
}

function tagsOf(p) {
  const tags = [];
  if (p.rank === 1) tags.push('editorPick');
  if (p.completeness.have <= 6) tags.push('pending');
  if (p.tests.groups.some((g) => g.type === 'latency-chart')) tags.push('stabilityData');
  const channels = p.support.channels ? p.support.channels.split('、').length : 0;
  if (channels >= 2 && p.support.hours && ['supported', 'ask'].includes(p.support.refundClass)) tags.push('supportData');
  const pf = p.client.platforms;
  if (['Windows', 'macOS', 'Android', 'iOS'].every((x) => pf.includes(x)) && p.client.viaNextin === false) tags.push('clientEasy');
  if (p.pricing.hasShort || p.pricing.hasTrialPack) tags.push('shortTerm');
  if (p.pricing.minMonthly && p.pricing.minMonthly.amount <= 20) tags.push('lowBudget');
  if (!tags.length) tags.push('general');
  return tags;
}

const REFUND_LABEL = {
  supported: '资料写明可申请退款（有条件）',
  ask: '需联系客服，按订单处理',
  partial: '部分商品不支持退款',
  no: '资料写明不退款',
  undisclosed: '退款条款未公开',
};

// 从资料中归纳“新手优点 / 使用限制”：每一条都对应资料库里的一个事实字段
function prosCons(p) {
  const pros = [];
  const cons = [];
  const pf = p.client.platforms;
  if (pf.length >= 4) pros.push(`专属客户端覆盖 ${pf.join('、')}，账号登录即可连接`);
  else if (p.client.usage) pros.push('资料写明有专属客户端，账号登录即可连接');
  if (p.pricing.hasShort) pros.push(`有按天 / 按周套餐，最低 ¥${p.pricing.threshold.amount}/${p.pricing.threshold.unit}`);
  else if (p.pricing.hasTrialPack) pros.push(`有月付 ¥${p.pricing.minMonthly.amount} 的低价档位（${p.pricing.minMonthly.gb} GB），可小额试用`);
  else if (p.pricing.minMonthly.amount <= 20) pros.push(`月付 ¥${p.pricing.minMonthly.amount} 起，购买门槛较低`);
  if (p.client.deviceLimited === false) pros.push('周期套餐不限同时在线设备数');
  if (p.support.refundClass === 'supported') pros.push('资料写明可以申请退款（有条件）');
  if (p.tests.groups.some((g) => g.type === 'latency-chart')) pros.push('有站长提供的节点延迟图记录可供参考');
  if (p.network.rate && /1x/.test(p.network.rate)) pros.push('节点统一 1x 倍率，流量消耗容易估算');

  if (p.client.viaNextin) cons.push('iOS 需通过第三方应用 Nextin 登录，比其他平台多一步');
  if (!p.client.systems) cons.push('资料库未列出支持的系统版本');
  if (p.client.subscriptionHidden !== null) cons.push('第三方客户端的订阅链接需联系客服获取，用户中心不直接显示');
  if (p.client.deviceLimited) cons.push('部分套餐限制同时在线设备数');
  if (p.support.refundClass === 'no') cons.push('资料写明不支持退款，首次购买宜选最短周期');
  if (p.support.refundClass === 'undisclosed' || p.support.refundClass === null) cons.push('退款条款未公开或资料库未收录');
  if (p.support.refundClass === 'partial') cons.push('部分商品不支持退款');
  if (!p.support.channels) cons.push('资料库未收录客服渠道');
  if (p.tests.status === 'none') cons.push('暂无测速或检测记录');
  if (p.coupon.limit) cons.push(`优惠码有使用限制：${p.coupon.limit}`);
  if (p.founded && /2026/.test(p.founded)) cons.push(`成立于 ${p.founded}，运营记录较短`);
  if (!p.founded) cons.push('资料库未记录成立时间');
  return { pros, cons };
}

let cache = null;
export function getProviders() {
  if (cache) return cache;
  const { providers, meta } = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  cache = providers.map((p) => {
    const tags = tagsOf(p);
    const { pros, cons } = prosCons(p);
    return {
      ...p,
      url: `/providers/${p.slug}/`,
      tags,
      tagNames: tags.map((t) => CAT[t].name),
      primaryTag: CAT[tags[0]],
      refundLabel: p.support.refundClass ? REFUND_LABEL[p.support.refundClass] : '资料库未收录',
      pros,
      cons,
      evaluation: evaluate(p),
    };
  });
  cache.meta = meta;
  return cache;
}
export const getMeta = () => getProviders().meta;
export const bySlug = (slug) => getProviders().find((p) => p.slug === slug);
export const byTag = (tag) => getProviders().filter((p) => p.tags.includes(tag));

// 展示用文字清洗：资料库原文中的“实测”指站长或品牌方提供的测试，并非本站测试，展示时改用中性说法。
export function clean(t) {
  if (t == null) return t;
  return String(t)
    .replace(/站长实测/g, '站长提供的测试')
    .replace(/以实测为准/g, '以实际使用为准')
    .replace(/实测图/g, '测试图')
    .replace(/实测/g, '测试');
}

// 新手表格中的“网络稳定性资料”摘要（只描述资料是否存在与其范围，不作好坏判断）
export function stabilitySummary(p) {
  const out = [];
  for (const g of p.tests.groups) {
    if (g.type === 'latency-chart' && g.core) {
      const slot = (g.when.match(/(\d{2}:\d{2}–\d{2}:\d{2})/) || [])[1] || '';
      out.push(`站长提供延迟图（${slot}，${g.core.responded}/${g.core.nodes} 节点有响应）`);
    } else if (g.type === 'webmaster-test') out.push(`站长提供测速（${g.when.split('（')[0].split(' ')[0]}）`);
    else if (g.type === 'brand-speed') out.push(`品牌方提供测速（${g.when.split(' ')[0]}）`);
    else if (g.type === 'brand-connectivity') out.push(`品牌方连通性检测（${g.when.split(' ')[0]}）`);
  }
  return out.length ? [...new Set(out)].join('；') : '暂无测速或检测记录';
}
export function supportSummary(p) {
  const s = p.support;
  const parts = [];
  parts.push(s.channels ? `客服：${s.channels}` : '客服渠道未收录');
  if (s.hours) parts.push(`时间：${s.hours}`);
  parts.push('教程资料未收录');
  return parts.join('；');
}
export function subscriptionSummary(p) {
  const t = p.client.subscription;
  if (!t) return '资料库未收录';
  if (p.client.subscriptionHidden) return '需联系客服获取订阅链接（用户中心不直接显示）';
  if (/购买套餐后联系客服/.test(t)) return '购买套餐后联系客服开通';
  return clean(t);
}
export function clientSummary(p) {
  if (!p.client.usage) return '资料库未收录';
  return p.client.viaNextin ? '有（iOS 通过 Nextin 登录）' : '有，账号登录即可连接';
}

export const yuan = (n) => (n == null ? '—' : `¥${Number.isInteger(n) ? n : String(n)}`);
export const gbText = (gb) => (gb == null ? '未注明' : gb >= 1000 && gb % 100 === 0 ? `${gb} GB` : `${gb} GB`);

export const BUCKETS = [
  { id: 'lt10', name: '每月 10 元以内', test: (v) => v <= 10 },
  { id: '10-20', name: '每月 10–20 元', test: (v) => v > 10 && v <= 20 },
  { id: '20-50', name: '每月 20–50 元', test: (v) => v > 20 && v <= 50 },
  { id: 'gt50', name: '每月 50 元以上', test: (v) => v > 50 },
];

// 全部“按月计价”的套餐（周期套餐中有月付价的档位）
export function monthlyPlans() {
  const rows = [];
  for (const p of getProviders()) {
    for (const pl of p.plans.cycle) {
      if (pl.prices.monthly == null) continue;
      rows.push({
        provider: p, plan: pl, monthly: pl.prices.monthly, gb: pl.gb,
        perGb: pl.gb ? Math.round((pl.prices.monthly / pl.gb) * 1000) / 1000 : null,
        yearlyPerMonth: pl.prices.yearly != null ? Math.round((pl.prices.yearly / 12) * 100) / 100 : null,
      });
    }
  }
  return rows;
}
// 年付小包（一次付全年，折算到每月）
export function yearlyPacks() {
  const rows = [];
  for (const p of getProviders()) {
    for (const pl of p.plans.yearlyPack) {
      if (pl.prices.yearly == null) continue;
      rows.push({
        provider: p, plan: pl, yearly: pl.prices.yearly, gb: pl.gb,
        perMonth: Math.round((pl.prices.yearly / 12) * 100) / 100,
        perGb: pl.gb ? Math.round((pl.prices.yearly / (pl.gb * 12)) * 1000) / 1000 : null,
      });
    }
  }
  return rows;
}
// 一次性流量包
export function dataPacks() {
  const rows = [];
  for (const p of getProviders()) {
    for (const pl of p.plans.dataPack) {
      if (pl.prices.oneTime == null || !pl.gb) continue;
      rows.push({ provider: p, plan: pl, price: pl.prices.oneTime, gb: pl.gb, perGb: Math.round((pl.prices.oneTime / pl.gb) * 1000) / 1000, label: p.plans.dataPackLabel });
    }
  }
  return rows;
}
