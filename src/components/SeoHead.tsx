import { useEffect } from 'react';
import { useCms } from '../context/CmsContext';
import {
  CANONICAL_ORIGIN,
  PRODUCTION_CANONICAL_ORIGIN,
  isProductionIndexableHost,
} from '../config/env';
import { buildCanonicalUrlForPath, sanitizeVerificationToken } from '../utils/formatters';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface ServiceSchemaInput {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  image?: string;
}

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  authorName: string;
  image?: string;
  articleSection?: string;
  keywords?: string[];
}

interface SeoHeadProps {
  title?: string;
  description?: string;
  path: string;
  canonicalPath?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  noIndex?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  serviceSchema?: ServiceSchemaInput;
  articleSchema?: ArticleSchemaInput;
  faqs?: FaqSchemaItem[];
}

function upsertMetaTag(
  selector: string,
  attributes: Record<string, string>,
  content: string
): void {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    Object.entries(attributes).forEach(([key, value]) => {
      element!.setAttribute(key, value);
    });
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function removeMetaTag(selector: string): void {
  const element = document.head.querySelector<HTMLMetaElement>(selector);
  if (element) {
    element.remove();
  }
}

function upsertLinkTag(rel: string, href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  path,
  canonicalPath,
  ogTitle,
  ogDescription,
  ogImage,
  ogType = 'website',
  noIndex = false,
  breadcrumbs,
  serviceSchema,
  articleSchema,
  faqs,
}: SeoHeadProps) {
  const { cms } = useCms();

  useEffect(() => {
    const seoEntry = cms.pageSeo.find((item) => item.path === path);
    const resolvedTitle = title || seoEntry?.seoTitle || cms.siteSettings.defaultSeoTitle;
    const resolvedDescription =
      description || seoEntry?.metaDescription || cms.siteSettings.defaultSeoDescription;
    const resolvedOgTitle = ogTitle || seoEntry?.ogTitle || resolvedTitle;
    const resolvedOgDescription = ogDescription || seoEntry?.ogDescription || resolvedDescription;
    const resolvedOgImagePath =
      ogImage || seoEntry?.ogImage || cms.siteSettings.defaultOgImage;

    const canonicalOrigin = CANONICAL_ORIGIN || PRODUCTION_CANONICAL_ORIGIN;
    const canonicalUrl = buildCanonicalUrlForPath(
      canonicalPath || seoEntry?.canonicalPath || path,
      canonicalOrigin
    );
    const fullOgImage = resolvedOgImagePath.startsWith('http')
      ? resolvedOgImagePath
      : `${canonicalOrigin}${resolvedOgImagePath}`;

    // Always block indexing on demo subdomain, staging, localhost, or admin/noIndex pages
    const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';
    const shouldNoIndex =
      noIndex ||
      Boolean(seoEntry?.noIndex) ||
      path.startsWith('/admin') ||
      !isProductionIndexableHost(currentHostname);

    document.title = resolvedTitle;
    upsertLinkTag('canonical', canonicalUrl);

    upsertMetaTag('meta[name="description"]', { name: 'description' }, resolvedDescription);
    upsertMetaTag(
      'meta[name="robots"]',
      { name: 'robots' },
      shouldNoIndex ? 'noindex, nofollow' : 'index, follow'
    );

    const gscToken = sanitizeVerificationToken(
      cms.siteSettings.googleSiteVerification ||
        (import.meta.env.VITE_GSC_VERIFICATION as string | undefined)
    );
    if (gscToken) {
      upsertMetaTag(
        'meta[name="google-site-verification"]',
        { name: 'google-site-verification' },
        gscToken
      );
    } else {
      removeMetaTag('meta[name="google-site-verification"]');
    }

    const bingToken = sanitizeVerificationToken(
      cms.siteSettings.bingSiteVerification ||
        (import.meta.env.VITE_BING_VERIFICATION as string | undefined)
    );
    if (bingToken) {
      upsertMetaTag('meta[name="msvalidate.01"]', { name: 'msvalidate.01' }, bingToken);
    } else {
      removeMetaTag('meta[name="msvalidate.01"]');
    }

    upsertMetaTag('meta[property="og:type"]', { property: 'og:type' }, ogType);
    upsertMetaTag('meta[property="og:locale"]', { property: 'og:locale' }, 'en_ZA');
    upsertMetaTag(
      'meta[property="og:site_name"]',
      { property: 'og:site_name' },
      cms.siteSettings.businessName
    );
    upsertMetaTag('meta[property="og:title"]', { property: 'og:title' }, resolvedOgTitle);
    upsertMetaTag(
      'meta[property="og:description"]',
      { property: 'og:description' },
      resolvedOgDescription
    );
    upsertMetaTag('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMetaTag('meta[property="og:image"]', { property: 'og:image' }, fullOgImage);

    upsertMetaTag('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
    upsertMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, resolvedOgTitle);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      resolvedOgDescription
    );
    upsertMetaTag('meta[name="twitter:image"]', { name: 'twitter:image' }, fullOgImage);

    // Structured data using strictly verified business details
    const { contact } = cms;
    const address: Record<string, string> = {
      '@type': 'PostalAddress',
      addressLocality: `${contact.suburb}, ${contact.city}`,
      addressRegion: contact.province,
      addressCountry: 'ZA',
    };
    if (contact.addressConfirmed && contact.streetAddress.trim()) {
      address.streetAddress = contact.streetAddress.trim();
      if (contact.postalCode.trim()) address.postalCode = contact.postalCode.trim();
    }

    const publishedServices = cms.services.filter((s) => s.status === 'published');
    const businessNode: Record<string, unknown> = {
      '@type': 'AutoRepair',
      '@id': `${canonicalOrigin}/#business`,
      name: cms.siteSettings.businessName,
      url: `${canonicalOrigin}/`,
      description: cms.siteSettings.defaultSeoDescription,
      image: `${canonicalOrigin}${cms.siteSettings.defaultOgImage}`,
      address,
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
      businessNode.telephone = contact.phoneDisplay.trim();
    }
    if (contact.emailConfirmed && contact.email.trim()) {
      businessNode.email = contact.email.trim();
    }
    if (contact.addressConfirmed && contact.latitude !== null && contact.longitude !== null) {
      businessNode.geo = {
        '@type': 'GeoCoordinates',
        latitude: contact.latitude,
        longitude: contact.longitude,
      };
    }
    if (contact.serviceAreaConfirmed && contact.confirmedAreas.length > 0) {
      businessNode.areaServed = contact.confirmedAreas.map((area) => ({
        '@type': 'Place',
        name: area,
      }));
    }
    if (contact.hoursConfirmed) {
      businessNode.openingHoursSpecification = contact.schedule
        .filter((entry) => entry.opens && entry.closes)
        .map((entry) => ({
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: entry.schemaDays,
          opens: entry.opens,
          closes: entry.closes,
        }));
    }
    const verifiedSocials = cms.socialLinks
      .filter((s) => s.visible && s.url.trim().startsWith('http'))
      .map((s) => s.url.trim());
    if (verifiedSocials.length > 0) {
      businessNode.sameAs = verifiedSocials;
    }

    const graph: Record<string, unknown>[] = [businessNode];

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: buildCanonicalUrlForPath(crumb.path, canonicalOrigin),
        })),
      });
    }

    if (serviceSchema) {
      graph.push({
        '@type': 'Service',
        '@id': `${buildCanonicalUrlForPath(serviceSchema.path, canonicalOrigin)}#service`,
        name: serviceSchema.name,
        serviceType: serviceSchema.serviceType,
        description: serviceSchema.description,
        url: buildCanonicalUrlForPath(serviceSchema.path, canonicalOrigin),
        provider: { '@id': `${canonicalOrigin}/#business` },
        ...(serviceSchema.image
          ? {
              image: serviceSchema.image.startsWith('http')
                ? serviceSchema.image
                : `${canonicalOrigin}${serviceSchema.image}`,
            }
          : {}),
      });
    }

    if (articleSchema) {
      const articleUrl = buildCanonicalUrlForPath(articleSchema.path, canonicalOrigin);
      const articleImage = articleSchema.image
        ? articleSchema.image.startsWith('http')
          ? articleSchema.image
          : `${canonicalOrigin}${articleSchema.image}`
        : fullOgImage;
      graph.push({
        '@type': 'BlogPosting',
        '@id': `${articleUrl}#article`,
        headline: articleSchema.headline,
        description: articleSchema.description,
        datePublished: articleSchema.datePublished,
        ...(articleSchema.dateModified ? { dateModified: articleSchema.dateModified } : {}),
        author: {
          '@type': 'Organization',
          name: articleSchema.authorName || cms.siteSettings.businessName,
          url: `${canonicalOrigin}/`,
        },
        publisher: { '@id': `${canonicalOrigin}/#business` },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        image: articleImage,
        ...(articleSchema.articleSection ? { articleSection: articleSchema.articleSection } : {}),
        ...(articleSchema.keywords && articleSchema.keywords.length > 0
          ? { keywords: articleSchema.keywords.join(', ') }
          : {}),
      });
    }

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const staticScript = document.head.querySelector('script[data-seo-static="business"]');
    if (staticScript) staticScript.remove();

    let dynamicScript = document.head.querySelector<HTMLScriptElement>(
      'script[data-seo-dynamic="graph"]'
    );
    if (!dynamicScript) {
      dynamicScript = document.createElement('script');
      dynamicScript.type = 'application/ld+json';
      dynamicScript.setAttribute('data-seo-dynamic', 'graph');
      document.head.appendChild(dynamicScript);
    }
    dynamicScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [
    cms,
    title,
    description,
    path,
    canonicalPath,
    ogTitle,
    ogDescription,
    ogImage,
    ogType,
    noIndex,
    breadcrumbs,
    serviceSchema,
    articleSchema,
    faqs,
  ]);

  return null;
}
