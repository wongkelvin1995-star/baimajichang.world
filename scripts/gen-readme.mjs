// 生成仓库首页 README.md：白马机场的核心内容、主题页、知识学院、原创文章与推荐机场（含推广链接）。
// 全部内容取自网站同一份数据（seo/registry.mjs、src/lib/providers.mjs、src/data/*），保证与网站一致。
// 运行：npm run gen:readme
import fs from 'node:fs';
import path from 'node:path';
import { SITE, PAGES, ARTICLE_PLAN } from '../seo/registry.mjs';
import { getProviders, CATEGORIES, CATEGORY_INTRO, audienceOf, yuan, clientSummary, stabilitySummary } from '../src/lib/providers.mjs';
import { DIMENSIONS } from '../src/lib/scoring.mjs';
import { FAQS } from '../src/data/faq.mjs';
import { STAGES } from '../src/data/academy.mjs';

const U = (u) => `${SITE.url}${u}`;
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
// GitHub 标题锚点：小写，去掉标点（保留字母、数字、空格、连字符、下划线），空格换成连字符
const slug = (t) => t.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

const all = getProviders();
const recommended = all.filter((x) => !x.tags.includes('pending'));
const pending = all.filter((x) => x.tags.includes('pending'));
const groups = CATEGORIES.map((c) => ({ ...c, items: recommended.filter((x) => x.tags[0] === c.id) })).filter((g) => g.items.length);
const published = ARTICLE_PLAN.filter((a) => a.status === 'published');
const topicTypes = new Set(['article', 'collection', 'faq']);
const topics = PAGES.filter((p) => topicTypes.has(p.type) && p.url !== '/' && p.url !== '/articles/' && p.url !== '/providers/' && p.url !== '/knowledge/');
const coupon = (x) => (x.coupon.code ? `\`${x.coupon.code}\`${x.coupon.discount ? ` ${x.coupon.discount}` : ''}` : '—');
const links = (x) => `[官网注册（推广链接）](${x.affiliate}) · [新手档案](${U(x.url)})`;

const H = [
  '一 白马机场是什么', '二 核心主题页', '三 白马新手知识学院', '四 新手原创研究文章', '五 新手友好度评价方法',
  '六 2026 年度新手品牌推荐榜', '七 资料待核查品牌', '八 新手常见问题', '九 风险提醒', '十 编辑原则与商业披露', '十一 开发与部署',
];

const out = [];
const w = (s = '') => out.push(s);

w('<!-- 本文件由 scripts/gen-readme.mjs 根据网站数据自动生成，请勿手改；修改内容后运行 npm run gen:readme -->');
w('');
w('<p align="center"><img src="public/logo-512.png" width="96" height="96" alt="白马机场标志"></p>');
w('');
w('<h1 align="center">白马机场 · White Horse Airport Guide</h1>');
w('');
w('<p align="center"><b>2026 新手机场推荐与科学上网入门指南</b><br>从零基础认识机场服务，让第一次选择变得更简单。</p>');
w('');
w(`<p align="center">网站：<a href="${SITE.url}/">baimajichang.world</a> · 作者：<a href="${U(SITE.author.path)}">凯文（Kelvin）</a> · 品牌资料核对日期 ${SITE.dataDate}</p>`);
w('');
w('![白马机场首页主题插画](public/og-default.png)');
w('');
w('> **披露**：本页包含推广链接。你通过这些链接注册或购买时，本站可能获得佣金。编辑推荐顺序由站长提供，含推广关系，**不是测试排名**；本站没有对任何品牌做过独立测试，测速与检测资料均来自站长或品牌方。价格与优惠以各品牌结算页为准。使用任何网络服务前，请了解并遵守所在地法律法规与服务条款。');
w('');
w('## 目录');
w('');
for (const h of H) w(`- [${h.replace(/^\S+ /, '')}](#${slug(h)})`);
w('');

// 一
w(`## ${H[0]}`);
w('');
w('随着AI人工智能、跨境办公及数字娱乐的不断发展，越来越多用户开始关注科学上网、翻墙出海与魔法梯子等网络工具。然而，对于初次接触机场服务的新手而言，面对不同品牌、套餐价格、节点线路及客户端，往往不知道应该从哪里开始了解。');
w('');
w('白马机场以新手用户的实际需求为出发点，围绕机场推荐、套餐性价比、节点稳定性、客户端易用性及运营服务展开年度品牌筛选，帮助读者认识不同机场之间的差异，理解常见网络术语，并建立合理的选购与风险防范意识。');
w('');
w(`无论您是第一次了解科学上网，还是正在研究适合日常使用的网络工具，都可以从白马机场的[年度新手选购指南](${U('/beginner/')})开始。`);
w('');
w('| 白马机场是 | 白马机场不是 |');
w('| --- | --- |');
w('| 由凯文编辑的中文博客，整理机场品牌公开资料与网络基础知识 | 机场服务商：本站不销售、不提供任何网络服务 |');
w('| 面向第一次接触机场服务的零基础读者 | 任何品牌的官方网站：介绍的 34 家品牌都是第三方 |');
w('| 写明资料来源与日期，缺什么就写缺什么 | 测试实验室：本站目前没有独立测试数据 |');
w('');
w(`首页：[新手机场推荐](${SITE.url}/) · [新手选购指南](${U('/beginner/')}) · [全部机场品牌](${U('/providers/')}) · [新手套餐价格](${U('/pricing/')}) · [机场新手常见问题](${U('/faq/')})`);
w('');

