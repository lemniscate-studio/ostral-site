import sitemap from '@astrojs/sitemap';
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
  // §8.3 : ni la variante salon (noindex, canonique vers /) ni la 404 dans le plan du site.
  integrations: [sitemap({ filter: (page) => !/\/(salon|404)\/$/.test(page) })],
});
