// 白马机场 · 全站 URL / 关键词 / 锚文本唯一登记处（White Horse Keyword Authority System）
// 页面的 Title、H1、Description、Canonical 全部从这里读取；验收脚本同样读取本文件。
// 新增页面前：先在这里登记，并确认 primary 关键词没有被其他 URL 占用。
import fs from 'node:fs';
import path from 'node:path';

export const SITE = {
  url: 'https://baimajichang.world',
  name: '白马机场',
  nameEn: 'White Horse Airport Guide',
  lang: 'zh-CN',
  author: { name: '凯文', altName: 'Kelvin', role: '机场网络编辑爱好者', path: '/author/kelvin/', email: 'wongkelvin1995@gmail.com' },
  year: 2026,
  launched: '2026-12-12',
  dataDate: '2026-12-09',
};

const D = '2026-12-12'; // 首次发布日期；只有事实、数据或章节变化时才改 updated

/** @type {Array<Record<string, any>>} */
export const PAGES = [
  {
    url: '/', type: 'home', crumb: '首页', phase: 1,
    title: '白马机场 - 2026新手机场推荐与科学上网入门指南',
    h1: '白马机场｜2026年新手最推荐的机场：科学上网入门与梯子选购指南',
    description: '白马机场是面向零基础用户的2026年度机场推荐与科学上网知识博客，围绕新手机场选购、梯子工具、套餐价格、稳定节点、客户端兼容性及翻墙出海相关知识，帮助读者了解品牌差异、合理筛选网络服务并识别使用风险。',
    primary: ['白马机场', '机场推荐', '新手机场推荐', '新手最推荐的机场'],
    secondary: ['2026新手机场推荐', '2026机场推荐', '梯子选购指南'],
  },
  {
    url: '/beginner/', type: 'article', crumb: '新手选购指南', phase: 1,
    title: '新手如何选择机场：零基础五步选购指南 - 白马机场',
    h1: '新手如何选择机场：零基础用户的五步选购指南',
    description: '第一次选机场不知道从哪里看起？这份新手选购指南按“弄懂概念、定预算和流量、看客户端、看线路资料、小额试用”五步展开，并提醒付款周期、退款与隐私方面的常见风险。',
    primary: ['新手如何选择机场'], secondary: ['新手选购指南', '第一次买机场', '机场怎么选'],
  },
  {
    url: '/knowledge/', type: 'collection', crumb: '知识学院', phase: 1,
    title: '白马新手知识学院：机场与网络知识五阶段学习路径 - 白马机场',
    h1: '白马新手知识学院：从零认识机场与网络服务',
    description: '白马新手知识学院把机场相关知识分成五个阶段：基本概念与术语、套餐价格与流量、客户端与设备、节点与线路、运营风险与防骗。每个阶段配有通俗解释与对应专题，适合零基础读者按顺序阅读。',
    primary: ['新手知识学院'], secondary: ['机场知识', '机场入门知识'],
  },
  {
    url: '/knowledge/airport/', type: 'article', crumb: '什么是机场', parent: '/knowledge/', phase: 1,
    title: '什么是机场？机场服务的原理、组成与新手须知 - 白马机场',
    h1: '什么是机场：机场服务的原理、组成与新手须知',
    description: '“机场”是中文网络社区对多节点代理订阅服务的俗称。本文用通俗语言解释机场是什么、由哪些部分组成、与 VPN 有何不同，以及新手在付费前需要了解的限制与风险。',
    primary: ['什么是机场'], secondary: ['机场是什么意思', '机场服务'],
  },
  {
    url: '/knowledge/internet/', type: 'article', crumb: '科学上网', parent: '/knowledge/', phase: 1,
    title: '科学上网是什么意思？基本原理、常见方式与合规提醒 - 白马机场',
    h1: '科学上网是什么：基本原理、常见方式与合规提醒',
    description: '科学上网是中文网络社区对跨境访问互联网的通俗说法。本文解释它的基本原理、常见实现方式（机场、VPN、自建）及各自特点，并提醒读者了解所在地法律法规与服务条款。',
    primary: ['科学上网'], secondary: ['科学上网是什么意思', '科学上网知识'],
  },
  {
    url: '/knowledge/overseas/', type: 'article', crumb: '翻墙出海', parent: '/knowledge/', phase: 2,
    title: '翻墙出海知识：常见使用场景、网络条件与风险提示 - 白马机场',
    h1: '翻墙出海知识：使用场景、网络条件与风险提示',
    description: '围绕“翻墙出海”这一说法，整理跨境办公、海外学习、AI 工具与流媒体等常见场景对网络的不同要求，说明地区节点、IP 类型与延迟的影响，并列出法律合规、账号安全与隐私方面的风险。',
    primary: ['翻墙出海'], secondary: ['翻墙出海知识', '出海网络'],
  },
  {
    url: '/knowledge/magic/', type: 'article', crumb: '魔法梯子', parent: '/knowledge/', phase: 2,
    title: '魔法梯子百科：梯子、魔法、节点等说法分别指什么 - 白马机场',
    h1: '魔法梯子百科：这些网络俗称分别指什么',
    description: '“魔法”“梯子”“飞机场”“节点”都是中文网络社区的俗称。这篇魔法梯子百科逐一解释这些说法的来历与含义，梳理它们之间的关系，帮助新手看懂教程和套餐页上的常见用语。',
    primary: ['魔法梯子'], secondary: ['魔法梯子百科', '梯子是什么', '魔法上网'],
  },
  {
    url: '/knowledge/nodes/', type: 'article', crumb: '什么是节点', parent: '/knowledge/', phase: 2,
    title: '什么是节点？节点地区、数量、倍率与延迟入门 - 白马机场',
    h1: '什么是节点：地区、数量、倍率与延迟入门',
    description: '节点是机场服务中负责转发流量的服务器入口。本文解释节点地区、节点数量、倍率、延迟等概念，说明“节点多”不等于“体验好”，并教新手如何按用途选择合适的节点。',
    primary: ['什么是节点'], secondary: ['机场节点', '节点是什么意思'],
  },
  {
    url: '/knowledge/iepl/', type: 'article', crumb: 'IEPL专线', parent: '/knowledge/', phase: 2,
    title: 'IEPL专线是什么？原理、特点与套餐页上的含义 - 白马机场',
    h1: 'IEPL专线是什么：原理、特点与套餐页上的含义',
    description: 'IEPL 是国际以太网专线的缩写，常出现在机场的线路介绍里。本文解释 IEPL 专线的基本原理、与普通公网线路的差别、价格较高的原因，以及新手应如何看待套餐页上的“IEPL”标注。',
    primary: ['IEPL专线'], secondary: ['IEPL是什么', 'IEPL机场'],
  },
  {
    url: '/knowledge/iplc/', type: 'article', crumb: 'IPLC专线', parent: '/knowledge/', phase: 2,
    title: 'IPLC专线是什么？与IEPL的区别及新手判断方法 - 白马机场',
    h1: 'IPLC专线是什么：与 IEPL 的区别及新手判断方法',
    description: 'IPLC 是国际私用出租线路的缩写。本文说明 IPLC 专线的含义、它与 IEPL 在技术层面的区别、对日常使用的实际影响，以及新手无法自行核验线路时可以参考哪些资料。',
    primary: ['IPLC专线'], secondary: ['IPLC是什么', 'IPLC机场'],
  },
  {
    url: '/knowledge/traffic/', type: 'article', crumb: '机场流量', parent: '/knowledge/', phase: 2,
    title: '机场流量怎么算？月度重置、不限时流量与倍率说明 - 白马机场',
    h1: '机场流量怎么算：月度重置、不限时流量与倍率',
    description: '机场流量是套餐里最容易被误解的部分。本文说明流量的统计方式、月度重置与一次性流量的差别、倍率如何影响消耗，并给出不同使用场景下估算每月用量的简单方法。',
    primary: ['机场流量'], secondary: ['机场流量怎么算', '流量重置'],
  },
  {
    url: '/topics/stable/', type: 'article', crumb: '稳定节点', parent: '/knowledge/', phase: 2,
    title: '稳定节点怎么判断？节点稳定性知识与测试资料解读 - 白马机场',
    h1: '稳定节点知识：怎样判断节点稳定性',
    description: '稳定节点不是一句宣传语能证明的。本文解释影响节点稳定性的因素、延迟与响应率的含义，并整理资料库中已有的节点延迟记录及其测试限制，帮助新手理性看待测速图。',
    primary: ['稳定节点'], secondary: ['稳定节点知识', '稳定机场', '节点稳定性'],
  },
  {
    url: '/topics/cheap/', type: 'article', crumb: '便宜机场', parent: '/pricing/', phase: 2,
    title: '便宜机场有哪些？低预算品牌月付价格整理与注意事项 - 白马机场',
    h1: '便宜机场整理：低预算月付套餐与注意事项',
    description: '按资料库 2026-12-09 的价格，整理月付 20 元以内的便宜机场套餐及其流量、购买门槛与限制条件，并说明低价套餐常见的取舍：流量少、条款不全、资料待核查等。',
    primary: ['便宜机场'], secondary: ['低价机场', '便宜机场推荐', '低预算机场'],
  },
  {
    url: '/topics/value/', type: 'article', crumb: '性价比机场', parent: '/pricing/', phase: 2,
    title: '性价比机场怎么比？每GB成本与年付折月价对照 - 白马机场',
    h1: '性价比机场对照：每 GB 成本与年付折月价',
    description: '性价比不只看月付价格。本文用“每 GB 成本”和“年付折月价”两个公式，对资料库中各品牌入门套餐进行对照，并说明计算口径、月度重置流量与一次性流量不能直接比较的原因。',
    primary: ['性价比机场'], secondary: ['新手性价比机场', '高性价比机场', '每GB成本'],
  },
  {
    url: '/pricing/', type: 'collection', crumb: '套餐价格', phase: 2,
    title: '机场价格对比：新手套餐筛选中心（按预算与付款周期） - 白马机场',
    h1: '机场价格对比：新手套餐筛选中心',
    description: '白马机场的新手套餐筛选中心，按每月 10 元以内、10–20 元、20–50 元、50 元以上四个预算范围整理各品牌套餐价格、流量与付款周期，并解释月付、年付、流量包的差别与优惠条件。',
    primary: ['机场价格'], secondary: ['新手套餐价格', '机场套餐价格', '机场多少钱'],
  },
  {
    url: '/clients/', type: 'article', crumb: '客户端', phase: 2,
    title: '机场客户端有哪些？专属客户端与第三方客户端入门 - 白马机场',
    h1: '机场客户端入门：专属客户端与第三方客户端',
    description: '机场客户端是连接节点的软件。本文解释专属客户端与 Clash、Shadowrocket 等第三方客户端的区别，整理各品牌支持的设备系统与订阅获取条件，帮助新手判断哪种方式更容易上手。',
    primary: ['机场客户端'], secondary: ['客户端知识', '机场专属客户端', '机场软件'],
  },
  {
    url: '/clients/clash/', type: 'article', crumb: 'Clash节点', parent: '/clients/', phase: 2,
    title: 'Clash节点是什么？订阅导入原理与新手常见问题 - 白马机场',
    h1: 'Clash节点知识：订阅导入原理与新手常见问题',
    description: 'Clash 是一类基于规则分流的代理客户端内核，“Clash节点”通常指可以导入这类客户端的订阅节点。本文解释订阅、配置文件、分流规则等概念，以及向机场申请订阅链接时的注意事项。',
    primary: ['Clash节点'], secondary: ['Clash节点知识', 'Clash订阅', 'Clash是什么'],
  },
  {
    url: '/clients/shadowrocket/', type: 'article', crumb: 'Shadowrocket', parent: '/clients/', phase: 2,
    title: 'Shadowrocket（小火箭）是什么？iPhone 使用机场须知 - 白马机场',
    h1: 'Shadowrocket（小火箭）入门：iPhone 使用机场须知',
    description: 'Shadowrocket 俗称小火箭，是 iOS 上常见的代理客户端。本文说明它的获取条件、订阅导入方式、与机场专属 iOS 客户端的区别，并提醒 Apple ID 与安装渠道方面的风险。',
    primary: ['Shadowrocket'], secondary: ['小火箭', 'iPhone机场客户端'],
  },
  {
    url: '/providers/', type: 'collection', crumb: '全部品牌', phase: 1,
    title: '机场品牌大全：34 家机场品牌资料库与新手对照表 - 白马机场',
    h1: '机场品牌大全：34 家品牌资料库',
    description: '白马机场收录的 34 家机场品牌资料库，逐一列出最低月付价格、购买门槛、流量、客户端、第三方订阅条件与资料核查日期，支持按价格与资料完整度筛选，每家品牌都有独立档案页。',
    primary: ['机场品牌大全'], secondary: ['全部机场品牌', '机场品牌', '机场大全'],
  },
  {
    url: '/security/free-nodes/', type: 'article', crumb: '永久免费节点风险', parent: '/knowledge/', phase: 1,
    title: '永久免费节点能用吗？免费节点的风险与识别方法 - 白马机场',
    h1: '永久免费节点的风险：能不能用、要注意什么',
    description: '“永久免费节点”听起来很划算，但运营者不明、流量可能被记录或篡改是现实风险。本文说明免费节点的常见来源、主要风险与相对稳妥的使用边界，也说明免费并不等于恶意。',
    primary: ['永久免费节点'], secondary: ['永久免费节点风险', '免费节点', '免费机场'],
  },
  {
    url: '/security/provider-risk/', type: 'article', crumb: '机场跑路风险', parent: '/knowledge/', phase: 1,
    title: '机场跑路风险：如何降低预付损失与识别运营信号 - 白马机场',
    h1: '机场跑路风险：如何降低预付损失',
    description: '机场属于预付费服务，停止运营时用户往往难以追回余额。本文说明“跑路”与临时故障的区别、需要留意的运营信号、控制预付金额的方法，以及退款与证据保存的基本做法。',
    primary: ['机场跑路风险'], secondary: ['机场跑路', '机场停运'],
  },
  {
    url: '/security/fake-websites/', type: 'article', crumb: '假机场官网', parent: '/knowledge/', phase: 1,
    title: '假机场官网怎么识别？仿冒域名与虚假客服防范指南 - 白马机场',
    h1: '假机场官网识别：仿冒域名与虚假客服防范',
    description: '机场品牌常被仿冒：相似域名、同名服务、冒充客服的社交账号都可能造成损失。本文整理识别假机场官网的方法，并列出资料库中已记录的品牌防骗提醒。',
    primary: ['假机场官网'], secondary: ['机场官网', '仿冒机场', '机场防骗'],
  },
  {
    url: '/faq/', type: 'faq', crumb: '常见问题', phase: 1,
    title: '机场新手常见问题：50 个零基础问答 - 白马机场',
    h1: '机场新手常见问题（FAQ）',
    description: '白马机场整理的 50 个机场新手常见问题，覆盖机场基础知识、科学上网术语、套餐价格与流量、客户端与设备、节点稳定性与线路、安全风险与售后六个方面，回答简明，并指向对应专题。',
    primary: ['机场新手常见问题'], secondary: ['机场常见问题', '机场FAQ'],
  },
  {
    url: '/methodology/', type: 'article', crumb: '筛选标准', phase: 1,
    title: '新手机场筛选标准：白马新手友好度评价方法 - 白马机场',
    h1: '新手机场筛选标准：白马新手友好度评价方法',
    description: '白马新手友好度评价方法（White Horse Beginner Selection System）说明：100 分制的六个维度、每个维度的计算依据与证据要求、哪些维度目前只能“待评估”，以及编辑推荐顺序与评分如何分开管理。',
    primary: ['新手机场筛选标准'], secondary: ['新手友好度', '机场评价方法', '机场评分标准'],
  },
  {
    url: '/articles/', type: 'collection', crumb: '原创文章', phase: 3,
    title: '新手原创研究文章：机场选购与网络知识专题 - 白马机场',
    h1: '新手原创研究文章',
    description: '白马机场的新手原创研究文章目录，按基础概念、套餐价格与流量、节点与线路、客户端与兼容性、安全与防欺骗五个方向整理，每篇解决一个具体问题，并注明资料来源与更新日期。',
    primary: ['新手原创研究文章'], secondary: ['机场新手文章', '机场知识文章'],
  },
  {
    url: '/about/', type: 'policy', crumb: '关于本站', phase: 1,
    title: '关于白马机场：一个面向零基础读者的编辑博客 - 白马机场',
    h1: '关于白马机场',
    description: '白马机场（White Horse Airport Guide）是由凯文编辑的中文博客，整理机场品牌公开资料与网络基础知识。本站不是任何代理服务商的官方网站，也不直接提供网络服务。',
    primary: ['关于白马机场'], secondary: [],
  },
  {
    url: '/author/kelvin/', type: 'profile', crumb: '作者：凯文', phase: 1,
    title: '作者凯文（Kelvin）：机场网络编辑爱好者 - 白马机场',
    h1: '凯文（Kelvin）· 机场网络编辑爱好者',
    description: '凯文（Kelvin）是白马机场的作者与内容编辑，一名机场网络编辑爱好者。这里介绍凯文关注的方向、写作与核对资料的方式、商业关系披露以及纠错联系方式。',
    primary: ['作者凯文'], secondary: [],
  },
  {
    url: '/editorial-policy/', type: 'policy', crumb: '编辑政策', phase: 1,
    title: '编辑政策：白马机场如何撰写、核对与更正内容 - 白马机场',
    h1: '编辑政策',
    description: '白马机场的编辑政策：内容如何选题与撰写、资料如何核对与标注状态、品牌宣称与测试记录如何区分、更新时间如何管理，以及发现错误后的更正流程。',
    primary: ['白马机场编辑政策'], secondary: [],
  },
  {
    url: '/disclosure/', type: 'policy', crumb: '商业披露', phase: 1,
    title: '商业关系披露：推广链接、佣金与推荐顺序说明 - 白马机场',
    h1: '商业关系披露',
    description: '白马机场的商业关系披露：本站品牌链接含推广参数，读者通过链接注册或购买时本站可能获得佣金；编辑推荐顺序由站长提供，不是测试排名。本页说明这些关系如何影响、以及不影响哪些内容。',
    primary: ['白马机场商业披露'], secondary: [],
  },
  {
    url: '/sources/', type: 'policy', crumb: '资料来源', phase: 1,
    title: '资料来源与核查说明：数据从哪里来、何时核对 - 白马机场',
    h1: '资料来源与核查说明',
    description: '白马机场的资料来源说明：品牌资料库的来源与核对日期、测速与检测记录的三种来源及其限制、本站目前没有独立实测的事实，以及各类资料的复核周期。',
    primary: ['白马机场资料来源'], secondary: [],
  },
  {
    url: '/contact/', type: 'policy', crumb: '联系我们', phase: 1,
    title: '联系我们：纠错、反馈与资料更新 - 白马机场',
    h1: '联系我们',
    description: '通过邮箱联系白马机场：指出文章中的错误或过期信息、提供品牌资料更新、反馈阅读体验。本站不提供网络服务，无法处理任何机场品牌的账号、付款与退款问题。',
    primary: ['联系白马机场'], secondary: [],
  },
  {
    url: '/privacy/', type: 'policy', crumb: '隐私政策', phase: 1,
    title: '隐私政策：本站如何对待访问数据 - 白马机场',
    h1: '隐私政策',
    description: '白马机场的隐私政策：本站为静态博客，不设账号系统、不收集个人资料；说明服务器日志、外部链接与推广链接跳转后的数据处理归属，以及读者来信的使用范围。',
    primary: ['白马机场隐私政策'], secondary: [],
  },
  {
    url: '/changelog/', type: 'policy', crumb: '更新日志', phase: 1,
    title: '更新日志：白马机场内容与资料变更记录 - 白马机场',
    h1: '更新日志',
    description: '白马机场的更新日志，按日期记录页面新增、品牌资料变更与更正事项。只有事实、数据或章节发生变化时才记为更新。',
    primary: ['白马机场更新日志'], secondary: [],
  },
].map((p) => ({ index: true, published: D, updated: D, parent: p.url === '/' ? null : '/', secondary: [], ...p }));

