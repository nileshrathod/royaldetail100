import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_SPA_ROUTES = [
  'services',
  'services/detailing-paint-correction',
  'services/paint-protection-film',
  'services/vinyl-wraps',
  'services/ceramic-coating',
  'gallery',
  'comparisons',
  'blog',
  'about',
  'contact',
  'privacy-policy',
  'admin',
];

function extractBlogSlugs(projectRoot: string): string[] {
  const blogPostsFile = path.resolve(projectRoot, 'src/data/blogPosts.ts');
  if (!fs.existsSync(blogPostsFile)) {
    return [];
  }
  const source = fs.readFileSync(blogPostsFile, 'utf8');
  const slugs = new Set<string>();
  const slugPattern = /^\s*slug:\s*['"]([a-z0-9-]+)['"]\s*,/gm;
  let match: RegExpExecArray | null;
  while ((match = slugPattern.exec(source)) !== null) {
    slugs.add(match[1]);
  }
  return Array.from(slugs);
}

export default defineConfig(() => {
  const rawBase = (process.env.VITE_BASE_PATH || '/').trim() || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const siteEnv = (process.env.VITE_SITE_ENV || 'demo').toLowerCase();
  const canonicalOrigin = (process.env.VITE_CANONICAL_ORIGIN || '').trim().replace(/\/+$/, '');

  return {
    base,
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'configure-env-html-metadata',
        transformIndexHtml(html) {
          let updated = html;
          if (canonicalOrigin) {
            updated = updated
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${canonicalOrigin}/" />`
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${canonicalOrigin}/" />`
              );
          }
          if (siteEnv !== 'production' && !/name="robots"/i.test(updated)) {
            updated = updated.replace(
              /<head>/,
              '<head>\n    <meta name="robots" content="noindex, nofollow" />'
            );
          }
          return updated;
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." resolve cleanly in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Generates GitHub Pages SPA fallback (404.html) and static route entry copies
      // so direct loads and browser refreshes on /blog/:slug, /services/:slug, /gallery,
      // /comparisons, and /admin return HTTP 200 on royaldetail100.krusone.com.
      {
        name: 'github-pages-spa-routes',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const indexHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexHtmlPath)) {
            return;
          }
          const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

          // Fallback for any dynamic or unknown path (React Router renders NotFoundPage for invalid paths)
          fs.writeFileSync(path.join(distDir, '404.html'), indexHtml, 'utf8');

          const blogRoutes = extractBlogSlugs(__dirname).map((slug) => `blog/${slug}`);
          const allRoutes = [...STATIC_SPA_ROUTES, ...blogRoutes];

          for (const routePath of allRoutes) {
            const targetDir = path.join(distDir, routePath);
            fs.mkdirSync(targetDir, {recursive: true});
            fs.writeFileSync(path.join(targetDir, 'index.html'), indexHtml, 'utf8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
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
