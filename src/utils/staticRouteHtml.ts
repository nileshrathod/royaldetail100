import type { BlogArticleImage, BlogPostItem, CmsState, ServiceRecord } from '../types/cms';
import {
  buildCanonicalUrlForPath,
  generateSitemapXml,
  sanitizeSafeImageSrc,
  sanitizeVerificationToken,
  validateSafeExternalUrl,
} from './formatters';

export interface StaticRouteSpec {
  routePath: string;
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
  preloadHeroImage?: string;
  redirectTo?: string;
  jsonLdGraph: Record<string, unknown>[];
  bodyHtml: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function renderInlineMarkdownToHtml(text: string): string {
  const tokenRegex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  let lastIndex = 0;
  let out = '';
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = escapeHtml(match[2]);
      const href = match[3].trim();
      if (href.startsWith('/') && !href.startsWith('//')) {
        out += `<a href="${escapeHtml(href)}">${label}</a>`;
      } else if (href && validateSafeExternalUrl(href).valid) {
        out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      } else {
        out += label;
      }
    } else if (match[4] !== undefined) {
      out += `<strong>${escapeHtml(match[4])}</strong>`;
    } else if (match[5] !== undefined) {
      out += `<em>${escapeHtml(match[5])}</em>`;
    } else if (match[6] !== undefined) {
      out += `<code>${escapeHtml(match[6])}</code>`;
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    out += escapeHtml(text.slice(lastIndex));
  }

  return out;
}

function renderInlineFigureHtml(image: BlogArticleImage): string {
  const safeSrc = sanitizeSafeImageSrc(image.imageUrl);
  if (!safeSrc) return '';
  const alt = escapeHtml(image.altText || 'Automotive detailing editorial photograph');
  const caption = image.caption ? `<figcaption>${escapeHtml(image.caption)}</figcaption>` : '';
  return `<figure><img src="${escapeHtml(safeSrc)}" alt="${alt}" width="1200" height="675" loading="lazy" />${caption}</figure>`;
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(line.trim());
}

/**
 * Converts a migrated blog article's Markdown content + contextual inline figures
 * into clean, escaped semantic HTML so crawlers and non-JS agents read the entire article.
 */