/** 30 篇新手原创研究计划：published = 已撰写；merged = 并入已有专题，不另建 URL；planned = 第三阶段待写 */
export const ARTICLE_PLAN = [
  // 新手基础概念 7
  { id: 'A1', group: '新手基础概念', status: 'published', slug: 'first-purchase-checklist', topic: '第一次买机场前的准备清单',
    title: '第一次买机场前要准备什么？零基础准备清单', h1: '第一次买机场前要准备什么：零基础准备清单',
    description: '第一次买机场之前，先弄清自己的用途、设备、预算和每月流量，再准备好邮箱与付款方式。这份清单按顺序列出购买前要确认的事项，以及容易被忽略的条款。',
    primary: ['第一次买机场'], secondary: ['买机场前准备'] },
  { id: 'A2', group: '新手基础概念', status: 'published', slug: 'airport-vs-vpn', topic: '机场和 VPN 的区别',
    title: '机场和VPN的区别：从原理到使用方式的对比', h1: '机场和 VPN 的区别：原理、计费与使用方式对比',
    description: '机场和 VPN 经常被混为一谈。本文从工作原理、节点数量、计费方式、客户端与适用场景几个方面对比两者，帮助新手判断自己需要的是哪一类服务。',
    primary: ['机场和VPN的区别'], secondary: ['机场与VPN'] },
  { id: 'A3', group: '新手基础概念', status: 'published', slug: 'glossary', topic: '机场常见术语速查',
    title: '机场术语速查表：订阅、倍率、协议、中转一次看懂', h1: '机场术语速查表：新手常见名词一次看懂',
    description: '订阅、节点、倍率、协议、中转、专线、原生 IP……这份机场术语速查表用一两句话解释新手最常遇到的名词，并指向对应的详细专题。',
    primary: ['机场术语'], secondary: ['机场名词解释'] },
  { id: 'A4', group: '新手基础概念', status: 'merged', mergedInto: '/knowledge/airport/', topic: '什么是机场' },
  { id: 'A5', group: '新手基础概念', status: 'merged', mergedInto: '/beginner/', topic: '新手如何选择机场' },
  { id: 'A6', group: '新手基础概念', status: 'planned', topic: '新手使用机场的第一周：从注册到连接的步骤记录（需本站上手记录后撰写）' },
  { id: 'A7', group: '新手基础概念', status: 'published', slug: 'read-plan-page', topic: '怎样看懂机场套餐页',
    title: '怎样看懂机场套餐页？价格、流量、周期与小字条款', h1: '怎样看懂机场套餐页：价格、流量、周期与小字条款',
    description: '一页机场套餐页通常包含价格、流量、付款周期、设备数、线路与若干小字条款。本文按阅读顺序讲清每一项的含义，并用资料库中的真实套餐写法举例。',
    primary: ['机场套餐页'], secondary: ['机场套餐怎么看'] },
  // 套餐价格与流量 6
  { id: 'B1', group: '套餐价格与流量', status: 'published', slug: 'monthly-vs-yearly', topic: '月付还是年付',
    title: '机场月付还是年付好？新手付款周期选择方法', h1: '机场月付还是年付：新手付款周期选择方法',
    description: '年付折算到每月更便宜，但预付时间长、风险也集中。本文用年付折月价的算法对比月付与年付，说明新手为什么适合从短周期开始，以及什么情况下再考虑长周期。',
    primary: ['机场月付还是年付'], secondary: ['机场年付', '机场月付'] },
  { id: 'B2', group: '套餐价格与流量', status: 'published', slug: 'how-much-traffic', topic: '每月需要多少流量',
    title: '机场流量需要多少？按使用场景估算每月用量', h1: '机场流量需要多少：按使用场景估算每月用量',
    description: '买多少流量才够用？本文给出网页浏览、AI 工具、视频、下载等场景的大致流量消耗量级和估算步骤，帮助新手避免买得太少或为用不完的流量付费。',
    primary: ['机场流量需要多少'], secondary: ['流量估算'] },
  { id: 'B3', group: '套餐价格与流量', status: 'merged', mergedInto: '/topics/value/', topic: '每 GB 成本怎么算' },
  { id: 'B4', group: '套餐价格与流量', status: 'published', slug: 'data-pack', topic: '不限时流量包适合谁',
    title: '不限时流量包是什么？适合哪些用户、要注意什么', h1: '不限时流量包是什么：适合谁、要注意什么',
    description: '不限时流量包是一次性购买、流量不过期的套餐形式。本文解释它与月度重置套餐的区别、单价为何更高、适合哪些低频用户，以及“永久”一词背后的现实限制。',
    primary: ['不限时流量包'], secondary: ['永久流量包', '一次性流量包'] },
  { id: 'B5', group: '套餐价格与流量', status: 'published', slug: 'coupon-rules', topic: '机场优惠码的使用限制',
    title: '机场优惠码怎么用？适用套餐与常见限制说明', h1: '机场优惠码怎么用：适用套餐与常见限制',
    description: '优惠码并非对所有套餐生效：有的只限新用户，有的不适用于月付或年付小包。本文根据资料库记录，说明优惠码的常见限制类型与结算时的核对方法。',
    primary: ['机场优惠码'], secondary: ['优惠码限制'] },
  { id: 'B6', group: '套餐价格与流量', status: 'planned', topic: '年付小包值不值：折月价之外还要看流量与线路' },
  // 稳定节点与线路知识 6
  { id: 'C1', group: '稳定节点与线路知识', status: 'merged', mergedInto: '/knowledge/iplc/', topic: 'IEPL 与 IPLC 的区别' },
  { id: 'C2', group: '稳定节点与线路知识', status: 'published', slug: 'latency-loss-bandwidth', topic: '延迟、丢包与带宽',
    title: '延迟、丢包、带宽分别是什么？新手网络指标入门', h1: '延迟、丢包、带宽分别是什么：新手网络指标入门',
    description: '延迟、丢包、带宽、抖动是描述网络质量的四个常见指标。本文用生活化的例子解释它们的含义、各自影响哪些使用场景，以及为什么延迟低不等于下载快。',
    primary: ['延迟丢包带宽'], secondary: ['网络延迟是什么', '丢包是什么'] },
  { id: 'C3', group: '稳定节点与线路知识', status: 'published', slug: 'evening-peak', topic: '晚高峰为什么变慢',
    title: '机场晚高峰为什么会变慢？原因与应对方法', h1: '机场晚高峰为什么会变慢：原因与应对方法',
    description: '每天晚上 8 点到 11 点是跨境网络最拥挤的时段。本文解释晚高峰变慢的原因、专线与普通线路在高峰期的差别，以及新手可以采取的几种应对方法。',
    primary: ['机场晚高峰'], secondary: ['晚高峰卡顿'] },
  { id: 'C4', group: '稳定节点与线路知识', status: 'published', slug: 'read-speed-test', topic: '怎样读懂节点测速图',
    title: '怎样读懂机场测速图？延迟图与速度图的看法', h1: '怎样读懂机场测速图：延迟图与速度图的看法',
    description: '测速图上的数字不等于日常体验。本文说明延迟图与速度图分别测的是什么、要先看哪些测试条件，以及为什么单次测速不能证明长期稳定。',
    primary: ['机场测速图'], secondary: ['节点测速怎么看'] },
  { id: 'C5', group: '稳定节点与线路知识', status: 'planned', topic: '节点倍率是什么意思：1x 与高倍率节点的流量消耗' },
  { id: 'C6', group: '稳定节点与线路知识', status: 'planned', topic: '原生 IP、家宽 IP 与机房 IP：概念与适用场景' },
  // 客户端与兼容性 5
  { id: 'D1', group: '客户端与兼容性', status: 'published', slug: 'official-vs-third-party-client', topic: '专属客户端与第三方客户端怎么选',
    title: '机场专属客户端和第三方客户端怎么选？新手对比', h1: '专属客户端和第三方客户端怎么选：新手对比',
    description: '专属客户端登录即用，第三方客户端更灵活但需要订阅链接和一定的配置知识。本文对比两种方式的上手难度、功能与风险，帮助新手按自身情况选择。',
    primary: ['专属客户端和第三方客户端'], secondary: ['机场客户端怎么选'] },
  { id: 'D2', group: '客户端与兼容性', status: 'published', slug: 'subscription-link', topic: '订阅链接是什么',
    title: '订阅链接是什么？为什么不能外传、泄露了怎么办', h1: '订阅链接是什么：为什么不能外传',
    description: '订阅链接相当于一把能使用你套餐流量的钥匙。本文解释订阅链接的作用、为什么有的机场需要联系客服才能获取、泄露后会发生什么，以及重置订阅的基本做法。',
    primary: ['订阅链接'], secondary: ['机场订阅链接', '订阅泄露'] },
  { id: 'D3', group: '客户端与兼容性', status: 'merged', mergedInto: '/clients/clash/', topic: 'Clash 是什么、如何导入订阅' },
  { id: 'D4', group: '客户端与兼容性', status: 'merged', mergedInto: '/clients/shadowrocket/', topic: 'iPhone 使用机场：Shadowrocket 须知' },
  { id: 'D5', group: '客户端与兼容性', status: 'planned', topic: '“不限设备”是什么意思：多设备同时在线与共享流量' },
  // 安全及防欺骗 6
  { id: 'E1', group: '安全及防欺骗', status: 'merged', mergedInto: '/security/free-nodes/', topic: '永久免费节点的风险' },
  { id: 'E2', group: '安全及防欺骗', status: 'merged', mergedInto: '/security/provider-risk/', topic: '机场跑路风险与预付控制' },
  { id: 'E3', group: '安全及防欺骗', status: 'merged', mergedInto: '/security/fake-websites/', topic: '假机场官网识别' },
  { id: 'E4', group: '安全及防欺骗', status: 'published', slug: 'refund-evidence', topic: '退款前要保存哪些证据',
    title: '机场退款前要保存哪些证据？售后沟通准备清单', h1: '机场退款前要保存哪些证据：售后沟通准备清单',
    description: '申请退款或投诉故障时，订单记录、套餐页截图、故障时间与客服对话都是关键证据。本文列出购买时就应保存的资料，以及资料库中各品牌退款条款的几种写法。',
    primary: ['机场退款'], secondary: ['机场退款证据', '机场退款怎么申请'] },
  { id: 'E5', group: '安全及防欺骗', status: 'planned', topic: '账号与支付信息保护清单：邮箱、密码与付款方式' },
  { id: 'E6', group: '安全及防欺骗', status: 'planned', topic: '机场停运与临时故障怎么区分：判断步骤与等待期限' },
];

