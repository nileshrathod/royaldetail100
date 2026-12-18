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

test('sanitizeCmsState neutralizes unsafe URLs across homePage, comparisons, navigation, contact, and blogPosts', async () => {
  const { sanitizeCmsState } = await import('../src/utils/formatters');
  const seed = cloneSeed();
  const malicious = cloneSeed();
  malicious.homePage.heroImage = 'javascript:alert(1)';
  malicious.homePage.heroPrimaryCtaPath = '//evil.example/phish';
  malicious.aboutPage.heroImage = 'data:image/svg+xml,<svg onload=alert(1)>';
  malicious.contact.googleMapsDirectionsUrl = 'javascript:alert(document.cookie)';
  malicious.comparisons[0].beforeImageUrl = 'javascript:alert(1)';
  malicious.comparisons[0].afterImageUrl = 'data:text/html,<script>alert(1)</script>';
  malicious.navigation.headerItems[0].path = '//evil.example/nav';
  malicious.blogPosts[0].featuredImage = 'javascript:alert(1)';

  const cleaned = sanitizeCmsState(malicious, seed);
  assert.equal(cleaned.homePage.heroImage, seed.homePage.heroImage);
  assert.equal(cleaned.homePage.heroPrimaryCtaPath, '/contact');
  assert.equal(cleaned.aboutPage.heroImage, seed.aboutPage.heroImage);
  assert.equal(cleaned.contact.googleMapsDirectionsUrl, '');
  assert.equal(cleaned.comparisons[0].beforeImageUrl, '');
  assert.equal(cleaned.comparisons[0].afterImageUrl, '');
  assert.equal(cleaned.navigation.headerItems[0].path, '/');
  assert.equal(cleaned.blogPosts[0].featuredImage, '');
});

test('static route generator produces full prerendered blog articles, /before-after alias, and environment-safe robots directives', async () => {
  const {
    buildAllStaticRouteSpecs,
    generateRobotsTxtForEnv,
    generateEnvSitemapXml,
  } = await import('../src/utils/staticRouteHtml');
  const seed = cloneSeed();

  // Demo environment blocks search indexing
  const demoRobots = generateRobotsTxtForEnv('demo', 'https://royaldetail100.krusone.com');
  assert.ok(demoRobots.includes('Disallow: /'));
  assert.ok(demoRobots.includes('Sitemap: https://royaldetail100.krusone.com/sitemap.xml'));

  const demoSitemap = generateEnvSitemapXml(seed, 'https://royaldetail100.krusone.com');
  assert.ok(demoSitemap.includes('<loc>https://royaldetail100.krusone.com/blog/what-is-auto-detailing</loc>'));
  assert.equal(demoSitemap.includes('www.royaldetail100.co.za'), false);

  const demoSpecs = buildAllStaticRouteSpecs(seed, 'https://royaldetail100.krusone.com', 'demo');
  assert.ok(demoSpecs.every((s) => s.noIndex === true));
  const beforeAfterSpec = demoSpecs.find((s) => s.routePath === '/before-after');
  assert.ok(beforeAfterSpec);
  assert.equal(beforeAfterSpec.canonicalPath, '/comparisons');
  assert.equal(beforeAfterSpec.redirectTo, '/comparisons');

  // Production environment allows public pages & published articles, blocks /admin & drafts
  const prodRobots = generateRobotsTxtForEnv('production', 'https://www.royaldetail100.co.za');
  assert.ok(prodRobots.includes('Allow: /'));
  assert.ok(prodRobots.includes('Disallow: /admin'));

  const prodSpecs = buildAllStaticRouteSpecs(seed, 'https://www.royaldetail100.co.za', 'production');
  const articleSpec = prodSpecs.find((s) => s.routePath === '/blog/what-is-auto-detailing');
  assert.ok(articleSpec);
  assert.equal(articleSpec.noIndex, false);
  assert.equal(articleSpec.ogType, 'article');
  assert.ok(articleSpec.bodyHtml.includes('<h1>'));
  assert.ok(articleSpec.bodyHtml.includes('<h2>'));
  assert.ok(articleSpec.bodyHtml.includes('<img '));
  assert.ok(articleSpec.jsonLdGraph.some((n) => n['@type'] === 'BlogPosting'));

  const draftSpec = prodSpecs.find((s) => s.routePath === '/blog/ppf-cape-town');
  assert.ok(draftSpec);
  assert.equal(draftSpec.noIndex, true);

  const adminSpec = prodSpecs.find((s) => s.routePath === '/admin');
  assert.ok(adminSpec);
  assert.equal(adminSpec.noIndex, true);
});

