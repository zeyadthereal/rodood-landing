import { defineConfig } from 'astro/config';
import launchGate from './scripts/launch-gate.mjs';
import { settings } from './src/settings.ts';
import { legal } from './src/legal.ts';

const preview = process.env.PREVIEW === '1';

export default defineConfig({
  output: 'static',
  outDir: preview ? './dist-preview' : './dist',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  integrations: [launchGate(settings, legal)],
  vite: { build: { assetsInlineLimit: 0 } },
});
