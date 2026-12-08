import { defineConfig } from 'astro/config';
import rehypeSanitize from 'rehype-sanitize';
import { unified } from '@astrojs/markdown-remark';

export default defineConfig({
  site: 'https://mxchida.com',
  output: 'static',
  publicDir: './static',
  trailingSlash: 'never',
  build: { format: 'file' },
  outDir: process.env.ASTRO_OUT_DIR || './dist',
  markdown: { processor: unified({ rehypePlugins: [rehypeSanitize] }) },
});
