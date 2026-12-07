import { defineConfig } from 'astro/config';

// ADR-001 : site entièrement statique, aucun adaptateur.
export default defineConfig({
  site: 'https://ostral.lemniscate.studio',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
