# 白马机场 · baimajichang.world

面向零基础用户的机场选购研究与网络知识门户（Astro 静态站点，部署目标 Cloudflare Pages）。

```powershell
npm install
npm run build
npm run audit -- --mobile
```

## 目录

| 路径 | 内容 |
| --- | --- |
| `source-materials/` | 内部原始资料：品牌资料库 MD、作者资料、延迟截图、插画与背景原图（**不入库**，只在本地） |
| `scripts/import-providers.mjs` | 资料库 MD → `src/data/providers.json` |
| `seo/registry.mjs` | 全站 URL、Title、H1、Description、主关键词、锚文本的唯一登记处 |
| `seo/keywords.mjs` | 300 个候选关键词矩阵 |
| `src/lib/` | 新手分类、价格评分、结构化数据等规则 |
| `src/pages/` | 页面（长文为 Markdown，数据页为 Astro） |
| `scripts/audit-*.mjs`、`test-mobile.mjs` | 自动验收 |
| `docs/` | 交付报告、审计结果与 SEO 登记文件（**不入库**，在本地由脚本生成或保存） |
| `src/data/providers.json` | 品牌资料解析结果（入库）。构建环境没有资料库原文时，直接使用这份文件 |

交付报告（`docs/`）与原始资料（`source-materials/`）属于内部资料，只保存在本地，不提交到公开仓库。

## 部署（Cloudflare Pages）

| 设置 | 值 |
| --- | --- |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| 环境变量 | `NODE_VERSION=22`（或更高） |
