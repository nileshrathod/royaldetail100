# Royal Detail 100 — Website, Blog Migration & Client-Review CMS Demonstration

Production-ready React 19, TypeScript, Vite 8, and Tailwind CSS v4 website for **Royal Detail 100**, an automotive detailing and vehicle protection studio in Brackenfell, Cape Town, South Africa.

- **GitHub Repository:** `royaldetail100`
- **Client-Review Demonstration Subdomain:** `https://royaldetail100.krusone.com` (`noindex, nofollow` enabled automatically)
- **Original / Intended Production Domain:** `https://www.royaldetail100.co.za` (do not alter live hosting or DNS until owner approval)

---

## 1. Project Overview & Included Capabilities

### Verified Contact Details, Hours & Social Links
Synced directly from `https://www.royaldetail100.co.za/contact` and `https://www.royaldetail100.co.za/`:
- **Phone & WhatsApp:** `067 815 7949` (`tel:+27678157949`, `https://wa.me/27678157949`)
- **Email:** `royaldetailer100@gmail.com`
- **Service Area:** Brackenfell, Cape Town, Western Cape `7560` (exact street number flagged for owner confirmation prior to production launch)
- **Opening Hours:** Mon–Fri `7:00 AM – 7:00 PM`, Sat `7:00 AM – 1:00 PM`, Sun Closed
- **Social Profiles:** Instagram (`https://www.instagram.com/royaldetail100`), Facebook (`https://www.facebook.com/royaldetail100`)

### Automatic & Manual Light / Dark Theme
- Automatically loads in **Dark** mode when the visitor's OS/browser prefers dark mode and **Light** mode when the OS/browser prefers light mode (`prefers-color-scheme`), updating live on OS changes until the visitor clicks the switcher.
- Compact single-icon **Sun / Moon** theme button in the header with accessible `aria-label` and hover/focus tooltip (no text labels beside the icon).
- Prevents flash of unstyled/wrong theme via an early inline script in `index.html`.

### Complete Blog Migration (`/blog` & `/blog/:slug`)
All **9 full-length articles** discovered on `https://www.royaldetail100.co.za/` were extracted verbatim along with their 9 original featured JPEG images stored locally in `src/assets/images/blog/`:
- **5 Published Articles** (live on `/blog` and included in `public/sitemap.xml`):
  1. `/blog/what-is-auto-detailing`
  2. `/blog/importance-of-regular-detailing`
  3. `/blog/paint-protection-film-guide`
  4. `/blog/ceramic-coatings-explained`
  5. `/blog/vinyl-wrapping-benefits`
- **4 Scheduled / Draft Campaign Articles** (preserved in `src/data/blogPosts.ts` with `status: 'draft'`, editable and previewable inside `/admin`, strictly excluded from public `/blog`, public direct visits, and `public/sitemap.xml`):
  6. `/blog/ppf-cape-town`
  7. `/blog/ceramic-coating-cape-town`
  8. `/blog/paint-correction-cape-town`
  9. `/blog/vinyl-wrapping-cape-town`
- **Safe Rendering**: Rendered through a pure React Markdown parser (`src/components/MarkdownRenderer.tsx`) with zero `dangerouslySetInnerHTML` and strict URL scheme allow-listing.
- **Media Licensing Note**: The 9 migrated blog JPEGs originated from the existing GoDaddy Airo website and are flagged (`imageOwnershipPendingVerification: true`) in `/admin` so the owner can confirm licensing or replace them before production cutover.

### Multi-Image Gallery & Interactive Before / After Comparisons
- **Gallery (`/gallery`)**: Clearly labelled demonstration photographs across dynamic non-empty categories, with keyboard and swipe lightbox support.
- **Before & After (`/comparisons`)**: Accessible split-image comparison sliders (`src/components/BeforeAfterSlider.tsx`) with clearly labelled demonstration assets kept separate from authentic client work.

