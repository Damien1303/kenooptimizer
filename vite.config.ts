import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import {
  PAGE_SEO_CONFIG,
  buildSitemapXml,
  injectRouteSeoIntoHtml,
} from './src/lib/seoConfig.ts';
import type { PageSlug } from './src/types/keno.ts';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates route-specific static SEO HTML & sitemap.xml
      {
        name: 'keno-build-assets-and-seo',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }

          const distIndexPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(distIndexPath)) return;

          const baseHtml = fs.readFileSync(distIndexPath, 'utf-8');
          for (const slug of Object.keys(PAGE_SEO_CONFIG) as PageSlug[]) {
            const routeHtml = injectRouteSeoIntoHtml(baseHtml, slug, false);
            if (slug === '/') {
              fs.writeFileSync(distIndexPath, routeHtml, 'utf-8');
            } else {
              const outFile = path.join(distDir, `${slug.slice(1)}.html`);
              fs.writeFileSync(outFile, routeHtml, 'utf-8');
            }
          }

          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
