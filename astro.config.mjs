import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 纯静态输出：构建产物 dist 为可直接托管的静态文件，
// 不依赖任何托管平台专属功能，换服务器时同域名同 URL 直接搬。
export default defineConfig({
  output: 'static',
  site: 'https://khm5.com',
  integrations: [
    // sitemap 只收录正经页面：/landing/ 是 noindex 页，必须排除。
    sitemap({
      filter: (page) => !page.includes('/landing'),
    }),
  ],
});
