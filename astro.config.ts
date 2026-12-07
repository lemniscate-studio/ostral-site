import { defineConfig } from 'astro/config';

// ADR-001 : site entièrement statique, aucun adaptateur.
export default defineConfig({
  site: 'https://ostral.lemniscate.studio',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  // CSP `script-src 'self'` (§8.5) : aucun script en ligne, Astro sort même les petits en fichiers.
  vite: { build: { assetsInlineLimit: 0 } },
});
