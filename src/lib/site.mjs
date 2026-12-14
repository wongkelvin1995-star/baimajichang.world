// 站点级工具：页面登记读取、绝对地址、面包屑、结构化数据
import { SITE, ANCHORS, ARTICLE_PLAN, allPages } from '../../seo/registry.mjs';

export { SITE, ANCHORS, ARTICLE_PLAN };

let pagesCache = null;
export function pages() {
  if (!pagesCache) pagesCache = allPages();
  return pagesCache;
}
export function page(url) {
  const p = pages().find((x) => x.url === url);
  if (!p) throw new Error(`页面未在 seo/registry.mjs 登记：${url}`);
  return p;
}
export const abs = (url) => new URL(url, SITE.url).href;

export function crumbs(url) {
  const chain = [];
  let cur = page(url);
  while (cur) {
    chain.unshift({ name: cur.crumb, url: cur.url });
    cur = cur.parent ? page(cur.parent) : null;
  }
  return chain;
}

const personId = `${SITE.url}${SITE.author.path}#person`;
const orgId = `${SITE.url}/#organization`;
const siteId = `${SITE.url}/#website`;

export const personNode = () => ({
  '@type': 'Person',
  '@id': personId,
  name: SITE.author.name,
  alternateName: SITE.author.altName,
  description: `${SITE.author.role}，${SITE.name}的作者与内容编辑。`,
  url: abs(SITE.author.path),
  image: abs('/images/author/kelvin-avatar.png'),
  knowsAbout: ['机场服务', '网络加速', '节点与线路知识', '客户端使用', '套餐价格分析'],
});
export const orgNode = () => ({
  '@type': 'Organization',
  '@id': orgId,
  name: SITE.name,
  alternateName: SITE.nameEn,
  url: `${SITE.url}/`,
  logo: { '@type': 'ImageObject', url: abs('/logo-512.png'), width: 512, height: 512 },
});
export const siteNode = () => ({
  '@type': 'WebSite',
  '@id': siteId,
  url: `${SITE.url}/`,
  name: SITE.name,
  alternateName: SITE.nameEn,
  inLanguage: SITE.lang,
  description: page('/').description,
  publisher: { '@id': orgId },
});

export function breadcrumbNode(url) {
  const chain = crumbs(url);
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(url)}#breadcrumb`,
    itemListElement: chain.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.url) })),
  };
}

// 按页面类型生成 JSON-LD @graph；extra 用于追加 ItemList、FAQPage 等与可见内容一致的节点
export function schemaFor(url, extra = []) {
  const p = page(url);
  const pageUrl = abs(url);
  // FAQ 页的 FAQPage 节点由页面按可见问答单独传入（extra），这里只输出 WebPage
  const webPageType = { collection: 'CollectionPage', profile: 'ProfilePage', policy: 'WebPage', home: 'WebPage' }[p.type] || 'WebPage';
  const webPage = {
    '@type': webPageType,
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: p.title,
    description: p.description,
    inLanguage: SITE.lang,
    isPartOf: { '@id': siteId },
    datePublished: p.published,
    dateModified: p.updated,
  };
  const graph = [webPage];
  if (url !== '/') { webPage.breadcrumb = { '@id': `${pageUrl}#breadcrumb` }; graph.push(breadcrumbNode(url)); }
  if (url === '/') graph.push(siteNode(), orgNode(), personNode());
  if (p.type === 'profile') { webPage.mainEntity = { '@id': personId }; graph.push(personNode()); }
  if (['article', 'blog', 'provider'].includes(p.type)) {
    graph.push({
      '@type': p.type === 'blog' ? 'BlogPosting' : 'Article',
      '@id': `${pageUrl}#article`,
      headline: p.h1,
      description: p.description,
      inLanguage: SITE.lang,
      mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
      datePublished: p.published,
      dateModified: p.updated,
      author: { '@id': personId },
      editor: { '@id': personId },
      publisher: { '@id': orgId },
      image: abs('/og-default.png'),
    });
    graph.push(personNode(), orgNode());
  }
  return { '@context': 'https://schema.org', '@graph': [...graph, ...extra] };
}

export const NAV = [
  { name: '首页', url: '/' },
  { name: '新手指南', url: '/beginner/' },
  { name: '知识学院', url: '/knowledge/' },
  { name: '品牌大全', url: '/providers/' },
  { name: '套餐价格', url: '/pricing/' },
  { name: '客户端', url: '/clients/' },
  { name: '原创文章', url: '/articles/' },
  { name: '常见问题', url: '/faq/' },
];
