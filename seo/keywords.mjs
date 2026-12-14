// 300 个候选关键词研究矩阵（10 个主题簇）。
// 字段：[关键词, 搜索意图, 目标 URL, 优先级, 竞争风险]
// - 搜索意图：信息型 / 导航型 / 商业调查型 / 交易型
// - 竞争风险为编辑主观判断（高 / 中 / 低），不是工具数据；本项目未接入任何搜索量或竞争度数据源。
// - “主词 / 辅助词”由脚本按 seo/registry.mjs 中目标 URL 的 primary 字段自动判断。
// - 品牌长尾词由资料库品牌名自动生成（34 个）+ 1 个总入口。
import { loadProviders } from './registry.mjs';

const I = '信息型', N = '导航型', C = '商业调查型';

export const CLUSTERS = [
  {
    name: '新手机场推荐', target: 40, rows: [
      ['新手机场推荐', C, '/', 'P1', '高'], ['机场推荐', C, '/', 'P1', '高'], ['新手最推荐的机场', C, '/', 'P1', '中'], ['白马机场', N, '/', 'P1', '低'],
      ['2026新手机场推荐', C, '/', 'P1', '中'], ['2026机场推荐', C, '/', 'P1', '高'], ['适合新手的机场', C, '/', 'P1', '中'], ['新手机场哪个好', C, '/', 'P2', '中'],
      ['新手用什么机场', C, '/', 'P2', '中'], ['零基础机场推荐', C, '/', 'P2', '低'], ['机场新手入门', I, '/beginner/', 'P1', '中'], ['新手如何选择机场', I, '/beginner/', 'P1', '中'],
      ['新手选购指南', I, '/beginner/', 'P1', '低'], ['第一次买机场', I, '/articles/first-purchase-checklist/', 'P2', '低'], ['机场怎么选', I, '/beginner/', 'P1', '中'], ['机场选购技巧', I, '/beginner/', 'P2', '中'],
      ['机场推荐榜', C, '/', 'P2', '高'], ['新手机场推荐榜', C, '/', 'P2', '中'], ['年度机场推荐', C, '/', 'P2', '中'], ['新手机场排行', C, '/', 'P3', '高'],
      ['好用的机场推荐', C, '/', 'P2', '高'], ['靠谱机场推荐', C, '/', 'P2', '高'], ['新手梯子推荐', C, '/', 'P2', '中'], ['梯子选购指南', C, '/', 'P2', '中'],
      ['新手科学上网工具推荐', C, '/', 'P3', '中'], ['新手友好的机场', C, '/', 'P3', '低'], ['新手机场筛选标准', I, '/methodology/', 'P2', '低'], ['新手友好度', I, '/methodology/', 'P3', '低'],
      ['机场评价方法', I, '/methodology/', 'P3', '低'], ['机场品牌对比', C, '/providers/', 'P2', '中'], ['机场对比表', C, '/providers/', 'P2', '中'], ['低价机场推荐', C, '/topics/cheap/', 'P2', '高'],
      ['便宜机场推荐', C, '/topics/cheap/', 'P2', '高'], ['性价比机场推荐', C, '/topics/value/', 'P2', '高'], ['新手性价比机场', C, '/topics/value/', 'P1', '中'], ['稳定机场推荐', C, '/topics/stable/', 'P2', '高'],
      ['学生机场推荐', C, '/topics/cheap/', 'P3', '中'], ['多设备机场推荐', C, '/clients/', 'P3', '中'], ['iPhone机场推荐', C, '/clients/shadowrocket/', 'P3', '中'], ['机场新手教程', I, '/beginner/', 'P2', '中'],
    ],
  },
  {
    name: '机场基础知识', target: 35, rows: [
      ['什么是机场', I, '/knowledge/airport/', 'P1', '中'], ['机场是什么意思', I, '/knowledge/airport/', 'P1', '中'], ['机场服务', I, '/knowledge/airport/', 'P2', '中'], ['机场是什么', I, '/knowledge/airport/', 'P2', '中'],
      ['新手原创研究文章', N, '/articles/', 'P3', '低'], ['机场和VPN的区别', I, '/articles/airport-vs-vpn/', 'P1', '中'], ['机场与VPN', I, '/articles/airport-vs-vpn/', 'P2', '中'], ['机场VPN区别', I, '/articles/airport-vs-vpn/', 'P2', '中'],
      ['什么是节点', I, '/knowledge/nodes/', 'P1', '中'], ['机场节点', I, '/knowledge/nodes/', 'P2', '中'], ['节点是什么意思', I, '/knowledge/nodes/', 'P2', '中'], ['节点倍率', I, '/knowledge/nodes/', 'P3', '低'],
      ['机场倍率是什么', I, '/knowledge/traffic/', 'P3', '低'], ['机场术语', I, '/articles/glossary/', 'P2', '低'], ['机场名词解释', I, '/articles/glossary/', 'P2', '低'], ['订阅是什么意思', I, '/articles/subscription-link/', 'P3', '低'],
      ['机场订阅', I, '/articles/subscription-link/', 'P2', '中'], ['机场用户中心', I, '/knowledge/airport/', 'P3', '低'], ['机场工单', I, '/articles/refund-evidence/', 'P3', '低'], ['新手知识学院', N, '/knowledge/', 'P2', '低'],
      ['机场知识', I, '/knowledge/', 'P2', '中'], ['机场入门知识', I, '/knowledge/', 'P2', '中'], ['机场套餐页', I, '/articles/read-plan-page/', 'P3', '低'], ['机场套餐怎么看', I, '/articles/read-plan-page/', 'P2', '低'],
      ['机场线路', I, '/knowledge/iepl/', 'P2', '中'], ['机场中转和直连', I, '/articles/glossary/', 'P3', '低'], ['原生IP是什么', I, '/articles/glossary/', 'P3', '中'], ['家宽IP', I, '/knowledge/overseas/', 'P3', '中'],
      ['机场协议', I, '/articles/glossary/', 'P3', '低'], ['VLESS是什么', I, '/articles/glossary/', 'P3', '中'], ['Shadowsocks是什么', I, '/articles/glossary/', 'P3', '中'], ['Trojan协议', I, '/articles/glossary/', 'P3', '中'],
      ['Hysteria2', I, '/articles/glossary/', 'P3', '中'], ['不限设备是什么意思', I, '/clients/', 'P3', '低'], ['机场全局模式', I, '/knowledge/magic/', 'P3', '低'],
    ],
  },
  {
    name: '科学上网', target: 30, rows: [
      ['科学上网', I, '/knowledge/internet/', 'P1', '高'], ['科学上网是什么意思', I, '/knowledge/internet/', 'P1', '中'], ['科学上网知识', I, '/knowledge/internet/', 'P1', '中'], ['科学上网原理', I, '/knowledge/internet/', 'P2', '中'],
      ['科学上网方法', I, '/knowledge/internet/', 'P2', '高'], ['科学上网工具', C, '/knowledge/internet/', 'P2', '高'], ['科学上网入门', I, '/knowledge/internet/', 'P2', '中'], ['科学上网新手', I, '/beginner/', 'P2', '中'],
      ['科学上网教程', I, '/beginner/', 'P2', '高'], ['科学上网合法吗', I, '/knowledge/internet/', 'P2', '中'], ['科学上网安全吗', I, '/security/free-nodes/', 'P3', '中'], ['科学上网和VPN', I, '/articles/airport-vs-vpn/', 'P3', '中'],
      ['科学上网机场', C, '/knowledge/airport/', 'P2', '高'], ['科学上网怎么选', C, '/beginner/', 'P2', '中'], ['科学上网免费', I, '/security/free-nodes/', 'P3', '高'], ['科学上网稳定', C, '/topics/stable/', 'P3', '中'],
      ['科学上网速度慢', I, '/articles/evening-peak/', 'P3', '中'], ['科学上网晚上卡', I, '/articles/evening-peak/', 'P3', '低'], ['科学上网手机', I, '/clients/', 'P3', '中'], ['科学上网iPhone', I, '/clients/shadowrocket/', 'P3', '中'],
      ['科学上网电脑', I, '/clients/', 'P3', '中'], ['科学上网AI', I, '/knowledge/overseas/', 'P3', '中'], ['科学上网学习', I, '/knowledge/internet/', 'P3', '低'], ['科学上网流量', I, '/knowledge/traffic/', 'P3', '低'],
      ['科学上网价格', C, '/pricing/', 'P3', '中'], ['科学上网延迟', I, '/articles/latency-loss-bandwidth/', 'P3', '低'], ['科学上网客户端', I, '/clients/', 'P3', '中'], ['科学上网风险', I, '/security/provider-risk/', 'P3', '低'],
      ['科学上网自建', I, '/knowledge/internet/', 'P3', '中'], ['科学上网俗称', I, '/knowledge/magic/', 'P3', '低'],
    ],
  },
  {
    name: '翻墙出海', target: 25, rows: [
      ['翻墙出海', I, '/knowledge/overseas/', 'P1', '中'], ['翻墙出海知识', I, '/knowledge/overseas/', 'P1', '低'], ['翻墙', I, '/knowledge/internet/', 'P3', '高'], ['翻墙是什么意思', I, '/knowledge/internet/', 'P3', '中'],
      ['出海网络', I, '/knowledge/overseas/', 'P2', '中'], ['跨境办公网络', I, '/knowledge/overseas/', 'P2', '中'], ['跨境电商网络', I, '/knowledge/overseas/', 'P2', '中'], ['海外办公网络', I, '/knowledge/overseas/', 'P3', '中'],
      ['跨境视频会议卡顿', I, '/articles/latency-loss-bandwidth/', 'P3', '低'], ['TikTok网络', I, '/knowledge/overseas/', 'P3', '高'], ['独享IP', I, '/knowledge/overseas/', 'P3', '中'], ['固定IP机场', C, '/knowledge/overseas/', 'P3', '中'],
      ['原生IP机场', C, '/knowledge/overseas/', 'P3', '中'], ['家宽IP机场', C, '/knowledge/overseas/', 'P3', '中'], ['出海IP风控', I, '/knowledge/overseas/', 'P3', '中'], ['翻墙工具', C, '/knowledge/magic/', 'P3', '高'],
      ['翻墙软件', C, '/clients/', 'P3', '高'], ['翻墙免费', I, '/security/free-nodes/', 'P3', '高'], ['翻墙风险', I, '/knowledge/overseas/', 'P3', '中'], ['翻墙合规', I, '/knowledge/internet/', 'P3', '低'],
      ['海外学习网络', I, '/knowledge/overseas/', 'P3', '低'], ['AI工具网络', I, '/knowledge/overseas/', 'P3', '中'], ['海外流媒体节点', I, '/knowledge/nodes/', 'P3', '中'], ['出海专线', I, '/knowledge/iepl/', 'P3', '中'],
      ['翻墙出海新手', I, '/beginner/', 'P3', '低'],
    ],
  },
  {
    name: '魔法梯子', target: 25, rows: [
      ['魔法梯子', I, '/knowledge/magic/', 'P1', '中'], ['魔法梯子百科', I, '/knowledge/magic/', 'P1', '低'], ['梯子是什么', I, '/knowledge/magic/', 'P2', '中'], ['魔法上网', I, '/knowledge/magic/', 'P2', '中'],
      ['魔法是什么意思', I, '/knowledge/magic/', 'P3', '低'], ['梯子推荐', C, '/', 'P2', '高'], ['好用的梯子', C, '/', 'P2', '高'], ['梯子新手', I, '/beginner/', 'P3', '中'],
      ['便宜梯子', C, '/topics/cheap/', 'P3', '高'], ['稳定梯子', C, '/topics/stable/', 'P3', '高'], ['免费梯子', I, '/security/free-nodes/', 'P3', '高'], ['梯子安全吗', I, '/security/provider-risk/', 'P3', '中'],
      ['iPhone梯子', I, '/clients/shadowrocket/', 'P3', '中'], ['电脑梯子', I, '/clients/', 'P3', '中'], ['梯子价格', C, '/pricing/', 'P3', '中'], ['梯子跑路', I, '/security/provider-risk/', 'P3', '中'],
      ['飞机场是什么', I, '/knowledge/magic/', 'P3', '低'], ['魔法失效', I, '/knowledge/magic/', 'P3', '低'], ['开魔法', I, '/knowledge/magic/', 'P3', '低'], ['梯子节点', I, '/knowledge/nodes/', 'P3', '中'],
      ['梯子订阅', I, '/articles/subscription-link/', 'P3', '中'], ['梯子流量', I, '/knowledge/traffic/', 'P3', '低'], ['梯子和VPN', I, '/articles/airport-vs-vpn/', 'P3', '中'], ['梯子软件', C, '/clients/', 'P3', '高'],
      ['魔法梯子新手', I, '/beginner/', 'P3', '低'],
    ],
  },
  {
    name: '套餐价格', target: 30, rows: [
      ['机场价格', C, '/pricing/', 'P1', '中'], ['新手套餐价格', C, '/pricing/', 'P1', '低'], ['机场套餐价格', C, '/pricing/', 'P2', '中'], ['机场多少钱', C, '/pricing/', 'P2', '中'],
      ['机场月付', C, '/articles/monthly-vs-yearly/', 'P3', '中'], ['机场年付', C, '/articles/monthly-vs-yearly/', 'P3', '中'], ['机场月付还是年付', I, '/articles/monthly-vs-yearly/', 'P2', '低'], ['年付折月价', I, '/topics/value/', 'P3', '低'],
      ['每GB成本', I, '/topics/value/', 'P3', '低'], ['机场每GB价格', C, '/topics/value/', 'P3', '低'], ['性价比机场', C, '/topics/value/', 'P1', '高'], ['高性价比机场', C, '/topics/value/', 'P2', '高'],
      ['便宜机场', C, '/topics/cheap/', 'P1', '高'], ['低价机场', C, '/topics/cheap/', 'P2', '高'], ['低预算机场', C, '/topics/cheap/', 'P2', '中'], ['月付20元机场', C, '/topics/cheap/', 'P3', '中'],
      ['年付小包', C, '/topics/cheap/', 'P3', '中'], ['机场年付小包', C, '/topics/cheap/', 'P3', '中'], ['不限时流量包', C, '/articles/data-pack/', 'P2', '中'], ['永久流量包', C, '/articles/data-pack/', 'P3', '中'],
      ['一次性流量包', C, '/articles/data-pack/', 'P3', '低'], ['机场优惠码', C, '/articles/coupon-rules/', 'P2', '高'], ['机场优惠码限制', I, '/articles/coupon-rules/', 'P3', '低'], ['机场流量', I, '/knowledge/traffic/', 'P1', '中'],
      ['机场流量怎么算', I, '/knowledge/traffic/', 'P2', '低'], ['流量重置', I, '/knowledge/traffic/', 'P3', '低'], ['机场流量需要多少', I, '/articles/how-much-traffic/', 'P2', '低'], ['每月多少流量够用', I, '/articles/how-much-traffic/', 'P3', '低'],
      ['机场试用', C, '/topics/cheap/', 'P3', '中'], ['机场按天付费', C, '/topics/cheap/', 'P3', '低'],
    ],
  },
  {
    name: '客户端知识', target: 25, rows: [
      ['机场客户端', I, '/clients/', 'P1', '中'], ['客户端知识', I, '/clients/', 'P2', '低'], ['机场专属客户端', I, '/clients/', 'P2', '低'], ['机场软件', C, '/clients/', 'P2', '中'],
      ['Clash节点', I, '/clients/clash/', 'P1', '高'], ['Clash节点知识', I, '/clients/clash/', 'P2', '低'], ['Clash订阅', I, '/clients/clash/', 'P2', '高'], ['Clash是什么', I, '/clients/clash/', 'P2', '中'],
      ['Clash导入订阅', I, '/clients/clash/', 'P3', '中'], ['mihomo', I, '/clients/clash/', 'P3', '中'], ['Clash Verge', I, '/clients/clash/', 'P3', '中'], ['Clash规则模式', I, '/clients/clash/', 'P3', '低'],
      ['Shadowrocket', I, '/clients/shadowrocket/', 'P1', '高'], ['小火箭', I, '/clients/shadowrocket/', 'P2', '高'], ['iPhone机场客户端', I, '/clients/shadowrocket/', 'P2', '中'], ['小火箭导入订阅', I, '/clients/shadowrocket/', 'P3', '中'],
      ['Nextin', I, '/clients/', 'P3', '低'], ['专属客户端和第三方客户端', I, '/articles/official-vs-third-party-client/', 'P2', '低'], ['机场客户端怎么选', I, '/articles/official-vs-third-party-client/', 'P2', '低'], ['订阅链接', I, '/articles/subscription-link/', 'P2', '中'],
      ['机场订阅链接', I, '/articles/subscription-link/', 'P2', '中'], ['订阅泄露', I, '/articles/subscription-link/', 'P3', '低'], ['重置订阅', I, '/articles/subscription-link/', 'P3', '低'], ['机场路由器', I, '/clients/', 'P3', '中'],
      ['机场多设备', I, '/clients/', 'P3', '低'],
    ],
  },
  {
    name: '稳定节点', target: 25, rows: [
      ['稳定节点', C, '/topics/stable/', 'P1', '高'], ['稳定节点知识', I, '/topics/stable/', 'P1', '低'], ['稳定机场', C, '/topics/stable/', 'P2', '高'], ['节点稳定性', I, '/topics/stable/', 'P2', '中'],
      ['机场稳定吗', I, '/topics/stable/', 'P3', '中'], ['IEPL专线', I, '/knowledge/iepl/', 'P1', '中'], ['IEPL是什么', I, '/knowledge/iepl/', 'P2', '中'], ['IEPL机场', C, '/knowledge/iepl/', 'P2', '高'],
      ['IPLC专线', I, '/knowledge/iplc/', 'P1', '中'], ['IPLC是什么', I, '/knowledge/iplc/', 'P2', '中'], ['IPLC机场', C, '/knowledge/iplc/', 'P2', '高'], ['IEPL和IPLC区别', I, '/knowledge/iplc/', 'P2', '中'],
      ['专线机场', C, '/knowledge/iepl/', 'P2', '高'], ['机场晚高峰', I, '/articles/evening-peak/', 'P2', '中'], ['晚高峰卡顿', I, '/articles/evening-peak/', 'P3', '中'], ['机场测速图', I, '/articles/read-speed-test/', 'P2', '低'],
      ['节点测速怎么看', I, '/articles/read-speed-test/', 'P3', '低'], ['节点延迟', I, '/articles/latency-loss-bandwidth/', 'P3', '中'], ['延迟丢包带宽', I, '/articles/latency-loss-bandwidth/', 'P3', '低'], ['网络延迟是什么', I, '/articles/latency-loss-bandwidth/', 'P3', '中'],
      ['丢包是什么', I, '/articles/latency-loss-bandwidth/', 'P3', '中'], ['抖动是什么', I, '/articles/latency-loss-bandwidth/', 'P3', '低'], ['节点超时', I, '/topics/stable/', 'P3', '低'], ['自动选择节点', I, '/topics/stable/', 'P3', '低'],
      ['节点响应率', I, '/topics/stable/', 'P3', '低'],
    ],
  },
  {
    name: '安全与防欺骗', target: 30, rows: [
      ['永久免费节点', I, '/security/free-nodes/', 'P1', '高'], ['永久免费节点风险', I, '/security/free-nodes/', 'P1', '低'], ['免费节点', I, '/security/free-nodes/', 'P2', '高'], ['免费机场', I, '/security/free-nodes/', 'P2', '高'],
      ['免费节点安全吗', I, '/security/free-nodes/', 'P3', '低'], ['机场隐私', I, '/security/free-nodes/', 'P3', '低'], ['机场跑路风险', I, '/security/provider-risk/', 'P1', '低'], ['机场跑路', I, '/security/provider-risk/', 'P2', '中'],
      ['机场停运', I, '/security/provider-risk/', 'P3', '低'], ['机场跑路怎么办', I, '/security/provider-risk/', 'P3', '低'], ['机场临时故障', I, '/security/provider-risk/', 'P3', '低'], ['机场长期套餐风险', I, '/security/provider-risk/', 'P3', '低'],
      ['付费机场安全吗', I, '/security/provider-risk/', 'P3', '低'], ['机场退款', I, '/articles/refund-evidence/', 'P2', '中'], ['机场退款证据', I, '/articles/refund-evidence/', 'P3', '低'], ['机场退款怎么申请', I, '/articles/refund-evidence/', 'P3', '低'],
      ['假机场官网', I, '/security/fake-websites/', 'P1', '低'], ['机场官网', N, '/security/fake-websites/', 'P2', '高'], ['仿冒机场', I, '/security/fake-websites/', 'P3', '低'], ['机场防骗', I, '/security/fake-websites/', 'P2', '低'],
      ['机场客服骗局', I, '/security/fake-websites/', 'P3', '低'], ['1折优惠码骗局', I, '/security/fake-websites/', 'P3', '低'], ['破解版客户端', I, '/security/fake-websites/', 'P3', '中'], ['订阅链接出售', I, '/security/fake-websites/', 'P3', '低'],
      ['机场账号安全', I, '/articles/first-purchase-checklist/', 'P3', '低'], ['Apple ID共享风险', I, '/clients/shadowrocket/', 'P3', '中'], ['机场付款方式', I, '/articles/first-purchase-checklist/', 'P3', '低'], ['机场USDT付款', I, '/articles/first-purchase-checklist/', 'P3', '低'],
      ['机场新手常见问题', I, '/faq/', 'P2', '低'], ['机场FAQ', I, '/faq/', 'P3', '低'],
    ],
  },
];

export function brandCluster() {
  const providers = loadProviders();
  const rows = providers.map((p) => [`${p.shortName}机场`, N, `/providers/${p.slug}/`, p.completeness.have >= 10 ? 'P2' : 'P3', '低']);
  rows.push(['机场品牌大全', C, '/providers/', 'P1', '中']);
  return { name: '品牌长尾词', target: 35, rows };
}

export function allClusters() {
  return [...CLUSTERS, brandCluster()];
}
