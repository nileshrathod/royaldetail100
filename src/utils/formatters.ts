import type {
  CmsState,
  ContactSettings,
  GalleryCategoryItem,
  GalleryImageItem,
  PageSeoEntry,
  SocialLinkItem,
} from '../types/cms';
import { PRODUCTION_CANONICAL_ORIGIN } from '../config/env';

/**
 * Normalizes a South African or international phone number into a valid `tel:` href.
 */
export function normalizePhoneToTelHref(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) {
    return `tel:${cleaned}`;
  }
  if (cleaned.startsWith('0') && cleaned.length >= 10) {
    return `tel:+27${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith('27') && cleaned.length >= 11) {
    return `tel:+${cleaned}`;
  }
  return `tel:${cleaned}`;
}

/**
 * Normalizes a WhatsApp number to E.164 digits only (without leading + or 0) for https://wa.me/.
 */
export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) {
    return `27${digits.slice(1)}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

export function buildWhatsAppLink(numberInput: string, message: string): string {
  const digits = normalizeWhatsAppDigits(numberInput);
  if (!digits) return '';
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildMailtoLink(email: string, subject: string, body: string): string {
  const trimmed = email.trim();
  if (!trimmed) return '';
  return `mailto:${trimmed}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function validateSafeExternalUrl(raw: string): { valid: boolean; reason?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, reason: 'URL must begin with https:// or http://' };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: 'Enter a valid full URL (e.g. https://instagram.com/handle)' };
  }
}

export function validateSafeInternalOrExternalPath(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  return validateSafeExternalUrl(trimmed).valid;
}

/**
 * Allows only safe root-relative paths, http(s) URLs, or raster base64 data URLs
 * (JPEG/PNG/WebP/AVIF). Explicitly blocks javascript:, data:text/html, and data:image/svg+xml.
 */
export function sanitizeSafeImageSrc(raw: string, fallback = ''): string {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (/^data:image\/(jpeg|jpg|png|webp|avif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (validateSafeExternalUrl(trimmed).valid) {
    return trimmed;
  }
  return fallback;
}

/**
 * Allows only safe single-leading-slash internal SPA routes (blocks javascript: and //evil.com).
 */
export function sanitizeSafeInternalRoute(raw: string, fallback = '/'): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return fallback;
}

export function getLocationSummaryFromContact(contact: ContactSettings): string {
  if (contact.addressConfirmed && contact.streetAddress.trim()) {
    const parts = [
      contact.streetAddress.trim(),
      contact.suburb.trim(),
      contact.city.trim(),
      contact.postalCode.trim(),
      contact.country.trim(),
    ].filter(Boolean);
    return parts.join(', ');
  }
  return `${contact.suburb}, ${contact.city}, ${contact.country} (exact street address pending owner confirmation)`;
}

export function getActiveSocialLinks(
  links: SocialLinkItem[],
  placement: 'header' | 'footer' | 'contact'
): SocialLinkItem[] {
  return [...links]
    .filter((item) => {
      if (!item.visible) return false;
      if (!item.url.trim()) return false;
      if (!validateSafeExternalUrl(item.url).valid) return false;
      if (placement === 'header') return item.showInHeader;
      if (placement === 'footer') return item.showInFooter;
      return item.showInContact;
    })
    .sort((a, b) => a.order - b.order);
}

/**
 * Returns only visible gallery categories that contain at least one published image
 * so the public site never displays empty categories.
 */
export function getVisiblePublicGalleryCategories(
  categories: GalleryCategoryItem[],
  images: GalleryImageItem[]
): GalleryCategoryItem[] {
  const publishedImages = images.filter((img) => img.status === 'published');
  const populatedSlugs = new Set(publishedImages.map((img) => img.categorySlug));
  return [...categories]
    .filter((cat) => cat.visible && populatedSlugs.has(cat.slug))
    .sort((a, b) => a.order - b.order);
}

export function buildCanonicalUrlForPath(
  pathname: string,
  origin: string = PRODUCTION_CANONICAL_ORIGIN
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const normalized = pathname === '/' ? '/' : `/${pathname.replace(/^\/+|\/+$/g, '')}`;
  return `${cleanOrigin}${normalized}`;
}

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Generates an XML sitemap containing ONLY published, indexable, canonical public URLs.
 * Automatically excludes /admin, drafts, archived services/articles, noIndex routes, and demo hosts.
 */
export function generateSitemapXml(
  state: CmsState,
  canonicalOrigin: string = PRODUCTION_CANONICAL_ORIGIN
): string {
  const unpublishedServicePaths = new Set(
    state.services.filter((svc) => svc.status !== 'published').map((svc) => svc.path)
  );

  const seenLocs = new Set<string>();
  const urlEntries: { loc: string; changefreq: string; priority: string; lastmod?: string }[] = [];

  for (const entry of state.pageSeo) {
    if (entry.noIndex) continue;
    if (entry.path.startsWith('/admin')) continue;
    if (unpublishedServicePaths.has(entry.path)) continue;
    const loc = buildCanonicalUrlForPath(entry.canonicalPath || entry.path, canonicalOrigin);
    if (seenLocs.has(loc)) continue;
    seenLocs.add(loc);
    const priority =
      entry.path === '/'
        ? '1.0'
        : entry.path.startsWith('/services/')
          ? '0.9'
          : entry.path === '/privacy-policy'
            ? '0.3'
            : '0.8';
    const changefreq = entry.path === '/privacy-policy' ? 'yearly' : 'monthly';
    urlEntries.push({ loc, changefreq, priority });
  }

  for (const post of state.blogPosts ?? []) {
    if (post.status !== 'published') continue;
    if (post.noIndex) continue;
    const slug = post.slug.trim();
    if (!slug) continue;
    const canonicalPath = post.canonicalPath?.trim() || `/blog/${slug}`;
    if (canonicalPath.startsWith('/admin')) continue;
    const loc = buildCanonicalUrlForPath(canonicalPath, canonicalOrigin);
    if (seenLocs.has(loc)) continue;
    seenLocs.add(loc);
    const lastmod = (post.updatedAt || post.publishedAt || '').slice(0, 10);
    urlEntries.push({
      loc,
      changefreq: 'monthly',
      priority: '0.7',
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(lastmod) ? lastmod : undefined,
    });
  }

  const urlNodes = urlEntries
    .map((entry) =>
      [
        '  <url>',
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        ...(entry.lastmod ? [`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`] : []),
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ].join('\n')
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes,
    '</urlset>',
  ].join('\n');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_DEMO_IMAGE_BYTES = 2.5 * 1024 * 1024; // 2.5 MB limit for safe local preview

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'Unsupported format. Upload JPEG, PNG, WebP, or AVIF images only.',
    };
  }
  if (file.size > MAX_DEMO_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Image exceeds 2.5 MB demonstration upload limit. Resize or compress before uploading.',
    };
  }
  return { valid: true };
}

function sanitizeNavItems(
  items: CmsState['navigation']['headerItems'],
  fallback: CmsState['navigation']['headerItems']
): CmsState['navigation']['headerItems'] {
  if (!Array.isArray(items)) return fallback;
  return items.map((item) => ({
    ...item,
    path: sanitizeSafeInternalRoute(item.path || '/', '/'),
    children: Array.isArray(item.children)
      ? item.children.map((child) => ({
          ...child,
          path: sanitizeSafeInternalRoute(child.path || '/', '/'),
        }))
      : undefined,
  }));
}

/**
 * Extracts and sanitizes a Search Console / Bing HTML meta verification token.
 * Accepts either the raw token or a pasted `<meta name="..." content="..." />` snippet.
 */
export function sanitizeVerificationToken(raw: string | undefined): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const contentMatch = trimmed.match(/content\s*=\s*["']([^"']+)["']/i);
  const candidate = contentMatch ? contentMatch[1].trim() : trimmed;
  return candidate.replace(/[^A-Za-z0-9._-]/g, '').slice(0, 128);
}

export interface SeoCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface PageSeoAuditResult {
  score: number;
  passedCount: number;
  totalCount: number;
  checks: SeoCheckItem[];
}

function textMatchesKeyword(haystack: string, keyword: string): boolean {
  const cleanHaystack = haystack.toLowerCase();
  const cleanKeyword = keyword.trim().toLowerCase();
  if (!cleanKeyword) return false;
  if (cleanHaystack.includes(cleanKeyword)) return true;
  const significantTokens = cleanKeyword
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !['and', 'the', 'for', 'with'].includes(token));
  if (significantTokens.length === 0) return false;
  return significantTokens.every((token) => cleanHaystack.includes(token));
}

export function evaluatePageSeoReadiness(entry: PageSeoEntry): PageSeoAuditResult {
  const focus = (entry.focusKeyword || '').trim();
  const titleLen = entry.seoTitle.trim().length;
  const descLen = entry.metaDescription.trim().length;

  const titleOk = titleLen >= 30 && titleLen <= 65;
  const descOk = descLen >= 115 && descLen <= 165;
  const focusDefined = focus.length >= 3;
  const keywordInTitle = focusDefined && textMatchesKeyword(entry.seoTitle, focus);
  const keywordInDesc = focusDefined && textMatchesKeyword(entry.metaDescription, focus);
  const ogImageOk = Boolean((entry.ogImage || '').trim());

  const checks: SeoCheckItem[] = [
    {
      id: 'meta-title',
      label: 'Meta title length (30–65 chars)',
      passed: titleOk,
      detail: `${titleLen} chars`,
    },
    {
      id: 'meta-description',
      label: 'Meta description length (115–165 chars)',
      passed: descOk,
      detail: `${descLen} chars`,
    },
    {
      id: 'focus-keyword',
      label: 'Primary target keyword defined',
      passed: focusDefined,
      detail: focusDefined ? `"${focus}"` : 'Add a target search phrase',
    },
    {
      id: 'keyword-in-title',
      label: 'Target keyword used in SEO title',
      passed: keywordInTitle,
      detail: focusDefined
        ? keywordInTitle
          ? 'Matched in title'
          : 'Include your primary keyword words in the SEO title'
        : 'Set a primary keyword first',
    },
    {
      id: 'keyword-in-desc',
      label: 'Target keyword used in meta description',
      passed: keywordInDesc,
      detail: focusDefined
        ? keywordInDesc
          ? 'Matched in description'
          : 'Work the primary keyword naturally into the description'
        : 'Set a primary keyword first',
    },
    {
      id: 'og-image',
      label: 'Open Graph social preview image set',
      passed: ogImageOk,
      detail: ogImageOk ? 'Configured' : 'Add an OG image path',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    score: Math.round((passedCount / checks.length) * 100),
    passedCount,
    totalCount: checks.length,
    checks,
  };
}

/**
 * Sanitizes all URL, route, and image fields across a loaded or imported CMS state
 * to defend against unsafe schemes (javascript:, data:image/svg+xml, protocol-relative URLs).
 */
export function sanitizeCmsState(state: CmsState, fallback: CmsState): CmsState {
  const safeMapsUrl =
    state.contact.googleMapsDirectionsUrl &&
    validateSafeExternalUrl(state.contact.googleMapsDirectionsUrl).valid
      ? state.contact.googleMapsDirectionsUrl.trim()
      : '';

  return {
    ...state,
    siteSettings: {
      ...state.siteSettings,
      logoUrl: sanitizeSafeImageSrc(state.siteSettings.logoUrl || ''),
      defaultOgImage: sanitizeSafeImageSrc(
        state.siteSettings.defaultOgImage || fallback.siteSettings.defaultOgImage,
        fallback.siteSettings.defaultOgImage
      ),
      announcementLinkUrl: sanitizeSafeInternalRoute(
        state.siteSettings.announcementLinkUrl || '/contact',
        '/contact'
      ),
      headerCtaPath: sanitizeSafeInternalRoute(
        state.siteSettings.headerCtaPath || '/contact',
        '/contact'
      ),
      googleSiteVerification: sanitizeVerificationToken(state.siteSettings.googleSiteVerification),
      bingSiteVerification: sanitizeVerificationToken(state.siteSettings.bingSiteVerification),
    },
    contact: {
      ...state.contact,
      googleMapsDirectionsUrl: safeMapsUrl,
    },
    navigation: {
      headerItems: sanitizeNavItems(
        state.navigation.headerItems,
        fallback.navigation.headerItems
      ),
      footerStudioItems: sanitizeNavItems(
        state.navigation.footerStudioItems,
        fallback.navigation.footerStudioItems
      ),
    },
    homePage: {
      ...state.homePage,
      heroImage: sanitizeSafeImageSrc(
        state.homePage.heroImage || fallback.homePage.heroImage,
        fallback.homePage.heroImage
      ),
      heroPrimaryCtaPath: sanitizeSafeInternalRoute(
        state.homePage.heroPrimaryCtaPath || '/contact',
        '/contact'
      ),
      heroSecondaryCtaPath: sanitizeSafeInternalRoute(
        state.homePage.heroSecondaryCtaPath || '/services',
        '/services'
      ),
    },
    aboutPage: {
      ...state.aboutPage,
      heroImage: sanitizeSafeImageSrc(
        state.aboutPage.heroImage || fallback.aboutPage.heroImage,
        fallback.aboutPage.heroImage
      ),
    },
    services: Array.isArray(state.services)
      ? state.services.map((svc, idx) => {
          const fb = fallback.services[idx] ?? fallback.services[0];
          return {
            ...svc,
            path: sanitizeSafeInternalRoute(svc.path || fb?.path || '/services', '/services'),
            image: sanitizeSafeImageSrc(svc.image || fb?.image || '', fb?.image || ''),
          };
        })
      : fallback.services,
    socialLinks: Array.isArray(state.socialLinks)
      ? state.socialLinks.map((item) => ({
          ...item,
          url: validateSafeExternalUrl(item.url || '').valid ? (item.url || '').trim() : '',
        }))
      : fallback.socialLinks,
    galleryImages: Array.isArray(state.galleryImages)
      ? state.galleryImages.map((img) => ({
          ...img,
          imageUrl: sanitizeSafeImageSrc(img.imageUrl || ''),
        }))
      : fallback.galleryImages,
    comparisons: Array.isArray(state.comparisons)
      ? state.comparisons.map((cmp) => ({
          ...cmp,
          beforeImageUrl: sanitizeSafeImageSrc(cmp.beforeImageUrl || ''),
          afterImageUrl: sanitizeSafeImageSrc(cmp.afterImageUrl || ''),
        }))
      : fallback.comparisons,
    pageSeo: Array.isArray(state.pageSeo)
      ? state.pageSeo.map((seo) => ({
          ...seo,
          path: sanitizeSafeInternalRoute(seo.path || '/', '/'),
          canonicalPath: sanitizeSafeInternalRoute(seo.canonicalPath || seo.path || '/', '/'),
          ogImage: sanitizeSafeImageSrc(
            seo.ogImage || fallback.siteSettings.defaultOgImage,
            fallback.siteSettings.defaultOgImage
          ),
        }))
      : fallback.pageSeo,
    blogPosts: Array.isArray(state.blogPosts)
      ? state.blogPosts.map((post) => ({
          ...post,
          featuredImage: sanitizeSafeImageSrc(post.featuredImage || ''),
          ogImage: sanitizeSafeImageSrc(post.ogImage || ''),
          canonicalPath: post.canonicalPath
            ? sanitizeSafeInternalRoute(post.canonicalPath, `/blog/${post.slug}`)
            : undefined,
          articleImages: Array.isArray(post.articleImages)
            ? post.articleImages.map((img, idx) => ({
                ...img,
                imageUrl: sanitizeSafeImageSrc(img.imageUrl || ''),
                order: typeof img.order === 'number' ? img.order : idx + 1,
                afterSectionIndex:
                  typeof img.afterSectionIndex === 'number' ? img.afterSectionIndex : idx + 1,
                isIllustrativeAsset: Boolean(img.isIllustrativeAsset),
              }))
            : [],
          relatedServicePath: post.relatedServicePath
            ? sanitizeSafeInternalRoute(post.relatedServicePath, '/services')
            : undefined,
        }))
      : fallback.blogPosts,
  };
}
