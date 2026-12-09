import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCanonicalUrlForPath,
  buildMailtoLink,
  buildWhatsAppLink,
  generateSitemapXml,
  getActiveSocialLinks,
  getVisiblePublicGalleryCategories,
  normalizePhoneToTelHref,
  normalizeWhatsAppDigits,
  sanitizeSafeImageSrc,
  sanitizeSafeInternalRoute,
  sanitizeSlug,
  validateSafeExternalUrl,
} from '../src/utils/formatters';
import { resolveEffectiveTheme } from '../src/context/ThemeContext';
import {
  DEMO_SUBDOMAIN_HOST,
  isDemoHostname,
  isProductionIndexableHost,
  PRODUCTION_CANONICAL_ORIGIN,
} from '../src/config/env';
import { INITIAL_CMS_STATE } from '../src/data/cmsSeed';
import { DemoLocalStorageRepository } from '../src/services/cmsRepository';

function cloneSeed() {
  return JSON.parse(JSON.stringify(INITIAL_CMS_STATE)) as typeof INITIAL_CMS_STATE;
}

test('resolveEffectiveTheme loads dark/light from OS preference when unset and honours manual Light/Dark choice', () => {
  // No manual override: follows user's OS dark/light mode automatically
  assert.equal(resolveEffectiveTheme(null, true), 'dark');
  assert.equal(resolveEffectiveTheme(null, false), 'light');
  // Manual choice overrides OS preference
  assert.equal(resolveEffectiveTheme('light', true), 'light');
  assert.equal(resolveEffectiveTheme('light', false), 'light');
  assert.equal(resolveEffectiveTheme('dark', false), 'dark');
  assert.equal(resolveEffectiveTheme('dark', true), 'dark');
});

test('phone and WhatsApp formatters normalize Royal Detail 100 live numbers', () => {
  assert.equal(normalizePhoneToTelHref('067 815 7949'), 'tel:+27678157949');
  assert.equal(normalizePhoneToTelHref('+27 67 815 7949'), 'tel:+27678157949');
  assert.equal(normalizePhoneToTelHref(''), '');

  assert.equal(normalizeWhatsAppDigits('067 815 7949'), '27678157949');
  assert.equal(normalizeWhatsAppDigits('+27678157949'), '27678157949');
  assert.equal(normalizeWhatsAppDigits('0027678157949'), '27678157949');
  assert.equal(normalizeWhatsAppDigits(''), '');

  const waUrl = buildWhatsAppLink('+27678157949', 'Hello Royal Detail 100');
  assert.equal(waUrl, 'https://wa.me/27678157949?text=Hello%20Royal%20Detail%20100');
  assert.equal(buildWhatsAppLink('', 'Hello'), '');

  const mailto = buildMailtoLink('royaldetailer100@gmail.com', 'PPF Quote', 'Hi team');
  assert.equal(
    mailto,
    'mailto:royaldetailer100@gmail.com?subject=PPF%20Quote&body=Hi%20team'
  );
});

test('validateSafeExternalUrl allows https/http and blocks unsafe schemes', () => {
  assert.equal(validateSafeExternalUrl('').valid, true);
  assert.equal(validateSafeExternalUrl('https://www.instagram.com/royaldetail100').valid, true);
  assert.equal(validateSafeExternalUrl('javascript:alert(1)').valid, false);
  assert.equal(validateSafeExternalUrl('data:text/html,test').valid, false);
  assert.equal(validateSafeExternalUrl('not-a-url').valid, false);
});

