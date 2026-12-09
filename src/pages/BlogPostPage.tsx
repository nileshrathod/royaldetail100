import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Eye, Tag, User } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { QuoteCtaBand } from '../components/QuoteCtaBand';
import { NotFoundPage } from './NotFoundPage';
import { sanitizeSafeImageSrc } from '../utils/formatters';

function formatArticleDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function BlogPostPage({ slug }: { slug: string }) {
  const { cms, adminSession } = useCms();
  const [searchParams] = useSearchParams();
  const isDraftPreview = searchParams.get('preview') === '1' && Boolean(adminSession);

  const allPosts = cms.blogPosts ?? [];
  const post = allPosts.find((p) => p.slug === slug);

  const publishedPosts = useMemo(
    () =>
      allPosts
        .filter((p) => p.status === 'published')
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()),
    [allPosts]
  );

  // Exclude drafts/archived posts from public visitors unless previewed inside an active demo admin session
  if (!post || (post.status !== 'published' && !isDraftPreview)) {
    return <NotFoundPage />;
  }

  const currentPublishedIndex = publishedPosts.findIndex((p) => p.slug === post.slug);
  const previousPost =
    currentPublishedIndex > 0 ? publishedPosts[currentPublishedIndex - 1] : null;
  const nextPost =
    currentPublishedIndex >= 0 && currentPublishedIndex < publishedPosts.length - 1
      ? publishedPosts[currentPublishedIndex + 1]
      : null;

  const relatedPosts = useMemo(() => {
    const byConfigured = post.relatedSlugs
      .map((s) => publishedPosts.find((p) => p.slug === s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p && p.slug !== post.slug));

    if (byConfigured.length >= 3) return byConfigured.slice(0, 3);

    const fallback = publishedPosts.filter(
      (p) => p.slug !== post.slug && !byConfigured.some((r) => r.slug === p.slug)
    );
    return [...byConfigured, ...fallback].slice(0, 3);
  }, [post.relatedSlugs, post.slug, publishedPosts]);

  const relatedService = post.relatedServicePath
    ? cms.services.find(
        (svc) => svc.path === post.relatedServicePath && svc.status === 'published'
      )
    : null;

  const articlePath = `/blog/${post.slug}`;
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Detailing Blog', path: '/blog' },
    { name: post.title, path: articlePath },
  ];

  return (
    <>
      <SeoHead
        title={post.seoTitle || `${post.title} | Royal Detail 100`}
        description={post.seoDescription || post.excerpt}
        path={articlePath}
        canonicalPath={post.canonicalPath || articlePath}
        ogTitle={post.ogTitle || post.seoTitle || post.title}
        ogDescription={post.ogDescription || post.seoDescription || post.excerpt}
        ogImage={post.ogImage || post.featuredImage}
        ogType="article"
        noIndex={Boolean(post.noIndex) || post.status !== 'published'}
        breadcrumbs={breadcrumbs}
        articleSchema={{
          headline: post.title,
          description: post.seoDescription || post.excerpt,
          path: post.canonicalPath || articlePath,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          authorName: post.author || cms.siteSettings.businessName,
          image: post.featuredImage,
          articleSection: post.category,
          keywords: post.tags,
        }}
      />

      {post.status !== 'published' ? (
        <div className="bg-[var(--warn-bg)] border-b border-[var(--warn-border)] px-5 py-3 text-xs text-[var(--warn-text)]">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-medium">
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Admin Preview Mode — This article is currently marked &ldquo;{post.status}&rdquo;
                and is excluded from public listings and the production sitemap.
              </span>
            </span>
            <Link
              to="/admin"
              className="underline underline-offset-4 font-medium hover:opacity-80"
            >
              Return to Admin Blog Manager
            </Link>
          </div>
        </div>
      ) : null}

      <article className="py-12 lg:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />

          {/* Article Header */}
          <header className="space-y-6 pb-10 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <Link
                to={`/blog?category=${encodeURIComponent(post.category)}`}
                className="text-[var(--accent)] font-medium hover:text-[var(--accent-hover)]"
              >
                {post.category}
              </Link>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <time dateTime={post.publishedAt}>{formatArticleDate(post.publishedAt)}</time>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{post.readingTimeMinutes} min read</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{post.author}</span>
              </span>
            </div>

            <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.1] text-[var(--text-primary)]">
              {post.title}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {post.excerpt}
            </p>
          </header>

          {/* Featured Image */}
          {sanitizeSafeImageSrc(post.featuredImage) ? (
            <figure className="my-10">
              <div className="aspect-[16/9] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <img
                  src={sanitizeSafeImageSrc(post.featuredImage)}
                  alt={post.featuredImageAlt}
                  width={1600}
                  height={900}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              {post.featuredImageCaption ? (
                <figcaption className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed max-w-[70ch]">
                  {post.featuredImageCaption}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          {/* Full Migrated Article Content + Contextual Inline Photographs */}
          <div>
            <MarkdownRenderer content={post.content} articleImages={post.articleImages} />
          </div>

          {/* Tags */}
          {post.tags.length > 0 ? (
            <div className="mt-12 pt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] mr-1">
                <Tag className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Tagged:</span>
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/blog?tag=${encodeURIComponent(tag)}`}
                  className="px-2.5 py-1 text-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          ) : null}

          {/* Contextual Related Service Link */}
          {relatedService ? (
            <aside className="mt-10 p-6 sm:p-7 bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <p className="text-xs text-[var(--accent)] font-medium">Related Service</p>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  {relatedService.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  {relatedService.cardSummary}
                </p>
              </div>
              <Link
                to={relatedService.path}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Service</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          ) : null}

          {/* Previous / Next Article Navigation */}
          {previousPost || nextPost ? (
            <nav
              aria-label="Article pagination"
              className="mt-12 pt-8 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              <div>
                {previousPost ? (
                  <Link
                    to={`/blog/${previousPost.slug}`}
                    className="group block p-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors h-full"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-2">
                      <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>Previous Guide</span>
                    </span>
                    <span className="block text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {previousPost.title}
                    </span>
                  </Link>
                ) : null}
              </div>
              <div>
                {nextPost ? (
                  <Link
                    to={`/blog/${nextPost.slug}`}
                    className="group block p-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors text-left sm:text-right h-full"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-2">
                      <span>Next Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    </span>
                    <span className="block text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {nextPost.title}
                    </span>
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>
      </article>

      {/* Related Articles */}
      {relatedPosts.length > 0 ? (
        <section className="py-16 lg:py-20 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-[var(--accent)] font-medium">Continue Reading</p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                  Related Detailing Guides
                </h2>
              </div>
              <Link
                to="/blog"
                className="text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap"
              >
                All Articles →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rel) => (
                <article
                  key={rel.id}
                  className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-col justify-between overflow-hidden group"
                >
                  <div>
                    <Link
                      to={`/blog/${rel.slug}`}
                      className="block aspect-[16/9] overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
                    >
                      <img
                        src={sanitizeSafeImageSrc(rel.featuredImage)}
                        alt={rel.featuredImageAlt}
                        width={1600}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </Link>
                    <div className="p-5 space-y-2.5">
                      <p className="text-xs text-[var(--accent)] font-medium">{rel.category}</p>
                      <h3 className="text-lg font-semibold leading-snug text-[var(--text-primary)]">
                        <Link
                          to={`/blog/${rel.slug}`}
                          className="hover:text-[var(--accent)] transition-colors"
                        >
                          {rel.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {rel.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      to={`/blog/${rel.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <QuoteCtaBand
        heading="Ready to protect or restore your vehicle?"
        description="Contact Royal Detail 100 on 067 815 7949 or send a tailored quote enquiry for your car in Cape Town."
        servicePrefill={relatedService?.whatsappPrefill}
      />
    </>
  );
}