// 二
w(`## ${H[1]}`);
w('');
w('每个主题只由一个页面负责回答，避免多个页面讨论同一件事。');
w('');
w('| 主题页 | 主关键词 | 内容简介 |');
w('| --- | --- | --- |');
for (const p of topics) w(`| [${esc(p.h1)}](${U(p.url)}) | ${esc(p.primary.join('、'))} | ${esc(p.description)} |`);
w('');

// 三
w(`## ${H[2]}`);
w('');
w(`[白马新手知识学院](${U('/knowledge/')})把机场相关知识分成五个阶段，第一次接触机场的读者按顺序读完前两个阶段，就足以看懂大多数套餐页。`);
w('');
for (const s of STAGES) {
  w(`**${s.no}：${s.name}** —— ${s.goal}`);
  w('');
  for (const i of s.items) w(`- [${i.name}](${U(i.url)})：${i.note}`);
  w('');
}

// 四
w(`## ${H[3]}`);
w('');
w(`共 ${published.length} 篇，每篇解决一个具体问题；搜索意图与已有专题相同的选题已并入专题，不另建页面。`);
w('');
for (const g of [...new Set(published.map((a) => a.group))]) {
  w(`**${g}**`);
  w('');
  for (const a of published.filter((x) => x.group === g)) w(`- [${a.h1}](${U(`/articles/${a.slug}/`)})：${a.description}`);
  w('');
}

// 五
w(`## ${H[4]}`);
w('');
w(`白马新手友好度（White Horse Beginner Selection System）是 100 分制的内部研究框架。资料不足的维度显示“待评估”，不估分；六个维度没有全部评估时不给总分。详见[新手机场筛选标准](${U('/methodology/')})。`);
w('');
w('| 维度 | 分值 | 当前状态 | 说明 |');
w('| --- | --- | --- | --- |');
for (const d of DIMENSIONS) w(`| ${d.name} | ${d.max} | ${d.assessable ? '已评估' : '待评估'} | ${esc(d.reason)} |`);
w('');
w('因此，目前所有品牌都是 **暂无总分**。');
w('');

// 六
w(`## ${H[5]}`);
w('');
w(`资料充分的 ${recommended.length} 家品牌，按编辑推荐类别分组，组内按编辑推荐顺序排列；价格为资料库 ${SITE.dataDate} 记录，“适合人群”为品牌说明。每家品牌的完整套餐表、客服与退款、测速记录和注意事项，见对应的新手档案。`);
w('');
w('> 披露：下表中的“官网注册”均为推广链接。编辑推荐顺序由站长提供，含推广关系，不是测试排名。');
w('');
for (const g of groups) {
  w(`### ${g.name}（${g.items.length} 家）`);
  w('');
  w(CATEGORY_INTRO[g.id]);
  w('');
  w('| 顺序 | 品牌 | 最低月付 | 入门档流量 | 年付折月价 | 专属客户端 | 适合人群 | 优惠码 | 链接 |');
  w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const x of g.items) {
    const e = x.pricing.entry;
    w(`| ${String(x.rank).padStart(2, '0')} | **${esc(x.shortName)}** | ${yuan(x.pricing.minMonthly.amount)} | ${e.gb} GB/月 | ${e.yearlyPerMonth != null ? yuan(e.yearlyPerMonth) : '无年付'} | ${esc(clientSummary(x))} | ${esc(audienceOf(x))} | ${coupon(x)} | ${links(x)} |`);
  }
  w('');
}
w('**稳定性资料一览**（站长或品牌方提供的单次记录，测试条件各不相同，不宜横向比较）：');
w('');
for (const x of recommended.filter((y) => y.tests.status === 'recorded')) w(`- ${x.shortName}：${stabilitySummary(x)}`);
w('');

// 七
w(`## ${H[6]}`);
w('');
w(`以下 ${pending.length} 家品牌在资料库中收录的新手关键资料不超过 6 项（共 12 项），暂列为“资料待核查”，不进入推荐榜；价格资料完整，可以参考。`);
w('');
w('| 顺序 | 品牌 | 最低月付 | 入门档流量 | 资料库缺少 | 优惠码 | 链接 |');
w('| --- | --- | --- | --- | --- | --- | --- |');
for (const x of pending) w(`| ${String(x.rank).padStart(2, '0')} | **${esc(x.shortName)}** | ${yuan(x.pricing.minMonthly.amount)} | ${x.pricing.entry.gb} GB/月 | ${esc(x.missing.filter((m) => m !== '品牌 LOGO').join('、'))} | ${coupon(x)} | ${links(x)} |`);
w('');

