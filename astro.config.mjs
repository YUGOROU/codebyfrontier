import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://codebyfrontier.yugoito.dev',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    // GitHub Pages に静的配信するため、<style> のインライン展開を禁止し
    // CSP で style-src 'unsafe-inline' を要求しない構成にする。
    inlineStylesheets: 'never',
  },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