export const ARTICLE_PAGES = ARTICLE_PLAN.filter((a) => a.status === 'published').map((a) => ({
  url: `/articles/${a.slug}/`, type: 'blog', crumb: a.topic, parent: '/articles/', phase: 3, index: true,
  title: `${a.title} - 白马机场`, h1: a.h1, description: a.description,
  primary: a.primary, secondary: a.secondary || [], published: D, updated: D, group: a.group, articleId: a.id,
}));

/** 主要锚文本 → 唯一目标 URL（锚文本完全等于左侧文字的链接，必须指向右侧地址） */
export const ANCHORS = {
  新手机场推荐: '/',
  白马机场: '/',
  新手选购指南: '/beginner/',
  科学上网知识: '/knowledge/internet/',
  翻墙出海知识: '/knowledge/overseas/',
  魔法梯子百科: '/knowledge/magic/',
  稳定节点知识: '/topics/stable/',
  新手套餐价格: '/pricing/',
  客户端知识: '/clients/',
  Clash节点知识: '/clients/clash/',
  全部机场品牌: '/providers/',
  永久免费节点风险: '/security/free-nodes/',
  机场跑路风险: '/security/provider-risk/',
  // 以下为本站补充登记的次级锚文本
  什么是机场: '/knowledge/airport/',
  什么是节点: '/knowledge/nodes/',
  新手知识学院: '/knowledge/',
  假机场官网识别: '/security/fake-websites/',
  新手机场筛选标准: '/methodology/',
  机场新手常见问题: '/faq/',
  商业关系披露: '/disclosure/',
};