### Client-Review CMS Admin Dashboard (`/admin`)
- Built on a modular `CmsRepository` interface (`src/services/cmsRepository.ts`) so a production database, server-side authentication, and cloud object storage can be plugged in after client approval without rewriting UI components.
- **Demonstration Disclosure**: In this pre-approval build, edits made in `/admin` persist only in the current browser's `localStorage` (`rd100_cms_demo_v3`) and do not sync across devices or visitors. Includes JSON Backup Export / Import (with strict URL/image sanitization) and Reset to Defaults.
- **Admin Modules**: Dashboard, Site/Theme/Legal, Navigation & Footer, Pages & Services, **Blog Manager** (Markdown editor, live preview, SEO snippet preview, media-rights flag), Gallery Manager, Before & After Manager, Contact & Social Media, and SEO & Sitemap Manager.

---

## 2. Project Structure

```text
├── index.html                  # Early theme init (no FOUC), fonts, metadata, baseline JSON-LD, <noscript> nav
├── public/
│   ├── _headers                # Security & /admin noindex headers (Cloudflare Pages / Netlify)
│   ├── _redirects              # SPA fallback routing (Cloudflare Pages / Netlify)
│   ├── robots.txt              # Allows public routes, disallows /admin, references sitemap.xml
│   └── sitemap.xml             # 17 canonical production URLs (12 pages/services + 5 published blog posts)
├── src/
│   ├── admin/                  # Modular /admin CMS editors (9 dedicated sections including Blog Manager)
│   ├── assets/images/          # 11 studio demo images + 9 migrated blog images in blog/
│   ├── components/             # Shared UI (Header, Footer, ThemeSwitcher, MarkdownRenderer, BeforeAfterSlider, SeoHead)
│   ├── config/env.ts           # Separates royaldetail100.krusone.com demo vs www.royaldetail100.co.za production
│   ├── context/                # CmsContext.tsx & ThemeContext.tsx
│   ├── data/                   # blogPosts.ts (9 migrated articles), cmsSeed.ts, services, FAQs
│   ├── pages/                  # Public pages (incl. BlogPage & BlogPostPage) + AdminPage
│   ├── services/cmsRepository.ts # Modular repository interface + browser-local demo adapter
│   ├── types/cms.ts            # Strict TypeScript interfaces for all CMS entities
│   └── utils/formatters.ts     # Phone/WhatsApp formatters, URL/image sanitizers, sitemap generator
├── tests/cms.test.ts           # Automated unit tests (Node built-in test runner via tsx)
├── vercel.json                 # SPA rewrite rules + matching HTTP security headers for Vercel
└── vite.config.ts              # Vite build config with base-path support and recursive asset copy plugin
```

---

## 3. Local Development, Build & Test Commands

```bash
# 1. Install dependencies
npm install

# 2. Run local development server (http://localhost:3000)
npm run dev

# 3. Run TypeScript type check
npm run lint

# 4. Run automated unit tests (blog migration, sitemap, sanitizers, theme, env guards)
npm test

# 5. Build production static bundle into dist/
npm run build

# 6. Preview production bundle locally
npm run preview
```

---

## 4. Environment Variables

See `.env.example`. Never commit `.env` files or secrets to GitHub.

| Variable | Demo (`royaldetail100.krusone.com`) | Production (`www.royaldetail100.co.za`) | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_SITE_ENV` | `demo` | `production` | Forces `noindex, nofollow` and demo disclosure banner whenever not set to `production` on the canonical host |
| `VITE_CANONICAL_ORIGIN` | `https://www.royaldetail100.co.za` | `https://www.royaldetail100.co.za` | Canonical origin used for `<link rel="canonical">` and sitemap XML export |
| `VITE_BASE_PATH` | `/` | `/` | Vite asset base path (keep `/` for subdomain and root domain hosting) |

---

## 5. GitHub Repository Publishing (`royaldetail100`)

