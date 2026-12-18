import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {INITIAL_CMS_STATE} from './src/data/cmsSeed';
import {
  applyRouteSpecToHtml,
  buildAllStaticRouteSpecs,
  generateEnvSitemapXml,
  generateRobotsTxtForEnv,
} from './src/utils/staticRouteHtml';

const PROJECT_ROOT = import.meta.dirname;
const PRODUCTION_ORIGIN = 'https://www.royaldetail100.co.za';
const DEMO_ORIGIN = 'https://royaldetail100.krusone.com';

export default defineConfig(() => {
  const rawBase = (process.env.VITE_BASE_PATH || '/').trim() || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const siteEnv = (process.env.VITE_SITE_ENV || 'demo').toLowerCase();
  const canonicalOrigin = (
    process.env.VITE_CANONICAL_ORIGIN ||
    (siteEnv === 'production' ? PRODUCTION_ORIGIN : DEMO_ORIGIN)
  )
    .trim()
    .replace(/\/+$/, '');

  return {
    base,
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'icons-vendor';
            }
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." resolve cleanly in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(PROJECT_ROOT, 'dist');
          const srcAssets = path.resolve(PROJECT_ROOT, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Generates route-specific static HTML (unique titles, descriptions, canonicals,
      // Open Graph, JSON-LD, and full prerendered blog article content), 404.html fallback,
      // and environment-accurate robots.txt + sitemap.xml.
      {
        name: 'github-pages-static-seo-and-routes',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(PROJECT_ROOT, 'dist');
          const indexHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexHtmlPath)) {
            return;
          }
          const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
          const specs = buildAllStaticRouteSpecs(INITIAL_CMS_STATE, canonicalOrigin, siteEnv);
          const verificationOptions = {
            googleSiteVerification:
              process.env.VITE_GSC_VERIFICATION ||
              INITIAL_CMS_STATE.siteSettings.googleSiteVerification ||
              '',
            bingSiteVerification:
              process.env.VITE_BING_VERIFICATION ||
              INITIAL_CMS_STATE.siteSettings.bingSiteVerification ||
              '',
          };

          for (const spec of specs) {
            const renderedHtml = applyRouteSpecToHtml(
              templateHtml,
              spec,
              canonicalOrigin,
              verificationOptions
            );
            if (spec.routePath === '/') {
              fs.writeFileSync(indexHtmlPath, renderedHtml, 'utf8');
            } else {
              const relativeRoute = spec.routePath.replace(/^\/+/, '');
              const targetDir = path.join(distDir, relativeRoute);
              fs.mkdirSync(targetDir, {recursive: true});
              fs.writeFileSync(path.join(targetDir, 'index.html'), renderedHtml, 'utf8');
            }
          }

          // SPA 404 fallback (always noindex so unknown URLs never index)
          const notFoundHtml = applyRouteSpecToHtml(
            templateHtml,
            {
              routePath: '/404',
              title: 'Page Not Found | Royal Detail 100 Cape Town',
              description: 'The requested page could not be found on Royal Detail 100.',
              canonicalPath: '/',
              ogType: 'website',
              ogTitle: 'Page Not Found | Royal Detail 100',
              ogDescription: 'The requested page could not be found on Royal Detail 100.',
              ogImage: INITIAL_CMS_STATE.siteSettings.defaultOgImage,
              noIndex: true,
              jsonLdGraph: [],
              bodyHtml:
                '<main><h1>Page Not Found</h1><p>Return to <a href="/">Royal Detail 100 Home</a>.</p></main>',
            },
            canonicalOrigin
          );
          fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

          // Environment-accurate robots.txt & sitemap.xml
          fs.writeFileSync(
            path.join(distDir, 'robots.txt'),
            generateRobotsTxtForEnv(siteEnv, canonicalOrigin),
            'utf8'
          );
          fs.writeFileSync(
            path.join(distDir, 'sitemap.xml'),
            generateEnvSitemapXml(INITIAL_CMS_STATE, canonicalOrigin),
            'utf8'
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(PROJECT_ROOT, '.'),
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
