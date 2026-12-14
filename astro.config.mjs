import { defineConfig } from 'astro/config';

// 白马机场 baimajichang.world
// 全站静态 HTML；统一 HTTPS、非 www、尾部斜杠。核心内容不依赖 JavaScript。
export default defineConfig({
  site: 'https://baimajichang.world',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  devToolbar: { enabled: false },
});