export function renderArticleMarkdownToStaticHtml(
  content: string,
  articleImages: BlogArticleImage[] = []
): string {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const htmlBlocks: string[] = [];
  const sortedImages = [...articleImages].sort((a, b) => a.order - b.order);
  const renderedIds = new Set<string>();
  let currentH2Section = 0;
  let i = 0;

  const flushFigures = (sectionIdx: number) => {
    for (const img of sortedImages) {
      if (!renderedIds.has(img.id) && img.afterSectionIndex === sectionIdx) {
        const fig = renderInlineFigureHtml(img);
        if (fig) htmlBlocks.push(fig);
        renderedIds.add(img.id);
      }
    }
  };

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      htmlBlocks.push('<hr />');
      i++;
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (level <= 2) {
        flushFigures(currentH2Section);
        currentH2Section++;
        htmlBlocks.push(`<h2>${renderInlineMarkdownToHtml(text)}</h2>`);
      } else {
        htmlBlocks.push(`<h3>${renderInlineMarkdownToHtml(text)}</h3>`);
      }
      i++;
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableCells(trimmed);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th scope="col">${renderInlineMarkdownToHtml(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInlineMarkdownToHtml(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      htmlBlocks.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      htmlBlocks.push(`<blockquote><p>${renderInlineMarkdownToHtml(quoteLines.join(' '))}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      htmlBlocks.push(`<ul>${items.map((it) => `<li>${renderInlineMarkdownToHtml(it)}</li>`).join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      htmlBlocks.push(`<ol>${items.map((it) => `<li>${renderInlineMarkdownToHtml(it)}</li>`).join('')}</ol>`);
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    htmlBlocks.push(`<p>${renderInlineMarkdownToHtml(paraLines.join(' '))}</p>`);
  }

  for (const img of sortedImages) {
    if (!renderedIds.has(img.id)) {
      const fig = renderInlineFigureHtml(img);
      if (fig) htmlBlocks.push(fig);
      renderedIds.add(img.id);
    }
  }

  return htmlBlocks.join('\n');
}

function buildBusinessNode(state: CmsState, canonicalOrigin: string): Record<string, unknown> {
  const { contact, siteSettings } = state;
  const publishedServices = state.services.filter((s) => s.status === 'published');
  const verifiedSocials = state.socialLinks
    .filter((s) => s.visible && s.url.trim().startsWith('http'))
    .map((s) => s.url.trim());

  const node: Record<string, unknown> = {
    '@type': 'AutoRepair',
    '@id': `${canonicalOrigin}/#business`,
    name: siteSettings.businessName,
    url: `${canonicalOrigin}/`,
    description: siteSettings.defaultSeoDescription,
    image: `${canonicalOrigin}${siteSettings.defaultOgImage}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.streetAddress,
      addressLocality: `${contact.suburb}, ${contact.city}`,
      addressRegion: contact.province,
      postalCode: contact.postalCode,
      addressCountry: 'ZA',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Automotive Detailing & Vehicle Protection Services',
      itemListElement: publishedServices.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: service.name,
          url: buildCanonicalUrlForPath(service.path, canonicalOrigin),
        },
      })),
    },
  };

  if (contact.phoneConfirmed && contact.phoneDisplay.trim()) {
    node.telephone = contact.phoneDisplay.trim();
  }
  if (contact.emailConfirmed && contact.email.trim()) {
    node.email = contact.email.trim();
  }
  if (contact.serviceAreaConfirmed && contact.confirmedAreas.length > 0) {
    node.areaServed = contact.confirmedAreas.map((area) => ({ '@type': 'Place', name: area }));
  }
  if (contact.hoursConfirmed) {
    node.openingHoursSpecification = contact.schedule
      .filter((entry) => entry.opens && entry.closes)
      .map((entry) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: entry.schemaDays,
        opens: entry.opens,
        closes: entry.closes,
      }));
  }
  if (verifiedSocials.length > 0) {
    node.sameAs = verifiedSocials;
  }

  return node;
}

function buildBreadcrumbNode(
  crumbs: { name: string; path: string }[],
  canonicalOrigin: string
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: buildCanonicalUrlForPath(crumb.path, canonicalOrigin),
    })),
  };
}

function buildPrimaryNavHtml(state: CmsState): string {
  const publishedPosts = state.blogPosts.filter((p) => p.status === 'published');
  return [
    '<header><nav aria-label="Primary navigation"><ul>',
    '<li><a href="/">Home</a></li>',
    '<li><a href="/services">Services</a></li>',
    ...state.services
      .filter((s) => s.status === 'published')
      .map((s) => `<li><a href="${escapeHtml(s.path)}">${escapeHtml(s.name)}</a></li>`),
    '<li><a href="/gallery">Gallery &amp; Portfolio</a></li>',
    '<li><a href="/comparisons">Before &amp; After Comparisons</a></li>',
    '<li><a href="/blog">Detailing Blog</a></li>',
    ...publishedPosts.map(
      (p) => `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`
    ),
    '<li><a href="/about">About Royal Detail 100</a></li>',
    '<li><a href="/contact">Contact &amp; Location</a></li>',
    '<li><a href="/privacy-policy">Privacy Policy</a></li>',
    '</ul></nav></header>',
  ].join('\n');
}

function buildServiceBodyHtml(svc: ServiceRecord): string {
  return [
    `<main><article>`,
    `<h1>${escapeHtml(svc.name)}</h1>`,
    `<p>${escapeHtml(svc.heroSummary)}</p>`,
    `<figure><img src="${escapeHtml(svc.image)}" alt="${escapeHtml(svc.imageAlt)}" width="1200" height="896" /><figcaption>${escapeHtml(svc.imageCaption)}</figcaption></figure>`,
    `<h2>Overview</h2>`,
    ...svc.whatItIs.map((p) => `<p>${escapeHtml(p)}</p>`),
    `<h2>Our Process</h2><ol>${svc.processSteps.map((st) => `<li><h3>${escapeHtml(st.title)}</h3><p>${escapeHtml(st.description)}</p></li>`).join('')}</ol>`,
    `<h2>Frequently Asked Questions</h2>`,
    ...svc.faqs.map((faq) => `<h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p>`),
    `<p><a href="/contact">Request a Quote</a> · <a href="/services">All Services</a></p>`,
    `</article></main>`,
  ].join('\n');
}

function buildBlogPostBodyHtml(post: BlogPostItem, state: CmsState): string {
  const featuredImg = sanitizeSafeImageSrc(post.featuredImage);
  const articleBody = renderArticleMarkdownToStaticHtml(post.content, post.articleImages);
  const relatedService = post.relatedServicePath
    ? state.services.find((s) => s.path === post.relatedServicePath)
    : null;

  return [
    `<main><article>`,
    `<header>`,
    `<p>${escapeHtml(post.category)} · <time datetime="${escapeHtml(post.publishedAt)}">${escapeHtml(post.publishedAt)}</time> · ${escapeHtml(post.author)}</p>`,
    `<h1>${escapeHtml(post.title)}</h1>`,
    `<p>${escapeHtml(post.excerpt)}</p>`,
    `</header>`,
    featuredImg
      ? `<figure><img src="${escapeHtml(featuredImg)}" alt="${escapeHtml(post.featuredImageAlt)}" width="1600" height="900" />${post.featuredImageCaption ? `<figcaption>${escapeHtml(post.featuredImageCaption)}</figcaption>` : ''}</figure>`
      : '',
    articleBody,
    relatedService
      ? `<aside><h2>Related Service: ${escapeHtml(relatedService.name)}</h2><p>${escapeHtml(relatedService.cardSummary)}</p><p><a href="${escapeHtml(relatedService.path)}">Explore ${escapeHtml(relatedService.name)}</a></p></aside>`
      : '',
    `<p><a href="/blog">Back to Detailing Blog</a> · <a href="/contact">Request a Vehicle Quote</a></p>`,
    `</article></main>`,
  ].join('\n');
}

export function buildAllStaticRouteSpecs(
  state: CmsState,
  canonicalOrigin: string,
  siteEnv: string
): StaticRouteSpec[] {
  const isProd = siteEnv === 'production';
  const businessNode = buildBusinessNode(state, canonicalOrigin);
  const findSeo = (p: string) => state.pageSeo.find((e) => e.path === p);
  const navHtml = buildPrimaryNavHtml(state);
  const publishedPosts = state.blogPosts
    .filter((p) => p.status === 'published')
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  const publishedServices = state.services
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.order - b.order);

  const specs: StaticRouteSpec[] = [];

  // 1. Home (/)
  const homeSeo = findSeo('/');
  specs.push({
    routePath: '/',
    title: homeSeo?.seoTitle || state.siteSettings.defaultSeoTitle,
    description: homeSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/',
    ogType: 'website',
    ogTitle: homeSeo?.ogTitle || state.siteSettings.defaultSeoTitle,
    ogDescription: homeSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: homeSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd || Boolean(homeSeo?.noIndex),
    preloadHeroImage: state.homePage.heroImage,
    jsonLdGraph: [
      businessNode,
      {
        '@type': 'FAQPage',
        mainEntity: state.homePage.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
    bodyHtml: [
      navHtml,
      `<main>`,
      `<h1>${escapeHtml(state.homePage.heroTitle)}</h1>`,
      `<p>${escapeHtml(state.homePage.heroSubtitle)}</p>`,
      `<h2>${escapeHtml(state.homePage.servicesHeading)}</h2>`,
      `<ul>${publishedServices.map((s) => `<li><a href="${escapeHtml(s.path)}">${escapeHtml(s.name)}</a> — ${escapeHtml(s.cardSummary)}</li>`).join('')}</ul>`,
      `<h2>Frequently Asked Questions</h2>`,
      ...state.homePage.faqs.map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`),
      `</main>`,
    ].join('\n'),
  });

  // 2. Services overview (/services)
  const servicesSeo = findSeo('/services');
  specs.push({
    routePath: '/services',
    title: servicesSeo?.seoTitle || 'Services | Royal Detail 100 Cape Town',
    description: servicesSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/services',
    ogType: 'website',
    ogTitle: servicesSeo?.ogTitle || 'Services | Royal Detail 100 Cape Town',
    ogDescription: servicesSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: servicesSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: [
      navHtml,
      `<main><h1>Automotive Detailing &amp; Vehicle Protection Services</h1>`,
      ...publishedServices.map(
        (s) =>
          `<section><h2><a href="${escapeHtml(s.path)}">${escapeHtml(s.name)}</a></h2><p>${escapeHtml(s.heroSummary)}</p></section>`
      ),
      `</main>`,
    ].join('\n'),
  });

  // 3. Individual Service Pages (/services/:slug)
  for (const svc of publishedServices) {
    const seo = findSeo(svc.path);
    const svcUrl = buildCanonicalUrlForPath(svc.path, canonicalOrigin);
    const resolvedTitle = seo?.seoTitle || `${svc.name} | Royal Detail 100`;
    const resolvedDesc = seo?.metaDescription || svc.heroSummary;
    specs.push({
      routePath: svc.path,
      title: resolvedTitle,
      description: resolvedDesc,
      canonicalPath: svc.path,
      ogType: 'website',
      ogTitle: seo?.ogTitle || resolvedTitle,
      ogDescription: seo?.ogDescription || resolvedDesc,
      ogImage: seo?.ogImage || svc.image,
      noIndex: !isProd,
      jsonLdGraph: [
        businessNode,
        buildBreadcrumbNode(
          [
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
            { name: svc.shortName, path: svc.path },
          ],
          canonicalOrigin
        ),
        {
          '@type': 'Service',
          '@id': `${svcUrl}#service`,
          name: svc.name,
          serviceType: svc.categoryLabel,
          description: resolvedDesc,
          url: svcUrl,
          provider: { '@id': `${canonicalOrigin}/#business` },
          image: `${canonicalOrigin}${svc.image}`,
        },
        {
          '@type': 'FAQPage',
          mainEntity: svc.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
      bodyHtml: `${navHtml}\n${buildServiceBodyHtml(svc)}`,
    });
  }

  // 4. Gallery (/gallery)
  const gallerySeo = findSeo('/gallery');
  specs.push({
    routePath: '/gallery',
    title: gallerySeo?.seoTitle || 'Gallery & Portfolio | Royal Detail 100 Cape Town',
    description: gallerySeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/gallery',
    ogType: 'website',
    ogTitle: gallerySeo?.ogTitle || 'Gallery & Portfolio | Royal Detail 100',
    ogDescription: gallerySeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: gallerySeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'Gallery & Portfolio', path: '/gallery' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: [
      navHtml,
      `<main><h1>Gallery &amp; Portfolio</h1>`,
      ...state.galleryImages
        .filter((img) => img.status === 'published')
        .map(
          (img) =>
            `<figure><img src="${escapeHtml(img.imageUrl)}" alt="${escapeHtml(img.altText)}" width="1200" height="896" loading="lazy" /><figcaption>${escapeHtml(img.title)} — ${escapeHtml(img.caption)}</figcaption></figure>`
        ),
      `</main>`,
    ].join('\n'),
  });

  // 5. Before & After Comparisons (/comparisons) AND /before-after alias
  const cmpSeo = findSeo('/comparisons');
  const comparisonsBody = [
    navHtml,
    `<main><h1>Before &amp; After Comparisons</h1>`,
    ...state.comparisons
      .filter((c) => c.status === 'published')
      .map(
        (c) =>
          `<article><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.description)}</p><img src="${escapeHtml(c.beforeImageUrl)}" alt="${escapeHtml(c.beforeAltText)}" width="1200" height="896" /><img src="${escapeHtml(c.afterImageUrl)}" alt="${escapeHtml(c.afterAltText)}" width="1200" height="896" /></article>`
      ),
    `</main>`,
  ].join('\n');

  specs.push({
    routePath: '/comparisons',
    title: cmpSeo?.seoTitle || 'Before & After Comparisons | Royal Detail 100 Cape Town',
    description: cmpSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/comparisons',
    ogType: 'website',
    ogTitle: cmpSeo?.ogTitle || 'Before & After Comparisons | Royal Detail 100',
    ogDescription: cmpSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: cmpSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'Before & After Comparisons', path: '/comparisons' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: comparisonsBody,
  });

  specs.push({
    routePath: '/before-after',
    title: cmpSeo?.seoTitle || 'Before & After Comparisons | Royal Detail 100 Cape Town',
    description: cmpSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/comparisons',
    ogType: 'website',
    ogTitle: cmpSeo?.ogTitle || 'Before & After Comparisons | Royal Detail 100',
    ogDescription: cmpSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: cmpSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    redirectTo: '/comparisons',
    jsonLdGraph: [businessNode],
    bodyHtml: comparisonsBody,
  });

  // 6. Blog Listing (/blog)
  const blogSeo = findSeo('/blog');
  specs.push({
    routePath: '/blog',
    title: blogSeo?.seoTitle || 'Detailing Insights | Royal Detail 100 Cape Town',
    description: blogSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/blog',
    ogType: 'website',
    ogTitle: blogSeo?.ogTitle || 'Detailing Insights | Royal Detail 100',
    ogDescription: blogSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: blogSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'Detailing Blog', path: '/blog' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: [
      navHtml,
      `<main><h1>Vehicle Care, Paint Protection &amp; Detailing Guides</h1>`,
      ...publishedPosts.map(
        (p) =>
          `<article><h2><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2><p>${escapeHtml(p.excerpt)}</p></article>`
      ),
      `</main>`,
    ].join('\n'),
  });

  // 7. Every Migrated Blog Article (/blog/:slug) — full content + BlogPosting schema
  for (const post of state.blogPosts) {
    const postPath = `/blog/${post.slug}`;
    const canonicalPath = post.canonicalPath || postPath;
    const articleUrl = buildCanonicalUrlForPath(canonicalPath, canonicalOrigin);
    const articleImage = post.ogImage || post.featuredImage || state.siteSettings.defaultOgImage;
    const isDraft = post.status !== 'published';

    specs.push({
      routePath: postPath,
      title: post.seoTitle || `${post.title} | Royal Detail 100`,
      description: post.seoDescription || post.excerpt,
      canonicalPath,
      ogType: 'article',
      ogTitle: post.ogTitle || post.seoTitle || post.title,
      ogDescription: post.ogDescription || post.seoDescription || post.excerpt,
      ogImage: articleImage,
      noIndex: !isProd || Boolean(post.noIndex) || isDraft,
      jsonLdGraph: [
        businessNode,
        buildBreadcrumbNode(
          [
            { name: 'Home', path: '/' },
            { name: 'Detailing Blog', path: '/blog' },
            { name: post.title, path: postPath },
          ],
          canonicalOrigin
        ),
        {
          '@type': 'BlogPosting',
          '@id': `${articleUrl}#article`,
          headline: post.title,
          description: post.seoDescription || post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt || post.publishedAt,
          author: {
            '@type': 'Organization',
            name: post.author || state.siteSettings.businessName,
            url: `${canonicalOrigin}/`,
          },
          publisher: { '@id': `${canonicalOrigin}/#business` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
          image: articleImage.startsWith('http')
            ? articleImage
            : `${canonicalOrigin}${articleImage}`,
          articleSection: post.category,
          keywords: post.tags.join(', '),
        },
      ],
      bodyHtml: `${navHtml}\n${buildBlogPostBodyHtml(post, state)}`,
    });
  }

  // 8. About (/about)
  const aboutSeo = findSeo('/about');
  specs.push({
    routePath: '/about',
    title: aboutSeo?.seoTitle || 'About Royal Detail 100 | Cape Town',
    description: aboutSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/about',
    ogType: 'website',
    ogTitle: aboutSeo?.ogTitle || 'About Royal Detail 100 | Cape Town',
    ogDescription: aboutSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: aboutSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: [
      navHtml,
      `<main><h1>${escapeHtml(state.aboutPage.heading)}</h1>`,
      ...state.aboutPage.introParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`),
      ...state.aboutPage.pillars.map(
        (pil) => `<h2>${escapeHtml(pil.title)}</h2><p>${escapeHtml(pil.description)}</p>`
      ),
      `</main>`,
    ].join('\n'),
  });

  // 9. Contact (/contact)
  const contactSeo = findSeo('/contact');
  specs.push({
    routePath: '/contact',
    title: contactSeo?.seoTitle || 'Contact & Booking | Royal Detail 100 Cape Town',
    description: contactSeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/contact',
    ogType: 'website',
    ogTitle: contactSeo?.ogTitle || 'Contact Royal Detail 100 | Cape Town',
    ogDescription: contactSeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: contactSeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'Contact & Location', path: '/contact' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: [
      navHtml,
      `<main><h1>${escapeHtml(state.contact.contactPageHeading)}</h1>`,
      `<p>${escapeHtml(state.contact.contactPageIntro)}</p>`,
      `<p>Phone / WhatsApp: ${escapeHtml(state.contact.phoneDisplay)} · Email: ${escapeHtml(state.contact.email)} · ${escapeHtml(state.contact.suburb)}, ${escapeHtml(state.contact.city)}</p>`,
      `</main>`,
    ].join('\n'),
  });

  // 10. Privacy Policy (/privacy-policy)
  const privacySeo = findSeo('/privacy-policy');
  specs.push({
    routePath: '/privacy-policy',
    title: privacySeo?.seoTitle || 'Privacy Policy | Royal Detail 100 Cape Town',
    description: privacySeo?.metaDescription || state.siteSettings.defaultSeoDescription,
    canonicalPath: '/privacy-policy',
    ogType: 'website',
    ogTitle: privacySeo?.ogTitle || 'Privacy Policy | Royal Detail 100',
    ogDescription: privacySeo?.ogDescription || state.siteSettings.defaultSeoDescription,
    ogImage: privacySeo?.ogImage || state.siteSettings.defaultOgImage,
    noIndex: !isProd,
    jsonLdGraph: [
      businessNode,
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy-policy' },
        ],
        canonicalOrigin
      ),
    ],
    bodyHtml: [
      navHtml,
      `<main><h1>Privacy Policy</h1>`,
      ...state.privacyPage.sections.map(
        (sec) => `<section><h2>${escapeHtml(sec.heading)}</h2><p>${escapeHtml(sec.body)}</p></section>`
      ),
      `</main>`,
    ].join('\n'),
  });

  // 11. Admin (/admin) — always noindex
  specs.push({
    routePath: '/admin',
    title: 'Admin CMS (Client Review Demo) | Royal Detail 100',
    description: 'Protected CMS administration preview for Royal Detail 100.',
    canonicalPath: '/admin',
    ogType: 'website',
    ogTitle: 'Admin CMS (Client Review Demo) | Royal Detail 100',
    ogDescription: 'Protected CMS administration preview for Royal Detail 100.',
    ogImage: state.siteSettings.defaultOgImage,
    noIndex: true,
    jsonLdGraph: [businessNode],
    bodyHtml: `<main><h1>Royal Detail 100 Admin CMS (Demonstration)</h1><p>Browser-local client review workspace.</p></main>`,
  });

  return specs;
}

export interface StaticHtmlBuildOptions {
  googleSiteVerification?: string;
  bingSiteVerification?: string;
}

export function applyRouteSpecToHtml(
  templateHtml: string,
  spec: StaticRouteSpec,
  canonicalOrigin: string,
  options?: StaticHtmlBuildOptions
): string {
  const canonicalUrl = buildCanonicalUrlForPath(spec.canonicalPath, canonicalOrigin);
  const fullOgImage = spec.ogImage.startsWith('http')
    ? spec.ogImage
    : `${canonicalOrigin}${spec.ogImage}`;
  const robotsContent = spec.noIndex ? 'noindex, nofollow' : 'index, follow';

  let html = templateHtml;

  // Title & meta description (single-tag [^>]* patterns prevent matching across sibling tags)
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(spec.title)}</title>`);
  html = html.replace(
    /<meta\b[^>]*\bname="description"[^>]*>/,
    `<meta name="description" content="${escapeHtml(spec.description)}" />`
  );
  html = html.replace(
    /<link\b[^>]*\brel="canonical"[^>]*>/,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );

  // Robots directive (upsert cleanly)
  if (/<meta\b[^>]*\bname="robots"[^>]*>/i.test(html)) {
    html = html.replace(
      /<meta\b[^>]*\bname="robots"[^>]*>/i,
      `<meta name="robots" content="${robotsContent}" />`
    );
  } else {
    html = html.replace(
      /<head>/,
      `<head>\n    <meta name="robots" content="${robotsContent}" />`
    );
  }

  // Optional Search Console / Bing verification meta tags for static crawlers
  const gscToken = sanitizeVerificationToken(options?.googleSiteVerification);
  if (gscToken) {
    html = html.replace(
      /<\/head>/,
      `    <meta name="google-site-verification" content="${escapeHtml(gscToken)}" />\n  </head>`
    );
  }
  const bingToken = sanitizeVerificationToken(options?.bingSiteVerification);
  if (bingToken) {
    html = html.replace(
      /<\/head>/,
      `    <meta name="msvalidate.01" content="${escapeHtml(bingToken)}" />\n  </head>`
    );
  }

  // Optional LCP hero preload for homepage only
  if (spec.preloadHeroImage) {
    html = html.replace(
      /<\/head>/,
      `    <link rel="preload" as="image" href="${escapeHtml(spec.preloadHeroImage)}" fetchpriority="high" />\n  </head>`
    );
  }

  // Optional static meta refresh for alias routes like /before-after -> /comparisons
  if (spec.redirectTo) {
    html = html.replace(
      /<\/head>/,
      `    <meta http-equiv="refresh" content="0; url=${escapeHtml(spec.redirectTo)}" />\n  </head>`
    );
  }

  // Open Graph & Twitter tags (single-tag safe)
  html = html
    .replace(
      /<meta\b[^>]*\bproperty="og:type"[^>]*>/,
      `<meta property="og:type" content="${spec.ogType}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:title"[^>]*>/,
      `<meta property="og:title" content="${escapeHtml(spec.ogTitle)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:description"[^>]*>/,
      `<meta property="og:description" content="${escapeHtml(spec.ogDescription)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:url"[^>]*>/,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:image"[^>]*>/,
      `<meta property="og:image" content="${escapeHtml(fullOgImage)}" />`
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:title"[^>]*>/,
      `<meta name="twitter:title" content="${escapeHtml(spec.ogTitle)}" />`
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:description"[^>]*>/,
      `<meta name="twitter:description" content="${escapeHtml(spec.ogDescription)}" />`
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:image"[^>]*>/,
      `<meta name="twitter:image" content="${escapeHtml(fullOgImage)}" />`
    );

  // Route-specific JSON-LD graph
  const jsonLdPayload = escapeJsonForScript({
    '@context': 'https://schema.org',
    '@graph': spec.jsonLdGraph,
  });
  html = html.replace(
    /<script type="application\/ld\+json" data-seo-static="business">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" data-seo-static="business">${jsonLdPayload}</script>`
  );

  // Inject semantic prerendered content inside <div id="root"> so crawlers and
  // non-JS user agents receive full article titles, headings, body text, and images immediately.
  // React 19 createRoot().render() replaces #root children cleanly on client mount.
  html = html.replace(
    /<div id="root"><\/div>/,
    `<div id="root"><div data-prerender="static" style="max-width:960px;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.6">${spec.bodyHtml}</div></div>`
  );

  return html;
}

export function generateRobotsTxtForEnv(siteEnv: string, canonicalOrigin: string): string {
  const cleanOrigin = canonicalOrigin.replace(/\/+$/, '');
  if (siteEnv === 'production') {
    return [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      '',
      `Sitemap: ${cleanOrigin}/sitemap.xml`,
      '',
    ].join('\n');
  }

  return [
    '# Demonstration environment — blocked from search engine indexing during client review.',
    'User-agent: *',
    'Disallow: /',
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function generateEnvSitemapXml(state: CmsState, canonicalOrigin: string): string {
  return `${generateSitemapXml(state, canonicalOrigin)}\n`;
}