// 八
w(`## ${H[7]}`);
w('');
for (const f of FAQS.filter((q) => q.home)) {
  w(`**${f.q}**`);
  w('');
  w(`${f.a} [详细阅读](${U(f.link)})`);
  w('');
}
w(`更多问题见[机场新手常见问题](${U('/faq/')})（共 ${FAQS.length} 个）。`);
w('');

// 九
w(`## ${H[8]}`);
w('');
w(`- **少预付**：机场是预付费服务，第一次只买月付或最短周期，不为折扣囤两年、三年。见[机场跑路风险](${U('/security/provider-risk/')})。`);
w(`- **慎用免费节点**：免费节点并不都是恶意的，但运营者往往不明，不要在上面登录重要账号或处理支付。见[永久免费节点风险](${U('/security/free-nodes/')})。`);
w(`- **只走官方渠道**：只从品牌公布的渠道进入官网，客户端只从官网下载，警惕“1 折码”“全场免费”。见[假机场官网识别](${U('/security/fake-websites/')})。`);
w(`- **保存证据**：订单号、付款凭证、套餐页与条款截图、客服记录。见[机场退款前要保存哪些证据](${U('/articles/refund-evidence/')})。`);
w(`- **订阅链接不外传**：它相当于使用你流量的钥匙。见[订阅链接是什么](${U('/articles/subscription-link/')})。`);
w('');

// 十
w(`## ${H[9]}`);
w('');
w('- **内容真实**：不编造数据、评价和经历；没有做过的测试，不写成测试结论。');
w('- **来源清楚**：写明资料来自哪里、是什么时候的资料；品牌方的说法注明是品牌说明。');
w('- **关系透明**：品牌链接含推广参数，读者购买时本站可能获得佣金；推荐顺序由站长提供，与价格计算、分类规则分开管理。');
w('- **有错就改**：发现信息有误或过期，核实后更正，并在更新日志中记录。');
w('');
w(`作者：[凯文（Kelvin）](${U(SITE.author.path)})，机场网络编辑爱好者。纠错与反馈：${SITE.author.email}`);
w('');
w(`相关页面：[关于白马机场](${U('/about/')}) · [编辑政策](${U('/editorial-policy/')}) · [商业关系披露](${U('/disclosure/')}) · [资料来源](${U('/sources/')}) · [更新日志](${U('/changelog/')})`);
w('');

// 十一
w(`## ${H[10]}`);
w('');
w('Astro 静态站点，部署目标 Cloudflare Pages。');
w('');
w('```powershell');
w('npm install');
w('npm run build');
w('npm run audit -- --mobile');
w('```');
w('');
w('| 路径 | 内容 |');
w('| --- | --- |');
w('| `source-materials/` | 内部原始资料：品牌资料库 MD、作者资料、延迟截图、插画与背景原图（**不入库**，只在本地） |');
w('| `scripts/import-providers.mjs` | 资料库 MD → `src/data/providers.json` |');
w('| `seo/registry.mjs` | 全站 URL、Title、H1、Description、主关键词、锚文本的唯一登记处 |');
w('| `seo/keywords.mjs` | 300 个候选关键词矩阵 |');
w('| `src/lib/`、`src/data/` | 新手分类、价格评分、结构化数据规则；FAQ、知识学院、更新日志数据 |');
w('| `src/pages/` | 页面（长文为 Markdown，数据页为 Astro） |');
w('| `scripts/audit-*.mjs`、`test-mobile.mjs` | 自动验收 |');
w('| `scripts/gen-readme.mjs` | 生成本 README |');
w('| `docs/` | 交付报告、审计结果与 SEO 登记文件（**不入库**，在本地由脚本生成或保存） |');
w('| `src/data/providers.json` | 品牌资料解析结果（入库）。构建环境没有资料库原文时，直接使用这份文件 |');
w('');
w('| Cloudflare Pages 设置 | 值 |');
w('| --- | --- |');
w('| 构建命令 | `npm run build` |');
w('| 输出目录 | `dist` |');
w('| 环境变量 | `NODE_VERSION=22`（或更高） |');
w('');
w(`<sub>© ${SITE.year} 白马机场 · 本页由网站数据自动生成，品牌资料核对日期 ${SITE.dataDate}。白马机场是独立编辑的中文博客，不是任何同名或其他代理服务商的官方网站。</sub>`);
w('');

fs.writeFileSync(path.join(process.cwd(), 'README.md'), out.join('\n'), 'utf8');
console.log(`[gen-readme] README.md：${out.length} 行；主题页 ${topics.length} 个，文章 ${published.length} 篇，推荐品牌 ${recommended.length} 家，待核查 ${pending.length} 家`);