test('sanitizeSafeImageSrc and sanitizeSafeInternalRoute block script/SVG/open-redirect payloads', () => {
  assert.equal(sanitizeSafeImageSrc('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeImageSrc('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeImageSrc('data:image/svg+xml,<svg onload=alert(1)>'), '');
  assert.equal(sanitizeSafeImageSrc('//evil.example/tracker.png'), '');
  assert.equal(
    sanitizeSafeImageSrc('/src/assets/images/blog/ppf-guide.jpg'),
    '/src/assets/images/blog/ppf-guide.jpg'
  );
  assert.equal(
    sanitizeSafeImageSrc('https://www.royaldetail100.co.za/photo.jpg'),
    'https://www.royaldetail100.co.za/photo.jpg'
  );
  assert.equal(
    sanitizeSafeImageSrc('data:image/jpeg;base64,/9j/4AAQSkZJRg=='),
    'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  );

  assert.equal(sanitizeSafeInternalRoute('/contact'), '/contact');
  assert.equal(sanitizeSafeInternalRoute('/blog/what-is-auto-detailing'), '/blog/what-is-auto-detailing');
  assert.equal(sanitizeSafeInternalRoute('javascript:alert(1)', '/contact'), '/contact');
  assert.equal(sanitizeSafeInternalRoute('//evil.example/phish', '/'), '/');
  assert.equal(sanitizeSlug('  Paint Protection Film Guide!  '), 'paint-protection-film-guide');
});

test('getActiveSocialLinks exposes verified Instagram/Facebook links and blocks unsafe or blank URLs', () => {
  const seed = cloneSeed();
  const footerLinks = getActiveSocialLinks(seed.socialLinks, 'footer');
  assert.equal(footerLinks.length, 2);
  assert.deepEqual(
    footerLinks.map((l) => l.platform),
    ['instagram', 'facebook']
  );

  const withUnsafe = [
    ...seed.socialLinks,
    {
      id: 'social-unsafe',
      platform: 'tiktok' as const,
      displayName: 'Unsafe',
      url: 'javascript:alert(1)',
      visible: true,
      showInHeader: true,
      showInFooter: true,
      showInContact: true,
      order: 9,
    },
  ];
  assert.equal(getActiveSocialLinks(withUnsafe, 'footer').length, 2);
});

test('getVisiblePublicGalleryCategories excludes hidden and empty categories', () => {
  const seed = cloneSeed();
  const visibleWithSeed = getVisiblePublicGalleryCategories(
    seed.galleryCategories,
    seed.galleryImages
  );
  assert.ok(visibleWithSeed.length >= 4);

  const withEmptyCategory = [
    ...seed.galleryCategories,
    {
      id: 'cat-empty',
      slug: 'empty-category',
      name: 'Empty Category',
      description: 'Has no images yet',
      order: 99,
      visible: true,
    },
  ];
  const filtered = getVisiblePublicGalleryCategories(withEmptyCategory, seed.galleryImages);
  assert.equal(
    filtered.some((c) => c.slug === 'empty-category'),
    false
  );
});

test('migrated blog inventory preserves all 9 articles (5 published, 4 draft) with unique WebP featured images, inline images, and clean links', () => {
  const seed = cloneSeed();
  assert.equal(seed.blogPosts.length, 9);

  const published = seed.blogPosts.filter((p) => p.status === 'published');
  const drafts = seed.blogPosts.filter((p) => p.status === 'draft');
  assert.equal(published.length, 5);
  assert.equal(drafts.length, 4);

  const slugs = new Set(seed.blogPosts.map((p) => p.slug));
  assert.equal(slugs.size, 9);

  // Every article must have a unique featured WebP image (no duplication across articles)
  const featuredImages = new Set(seed.blogPosts.map((p) => p.featuredImage));
  assert.equal(featuredImages.size, 9);

  let totalInlineImages = 0;
  for (const post of seed.blogPosts) {
    assert.ok(post.title.length > 15, `Missing title on ${post.slug}`);
    assert.ok(post.content.length > 3500, `Content too short on ${post.slug}`);
    assert.equal(post.content.includes('/lp/cape-town-auto-detailing'), false, `Dead GoDaddy LP link found in ${post.slug}`);
    assert.ok(
      post.featuredImage.startsWith('/src/assets/images/blog/') && post.featuredImage.endsWith('.webp'),
      `Optimized local WebP featured image missing on ${post.slug}`
    );
    assert.equal(post.ogImage, post.featuredImage, `OG image out of sync on ${post.slug}`);
    assert.ok(post.featuredImageAlt.length > 20, `Descriptive alt text missing on ${post.slug}`);
    assert.ok(Array.isArray(post.articleImages) && post.articleImages.length === 2, `Expected 2 inline images on ${post.slug}`);
    for (const inlineImg of post.articleImages) {
      totalInlineImages++;
      assert.ok(
        inlineImg.imageUrl.startsWith('/src/assets/images/blog/') && inlineImg.imageUrl.endsWith('.webp'),
        `Inline WebP image invalid on ${post.slug}`
      );
      assert.ok(inlineImg.altText.length > 20, `Inline alt text missing on ${post.slug}`);
    }
  }
  assert.equal(totalInlineImages, 18);
});

test('generateSitemapXml includes published blog posts and excludes draft blog posts, /admin, unpublished services, and demo host', () => {
  const seed = cloneSeed();
  const modified = {
    ...seed,
    services: seed.services.map((svc) =>
      svc.slug === 'vinyl-wraps' ? { ...svc, status: 'draft' as const } : svc
    ),
    pageSeo: [
      ...seed.pageSeo,
      {
        path: '/admin',
        label: 'Admin',
        seoTitle: 'Admin',
        metaDescription: 'Admin panel',
        ogTitle: 'Admin',
        ogDescription: 'Admin panel',
        ogImage: '',
        canonicalPath: '/admin',
        noIndex: false,
      },
    ],
  };

  const xml = generateSitemapXml(modified, PRODUCTION_CANONICAL_ORIGIN);
  assert.ok(xml.includes('<loc>https://www.royaldetail100.co.za/</loc>'));
  assert.ok(xml.includes('<loc>https://www.royaldetail100.co.za/services</loc>'));
  assert.ok(xml.includes('<loc>https://www.royaldetail100.co.za/comparisons</loc>'));
  assert.ok(xml.includes('<loc>https://www.royaldetail100.co.za/blog</loc>'));
  assert.ok(xml.includes('<loc>https://www.royaldetail100.co.za/blog/what-is-auto-detailing</loc>'));
  assert.ok(xml.includes('<loc>https://www.royaldetail100.co.za/blog/vinyl-wrapping-benefits</loc>'));
  // Draft campaign articles must be excluded from sitemap
  assert.equal(xml.includes('/blog/ppf-cape-town'), false);
  assert.equal(xml.includes('/blog/ceramic-coating-cape-town'), false);
  assert.equal(xml.includes('/blog/paint-correction-cape-town'), false);
  assert.equal(xml.includes('/blog/vinyl-wrapping-cape-town'), false);
  assert.equal(xml.includes('/admin'), false);
  assert.equal(xml.includes('/services/vinyl-wraps'), false);
  assert.equal(xml.includes(DEMO_SUBDOMAIN_HOST), false);
});

test('environment host helpers protect royaldetail100.krusone.com demo subdomain from accidental indexing', () => {
  assert.equal(DEMO_SUBDOMAIN_HOST, 'royaldetail100.krusone.com');
  assert.equal(isDemoHostname('royaldetail100.krusone.com'), true);
  assert.equal(isDemoHostname('royaldetail100-demo.krusone.com'), true);
  assert.equal(isDemoHostname('localhost'), true);
  assert.equal(isProductionIndexableHost('royaldetail100.krusone.com'), false);
  assert.equal(buildCanonicalUrlForPath('/blog'), 'https://www.royaldetail100.co.za/blog');
});

test('DemoLocalStorageRepository loads verified Royal Detail 100 contact, hours, and blog defaults', () => {
  const repo = new DemoLocalStorageRepository();
  assert.equal(repo.mode, 'browser-demo-local');
  const loaded = repo.load();
  assert.equal(loaded.siteSettings.businessName, 'Royal Detail 100');
  assert.equal(loaded.contact.phoneConfirmed, true);
  assert.equal(loaded.contact.phoneDisplay, '067 815 7949');
  assert.equal(loaded.contact.whatsappConfirmed, true);
  assert.equal(loaded.contact.whatsappNumber, '+27678157949');
  assert.equal(loaded.contact.emailConfirmed, true);
  assert.equal(loaded.contact.email, 'royaldetailer100@gmail.com');
  assert.equal(loaded.contact.hoursConfirmed, true);
  assert.equal(loaded.blogPosts.length, 9);
});
