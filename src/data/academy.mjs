// 白马新手知识学院：五个学习阶段（/knowledge/ 页面与 README 共用）
export const STAGES = [
  {
    no: '第一阶段', name: '认识机场与基本网络术语', goal: '弄清机场、节点、订阅、客户端分别是什么，看懂教程里的常见说法。',
    items: [
      { name: '什么是机场', url: '/knowledge/airport/', note: '机场的组成、收费方式与付费前须知' },
      { name: '科学上网知识', url: '/knowledge/internet/', note: '基本原理、三种实现方式与合规提醒' },
      { name: '魔法梯子百科', url: '/knowledge/magic/', note: '梯子、魔法、节点、订阅等俗称逐个解释' },
      { name: '机场术语速查表', url: '/articles/glossary/', note: '常见名词一两句话说清楚' },
      { name: '机场和 VPN 有什么区别', url: '/articles/airport-vs-vpn/', note: '原理、计费与使用方式对比' },
    ],
  },
  {
    no: '第二阶段', name: '认识套餐、价格、流量与付款周期', goal: '会算年付折月价与每 GB 成本，知道自己大概需要多少流量。',
    items: [
      { name: '新手套餐价格', url: '/pricing/', note: '按四个预算范围整理全部周期套餐' },
      { name: '机场流量怎么算', url: '/knowledge/traffic/', note: '月度重置、30 天刷新与一次性流量' },
      { name: '机场月付还是年付', url: '/articles/monthly-vs-yearly/', note: '付款周期的选择方法' },
      { name: '每月需要多少流量', url: '/articles/how-much-traffic/', note: '按使用场景估算用量' },
      { name: '怎样看懂机场套餐页', url: '/articles/read-plan-page/', note: '价格、流量、周期与小字条款' },
    ],
  },
  {
    no: '第三阶段', name: '认识客户端、设备兼容性及订阅权限', goal: '知道自己的设备用什么客户端，以及第三方订阅要怎么申请。',
    items: [
      { name: '客户端知识', url: '/clients/', note: '专属客户端与第三方客户端、各平台覆盖情况' },
      { name: 'Clash节点知识', url: '/clients/clash/', note: '订阅、配置、代理组与分流规则' },
      { name: 'Shadowrocket（小火箭）须知', url: '/clients/shadowrocket/', note: 'iPhone 使用机场的获取条件与风险' },
      { name: '订阅链接是什么', url: '/articles/subscription-link/', note: '为什么不能外传、泄露了怎么办' },
    ],
  },
  {
    no: '第四阶段', name: '认识节点稳定性、线路架构及 IP 知识', goal: '能读懂测速图，知道专线、延迟、IP 类型对体验的影响。',
    items: [
      { name: '什么是节点', url: '/knowledge/nodes/', note: '地区、数量、倍率与延迟' },
      { name: '稳定节点知识', url: '/topics/stable/', note: '稳定性指标与资料库中的延迟记录' },
      { name: 'IEPL 专线是什么', url: '/knowledge/iepl/', note: '专线原理与套餐页上的标注' },
      { name: 'IPLC 专线是什么', url: '/knowledge/iplc/', note: '与 IEPL 的区别及判断方法' },
      { name: '延迟、丢包与带宽', url: '/articles/latency-loss-bandwidth/', note: '四个网络指标入门' },
      { name: '翻墙出海知识', url: '/knowledge/overseas/', note: '不同场景需要的网络条件与 IP 类型' },
    ],
  },
  {
    no: '第五阶段', name: '认识运营风险、隐私保护及防欺骗知识', goal: '知道怎样控制预付损失、识别仿冒网站、保护账号与隐私。',
    items: [
      { name: '机场跑路风险', url: '/security/provider-risk/', note: '跑路与临时故障的区别、控制预付损失' },
      { name: '永久免费节点风险', url: '/security/free-nodes/', note: '免费节点的来源与使用边界' },
      { name: '假机场官网识别', url: '/security/fake-websites/', note: '仿冒域名、虚假客服与品牌防骗提醒' },
      { name: '退款前要保存哪些证据', url: '/articles/refund-evidence/', note: '售后沟通准备清单' },
    ],
  },
];