Create a new empty repository named **`royaldetail100`** on GitHub (do not initialize it with a README or `.gitignore` on GitHub), then run:

```bash
git init
git add .
git status
git commit -m "Royal Detail 100: website, migrated blog, SEO hardening, and client-review CMS demo"
git branch -M main
git remote add origin https://github.com/<your-github-username-or-org>/royaldetail100.git
git push -u origin main
```

Before pushing, confirm via `git status` that `.env`, `node_modules/`, and `dist/` are ignored by `.gitignore`.

---

## 6. Subdomain Deployment (`https://royaldetail100.krusone.com`)

Compatible with **Cloudflare Pages**, **Netlify**, or **Vercel** (zero server runtime required for the client demonstration):

1. Connect the `royaldetail100` GitHub repository (`main` branch) to your chosen static hosting provider.
2. Set build configuration:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Node Version:** `20` or `22`
3. Configure Demo Environment Variables in the hosting dashboard:
   - `VITE_SITE_ENV=demo`
   - `VITE_CANONICAL_ORIGIN=https://www.royaldetail100.co.za`
   - `VITE_BASE_PATH=/`
4. Attach custom domain **`royaldetail100.krusone.com`** in the hosting dashboard.
5. **DNS Configuration (in your DNS provider for `krusone.com`)**:
   - Add a `CNAME` record for host **`royaldetail100`** pointing to the **exact target hostname provided by your hosting dashboard** (never invent or copy a target hostname from another project).
   - If your host requires a domain-verification `TXT` record, add the exact token displayed in the hosting dashboard.
6. Wait for DNS propagation and automatic HTTPS/TLS certificate provisioning.
7. **SPA Routing & Security Headers**:
   - Cloudflare Pages & Netlify automatically apply `public/_redirects` (SPA fallback) and `public/_headers` (security headers + `/admin` `X-Robots-Tag: noindex, nofollow`).
   - Vercel automatically applies `vercel.json` (SPA rewrites + matching security headers).

---

## 7. Demo Indexing Restrictions & Private Access Protection

- The app automatically outputs `<meta name="robots" content="noindex, nofollow">` whenever accessed on `royaldetail100.krusone.com`, `royaldetail100-demo.krusone.com`, `localhost`, or whenever `VITE_SITE_ENV !== 'production'`.
- **Important Security Note**: `robots.txt` and `noindex` meta tags advise compliant search engines not to index the site, **they are not access control**. If you want `royaldetail100.krusone.com` restricted strictly to the client and KRUSONE team, enable hosting-level access protection:
  - **Cloudflare Pages:** Enable Cloudflare Zero Trust / Access policy for `royaldetail100.krusone.com`.
  - **Vercel:** Enable Deployment Protection / Password Protection.
  - **Netlify:** Enable Site Access / Password Protection.

---

## 8. Post-Deployment Verification Checklist (`royaldetail100.krusone.com`)

After deploying to `https://royaldetail100.krusone.com`, verify manually:
1. HTTPS loads cleanly with a valid TLS certificate and no mixed-content warnings.
2. Refreshing deep routes directly returns HTTP 200 (not 404):
   - `/services/paint-protection-film`
   - `/blog`
   - `/blog/what-is-auto-detailing`
   - `/gallery`
   - `/comparisons`
   - `/contact`
   - `/admin`
3. Draft blog routes (e.g., `/blog/ppf-cape-town`) display the 404 page to public visitors and only render when previewed via `/admin` (`?preview=1`).
4. `<meta name="robots" content="noindex, nofollow">` is present in the DOM on `royaldetail100.krusone.com`.
5. Response headers include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
6. All 11 studio demo images and all 9 migrated blog images load cleanly in both Light and Dark themes.
7. Single-icon theme switcher defaults to the visitor's OS dark/light theme and toggles cleanly.

---

## 9. SEO & Client-Rendered SPA Pre-rendering Note

