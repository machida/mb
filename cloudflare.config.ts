import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'machida-blog',
    compatibilityDate: '2026-12-08',
    workersDev: true,
    assets: {
      htmlHandling: 'drop-trailing-slash',
      notFoundHandling: '404-page',
    },
  },
});
