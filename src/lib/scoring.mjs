// White Horse Beginner Selection System —— 白马新手友好度评价（100 分制内部研究框架）
// 规则：每个维度必须能指向具体证据；证据不足的维度显示“待评估”，不估分、不取平均、不参照同类推算。
// 六个维度没有全部评估时，总分一律显示“暂无总分”。本文件同时被页面与验收脚本引用。

export const DIMENSIONS = [
  {
    id: 'client', name: '客户端易用程度', max: 25,
    evidence: '本站完成“下载安装 → 登录 → 连接 → 切换节点”的上手记录（含设备、系统版本与日期），并核对各平台客户端的获取方式。',
    available: '资料库记录的支持系统、登录方式、第三方订阅获取条件（品牌资料）。',
    assessable: false,
    reason: '目前没有本站的上手记录，只有品牌资料，因此不评分。',
  },
  {
    id: 'stability', name: '节点稳定性', max: 20,
    evidence: '同一网络环境下至少连续 7 天、覆盖晚高峰（20:00–23:00）的连接与延迟记录，注明地区、运营商与客户端版本。',
    available: '部分品牌有站长或品牌方提供的单次延迟图、测速记录。',
    assessable: false,
    reason: '现有记录都是单次测试，且不是本站独立完成，不能代表长期稳定性，因此不评分。',
  },
  {
    id: 'price', name: '套餐价格与购买门槛', max: 20,
    evidence: '已核对的套餐价格、流量、付款周期与套餐形态（资料库 2026-12-09）。',
    available: '34 家品牌均有价格资料。',
    assessable: true,
    reason: '价格属于可直接核对的公开资料，可以单独评估。',
  },
  {
    id: 'support', name: '客服及售后服务', max: 15,
    evidence: '客服渠道、服务时间、退款条款原文，以及至少一次真实咨询或工单的响应记录。',
    available: '资料库记录的客服渠道、服务时间与退款说明（部分品牌缺失）。',
    assessable: false,
    reason: '没有响应记录，无法判断服务质量，因此不评分；页面只列出已有的渠道与条款资料。',
  },
  {
    id: 'tutorial', name: '使用教程完整程度', max: 10,
    evidence: '品牌官方教程页面的清单（安装、登录、订阅导入、常见故障），并逐项确认可访问。',
    available: '资料库未收录各品牌的教程页面。',
    assessable: false,
    reason: '缺少资料，因此不评分。',
  },
  {
    id: 'operation', name: '运营记录与透明度', max: 10,
    evidence: '成立时间、公告与故障处理记录、条款变更记录、官网信息完整度。',
    available: '部分品牌有成立时间；公告与故障记录未收录。',
    assessable: false,
    reason: '运营记录不完整，因此不评分；页面只列出成立时间与资料完整度。',
  },
];

// 价格维度的计算规则（满分 20）。阈值是本站自定的研究口径，不代表行业标准。
export const PRICE_RULES = [
  {
    id: 'minMonthly', name: '最低月付金额', max: 8,
    rule: '≤¥15 得 8 分；≤¥20 得 7 分；≤¥25 得 6 分；≤¥30 得 4 分；高于 ¥30 得 2 分；没有月付得 0 分。',
  },
  {
    id: 'perGb', name: '常规入门档每 GB 成本（月付价 ÷ 每月流量）', max: 6,
    rule: '≤¥0.15 得 6 分；≤¥0.18 得 5 分；≤¥0.21 得 4 分；≤¥0.25 得 3 分；高于 ¥0.25 得 1 分；流量未知得 0 分。',
  },
  {
    id: 'forms', name: '付款周期与套餐形态', max: 6,
    rule: '常规套餐有月付 +1；有季付或半年付 +1；有年付 +1；有不限时或一次性流量包 +1；有月付 ¥15 以内的档位或按天 / 按周套餐 +2。',
  },
];

export function priceScore(p) {
  const pr = p.pricing;
  const parts = [];
  const m = pr.minMonthly?.amount;
  let s1 = 0;
  if (m != null) s1 = m <= 15 ? 8 : m <= 20 ? 7 : m <= 25 ? 6 : m <= 30 ? 4 : 2;
  parts.push({ id: 'minMonthly', score: s1, basis: m != null ? `最低月付 ¥${m}（${pr.minMonthly.plan}）` : '资料库未列月付价格' });

  const g = pr.entry?.perGbMonthly;
  let s2 = 0;
  if (g != null) s2 = g <= 0.15 ? 6 : g <= 0.18 ? 5 : g <= 0.21 ? 4 : g <= 0.25 ? 3 : 1;
  parts.push({ id: 'perGb', score: s2, basis: g != null ? `${pr.entry.plan}：¥${pr.entry.monthly} ÷ ${pr.entry.gb} GB ≈ ¥${g}/GB` : '入门档流量未知' });

  let s3 = 0;
  const forms = [];
  if (m != null) { s3 += 1; forms.push('月付'); }
  if (pr.hasQuarterly || pr.hasHalfYear) { s3 += 1; forms.push('季付或半年付'); }
  if (pr.hasYearly) { s3 += 1; forms.push('年付'); }
  if (pr.hasDataPack) { s3 += 1; forms.push('流量包'); }
  if (pr.hasShort || pr.hasTrialPack) { s3 += 2; forms.push('低价试用形态'); }
  parts.push({ id: 'forms', score: s3, basis: forms.length ? `资料库列出：${forms.join('、')}` : '资料不足' });

  return { score: s1 + s2 + s3, max: 20, parts };
}

export function evaluate(p) {
  const price = priceScore(p);
  return {
    total: null, // 六个维度未全部评估：暂无总分
    totalLabel: '暂无总分',
    dimensions: DIMENSIONS.map((d) => (d.id === 'price' ? { ...d, status: '已评估', score: price.score, parts: price.parts } : { ...d, status: '待评估', score: null })),
    price,
  };
}