test('applyRouteSpecToHtml preserves critical head tags while updating title, meta, OG, JSON-LD, and prerendered article HTML', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { applyRouteSpecToHtml, buildAllStaticRouteSpecs } = await import(
    '../src/utils/staticRouteHtml'
  );
  const templateHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const seed = cloneSeed();

  const demoSpecs = buildAllStaticRouteSpecs(seed, 'https://royaldetail100.krusone.com', 'demo');
  const articleSpec = demoSpecs.find((s) => s.routePath === '/blog/what-is-auto-detailing');
  assert.ok(articleSpec);

  const rendered = applyRouteSpecToHtml(
    templateHtml,
    articleSpec,
    'https://royaldetail100.krusone.com'
  );

  // Critical head tags from index.html must never be stripped
  assert.ok(rendered.includes('<meta charset="UTF-8" />'));
  assert.ok(rendered.includes('<meta name="viewport" content="width=device-width, initial-scale=1.0" />'));
  assert.ok(rendered.includes('<link rel="icon" href="/favicon.ico" sizes="48x48" />'));
  assert.ok(rendered.includes('<link rel="icon" type="image/png" href="/favicon.png" sizes="192x192" />'));
  assert.ok(rendered.includes('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />'));
  assert.ok(rendered.includes('<meta name="referrer" content="strict-origin-when-cross-origin" />'));
  assert.ok(rendered.includes('rd100_theme_preference'));

  // Authentic Royal Detail 100 logo must be configured as default and present locally
  assert.equal(seed.siteSettings.logoUrl, '/src/assets/images/royal-detail-100-logo.webp');
  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), 'src/assets/images/royal-detail-100-logo.webp')),
    true
  );

  // Route-specific SEO metadata and prerendered content
  assert.ok(rendered.includes('<meta name="robots" content="noindex, nofollow" />'));
  assert.ok(
    rendered.includes(
      '<link rel="canonical" href="https://royaldetail100.krusone.com/blog/what-is-auto-detailing" />'
    )
  );
  assert.ok(rendered.includes('<meta property="og:type" content="article" />'));
  assert.ok(
    rendered.includes(
      '<meta property="og:url" content="https://royaldetail100.krusone.com/blog/what-is-auto-detailing" />'
    )
  );
  assert.ok(rendered.includes('"@type":"BlogPosting"'));
  assert.ok(rendered.includes('data-prerender="static"'));
  assert.ok(rendered.includes('<h1>'));
  assert.ok(rendered.includes('<h2>'));
  assert.ok(rendered.includes('<img '));

  // Build-time Google Search Console & Bing verification meta injection
  const withVerification = applyRouteSpecToHtml(
    templateHtml,
    articleSpec,
    'https://royaldetail100.krusone.com',
    {
      googleSiteVerification: '<meta name="google-site-verification" content="gsc_Token-12345" />',
      bingSiteVerification: 'BING987654',
    }
  );
  assert.ok(
    withVerification.includes('<meta name="google-site-verification" content="gsc_Token-12345" />')
  );
  assert.ok(withVerification.includes('<meta name="msvalidate.01" content="BING987654" />'));
});

test('sanitizeVerificationToken and evaluatePageSeoReadiness safely validate GSC tokens and page keyword readiness', async () => {
  const { sanitizeVerificationToken, evaluatePageSeoReadiness } = await import(
    '../src/utils/formatters'
  );
  assert.equal(
    sanitizeVerificationToken('<meta name="google-site-verification" content="abc_123-XYZ" />'),
    'abc_123-XYZ'
  );
  assert.equal(sanitizeVerificationToken('"><script>alert(1)</script>'), 'scriptalert1script');
  assert.equal(sanitizeVerificationToken('   '), '');

  const homeSeo = cloneSeed().pageSeo.find((p) => p.path === '/');
  assert.ok(homeSeo);
  const audit = evaluatePageSeoReadiness(homeSeo);
  assert.equal(audit.totalCount, 6);
  assert.equal(audit.passedCount, 6);
  assert.equal(audit.score, 100);
});