export function loadProviders() {
  // 以项目根目录定位（构建与验收脚本都从项目根目录运行；打包后 import.meta.url 不再指向源码位置）
  const file = path.join(process.cwd(), 'src', 'data', 'providers.json');
  return JSON.parse(fs.readFileSync(file, 'utf8')).providers;
}

export function providerPages(providers) {
  return providers.map((p) => {
    const pm = p.pricing.minMonthly;
    const en = p.english && p.english !== p.shortName ? `（${p.english.split(' / ')[0]}）` : '';
    const line = p.network.lineType ? `${p.network.lineType.split('；')[0].split('，')[0]}，` : '';
    const nodes = p.network.nodeCountText ? `${p.network.nodeCountText} 个节点，` : '';
    return {
      url: `/providers/${p.slug}/`, type: 'provider', crumb: p.shortName, parent: '/providers/', phase: p.completeness.have >= 10 ? 1 : 2, index: true,
      title: `${p.shortName}机场新手档案：套餐价格、客户端与注意事项 - 白马机场`,
      h1: `${p.shortName}机场新手档案：套餐、客户端与注意事项`,
      description: `${p.shortName}${en}新手档案：月付 ¥${pm.amount} 起（每月 ${pm.gb} GB），${line}${nodes}整理套餐价格、客户端与第三方订阅条件、客服与退款资料及新手注意事项，资料核对日期 ${p.verify.date}。`,
      primary: [`${p.shortName}机场`], secondary: [`${p.shortName}套餐`, `${p.shortName}客户端`, `${p.shortName}怎么样`, `${p.shortName}优惠码`],
      published: D, updated: D, slug: p.slug,
    };
  });
}

export function allPages() {
  return [...PAGES, ...ARTICLE_PAGES, ...providerPages(loadProviders())];
}

export function pageByUrl(url) {
  return allPages().find((p) => p.url === url) || null;
}