- This project is a Vite + React SPA. `index.html` ships static baseline `AutoRepair` JSON-LD and `<noscript>` crawlable links for all public pages and the 5 published blog articles, while `SeoHead.tsx` updates `<title>`, meta description, canonical link, Open Graph / Twitter tags, and per-page `Service` / `FAQPage` / `BlogPosting` / `BreadcrumbList` JSON-LD on navigation.
- Modern Googlebot executes JavaScript SPAs, **however social media link unfurlers (WhatsApp, Facebook, LinkedIn, X) do not execute client-side JavaScript** and will read the static tags in `index.html` on deep links. Before production launch on `www.royaldetail100.co.za`, consider enabling lightweight static pre-rendering for public routes and blog articles (e.g., `vite-ssg` or edge HTML metadata injection) so every article displays its own featured image and title when shared on WhatsApp or Facebook.

---

## 10. Future Production Cutover (`www.royaldetail100.co.za`) — After Owner Approval

Do **not** modify `www.royaldetail100.co.za` or its DNS during client review. When the owner approves the build and production infrastructure:

1. **Content & Media Sign-Off**:
   - Confirm exact Brackenfell street address for public display.
   - Replace clearly labelled demonstration gallery and before/after photos with real Royal Detail 100 studio & client vehicle photos.
   - Confirm licensing for the 9 GoDaddy Airo blog images or replace them with owner-licensed photography.
   - Decide whether to publish the 4 draft Cape Town campaign articles (`ppf-cape-town`, `ceramic-coating-cape-town`, `paint-correction-cape-town`, `vinyl-wrapping-cape-town`).
2. **Backend Integration (Replace Demo Adapter)**:
   - Implement a real server-backed adapter for `CmsRepository` in `src/services/cmsRepository.ts` (PostgreSQL / Supabase / Cloud SQL + server-verified authentication + role-based access control + cloud media storage with server-side MIME/size validation).
   - Remove the client-side demo admin login before exposing `/admin` in production.
3. **Production Deployment & Redirects**:
   - Provision a separate production project with `VITE_SITE_ENV=production`, `VITE_CANONICAL_ORIGIN=https://www.royaldetail100.co.za`, `VITE_BASE_PATH=/`.
   - Export and commit the final `public/sitemap.xml` from `/admin` → **SEO & Sitemap**.
   - **Redirects**: All 9 blog articles keep their exact original `/blog/<slug>` URLs (zero blog redirects needed). Configure a `301` redirect from legacy GoDaddy Airo path `/lp/cape-town-auto-detailing` → `/contact` at the hosting/edge layer.
   - Configure apex `royaldetail100.co.za` → `https://www.royaldetail100.co.za` `301` redirect.
4. **Safe DNS Cutover**:
   - Lower existing DNS TTL to `300` seconds 24 hours ahead.
   - Back up **all** existing GoDaddy DNS records (`A`, `CNAME`, `MX`, `TXT`/`SPF`/`DKIM`). **Never modify or delete `MX` or email `TXT` records.**
   - Apply the exact `CNAME`/`A` records provided by the production host for `www.royaldetail100.co.za`.
   - Verify TLS, canonical tags, `robots.txt`, `sitemap.xml`, and submit `https://www.royaldetail100.co.za/sitemap.xml` in Google Search Console.

---

## 11. Rollback Procedure

- **Demo Rollback (`royaldetail100.krusone.com`)**: In Cloudflare Pages, Netlify, or Vercel, open **Deployments**, select the previous healthy deployment, and click **Rollback** (or run `git revert <commit>` and push to `main`).
- **Production Cutover Rollback (`www.royaldetail100.co.za`)**: Restore the previously backed-up GoDaddy web `A` and `CNAME` records in DNS (keeping `MX` and email `TXT` records untouched). With a pre-lowered 300-second TTL, traffic reverts to the original GoDaddy website within minutes.
