import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleGuideAssistantRequest } from './server/guideAssistant.ts';
import {
  OG_IMAGE_URL,
  PAGE_SEO_CONFIG,
  SITE_ORIGIN,
  VALID_PAGE_SLUGS,
  buildSchemaGraphJsonLd,
} from './src/lib/seoConfig.ts';
import type { PageSlug } from './src/types/keno.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function injectRouteSeoIntoHtml(html: string, slug: PageSlug, isNotFound: boolean): string {
  const meta = PAGE_SEO_CONFIG[slug];
  const jsonLd = buildSchemaGraphJsonLd(slug);
  const robotsValue = isNotFound ? 'noindex, follow' : 'index, follow';

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(meta.title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/?>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
  );
  out = out.replace(
    /<meta\s+name="robots"[\s\S]*?\/?>/i,
    `<meta name="robots" content="${robotsValue}" />`,
  );
  out = out.replace(
    /<link\s+rel="canonical"[\s\S]*?\/?>/i,
    `<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:url"[\s\S]*?\/?>/i,
    `<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:title"[\s\S]*?\/?>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:description"[\s\S]*?\/?>/i,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image"[\s\S]*?\/?>/i,
    `<meta property="og:image" content="${escapeAttr(OG_IMAGE_URL)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/?>/i,
    `<meta name="twitter:image" content="${escapeAttr(OG_IMAGE_URL)}" />`,
  );
  out = out.replace(
    /<script\s+type="application\/ld\+json"\s+id="keno-seo-jsonld">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" id="keno-seo-jsonld">${jsonLd}</script>`,
  );

  return out;
}

function buildSitemapXml(): string {
  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.values(PAGE_SEO_CONFIG)
    .map(
      (meta) =>
        `  <url>\n    <loc>${meta.canonical}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${meta.sitemapPriority}</priority>\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function buildRobotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');

  // 1. Canonical domain & HTTPS 301 redirects for kenooptimizer.online
  app.use((req, res, next) => {
    const rawHost = (req.headers['x-forwarded-host'] as string | undefined) ?? req.headers.host ?? '';
    const host = rawHost.split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
    const proto = ((req.headers['x-forwarded-proto'] as string | undefined) ?? req.protocol)
      .split(',')[0]
      .trim()
      .toLowerCase();

    if (host === 'www.kenooptimizer.online') {
      return res.redirect(301, `${SITE_ORIGIN}${req.originalUrl}`);
    }
    if (host === 'kenooptimizer.online' && proto === 'http') {
      return res.redirect(301, `${SITE_ORIGIN}${req.originalUrl}`);
    }
    next();
  });

  // 2. Trailing slash removal, legacy path redirect & lowercase route normalization (301)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const pathname = req.path;

    // Ignore static assets, API routes, or Vite internal paths
    if (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/assets/') ||
      pathname.startsWith('/src/') ||
      pathname.startsWith('/@') ||
      pathname.includes('.')
    ) {
      return next();
    }

    const queryIdx = req.originalUrl.indexOf('?');
    const querySuffix = queryIdx !== -1 ? req.originalUrl.slice(queryIdx) : '';

    if (pathname === '/probabilites-guide' || pathname === '/probabilites-guide/') {
      return res.redirect(301, `/probabilites${querySuffix}`);
    }

    if (pathname.length > 1 && pathname.endsWith('/')) {
      const stripped = pathname.replace(/\/+$/, '');
      return res.redirect(301, `${stripped.toLowerCase()}${querySuffix}`);
    }

    if (pathname !== pathname.toLowerCase()) {
      return res.redirect(301, `${pathname.toLowerCase()}${querySuffix}`);
    }

    next();
  });

  // 3. Dynamic sitemap.xml & robots.txt
  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(buildSitemapXml());
  });

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(buildRobotsTxt());
  });

  // 4. Server-side Gemini guide assistant endpoint
  app.post('/api/guide-assistant', express.json({ limit: '64kb' }), handleGuideAssistantRequest);
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint introuvable.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const rawPathname = req.originalUrl.split('?')[0] || '/';
        const cleanPath = rawPathname.replace(/\/+$/, '') || '/';
        const isKnownRoute = VALID_PAGE_SLUGS.has(cleanPath);
        const targetSlug: PageSlug = isKnownRoute ? (cleanPath as PageSlug) : '/';

        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const html = injectRouteSeoIntoHtml(template, targetSlug, !isKnownRoute);

        res.status(isKnownRoute ? 200 : 404).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      }),
    );

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d',
      }),
    );

    app.get('*', (req, res) => {
      const rawPathname = req.originalUrl.split('?')[0] || '/';
      const cleanPath = rawPathname.replace(/\/+$/, '') || '/';
      const isKnownRoute = VALID_PAGE_SLUGS.has(cleanPath);
      const targetSlug: PageSlug = isKnownRoute ? (cleanPath as PageSlug) : '/';

      const html = injectRouteSeoIntoHtml(distIndexHtml, targetSlug, !isKnownRoute);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.status(isKnownRoute ? 200 : 404).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Keno Optimizer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
