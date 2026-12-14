// 站点地图：只收录 seo/registry.mjs 中登记为可索引（index: true）的规范 URL；lastmod 取页面的真实更新日期。
import { pages, abs } from '../lib/site.mjs';

export function GET() {
  const urls = pages()
    .filter((p) => p.index)
    .map((p) => `  <url>\n    <loc>${abs(p.url)}</loc>\n    <lastmod>${p.updated}</lastmod>\n  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
