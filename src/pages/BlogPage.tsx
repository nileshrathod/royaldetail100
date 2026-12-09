import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Search, Tag, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuoteCtaBand } from '../components/QuoteCtaBand';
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

export function BlogPage() {
  const { cms } = useCms();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const activeTag = searchParams.get('tag') || '';
  const [query, setQuery] = useState('');

  const publishedPosts = useMemo(
    () =>
      [...(cms.blogPosts ?? [])]
        .filter((post) => post.status === 'published')
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()),
    [cms.blogPosts]
  );

  // Only list categories that actually contain at least one published article
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of publishedPosts) {
      counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [publishedPosts]);

  // Top tags across published posts
  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of publishedPosts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return publishedPosts.filter((post) => {
      if (activeCategory !== 'all' && post.category !== activeCategory) return false;
      if (activeTag && !post.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase())) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.excerpt.toLowerCase().includes(normalizedQuery) ||
        post.category.toLowerCase().includes(normalizedQuery) ||
        post.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [publishedPosts, activeCategory, activeTag, query]);

  const setCategoryFilter = (category: string) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'all') next.delete('category');
    else next.set('category', category);
    setSearchParams(next, { replace: true });
  };

  const setTagFilter = (tag: string) => {
    const next = new URLSearchParams(searchParams);
    if (!tag || tag.toLowerCase() === activeTag.toLowerCase()) next.delete('tag');
    else next.set('tag', tag);
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilter = activeCategory !== 'all' || Boolean(activeTag) || Boolean(query.trim());
  const featuredPost = !hasActiveFilter && filteredPosts.length > 0 ? filteredPosts[0] : null;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Detailing Blog', path: '/blog' },
  ];

  return (
    <>
      <SeoHead path="/blog" breadcrumbs={breadcrumbs} />

      {/* Editorial Header */}
      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="max-w-3xl space-y-5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Detailing Insights · Royal Detail 100
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] text-[var(--text-primary)]">
              Vehicle Care, Paint Protection &amp; Detailing Guides
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Practical guides on auto detailing, paint protection film (PPF), ceramic coatings,
              and vinyl wrapping — migrated from the original Royal Detail 100 journal for Cape Town
              vehicle owners.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="py-8 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter articles by category">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                aria-pressed={activeCategory === 'all'}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                All Guides ({publishedPosts.length})
              </button>
              {categories.map((cat) => {
                const active = activeCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategoryFilter(cat.name)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {cat.name} ({cat.count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="blog-search-input" className="sr-only">
                Search detailing articles
              </label>
              <input
                id="blog-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guides, topics, tags..."
                className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {popularTags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-hairline)]">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] mr-1">
                <Tag className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Topics:</span>
              </span>
              {popularTags.map((tag) => {
                const active = activeTag.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTagFilter(tag)}
                    aria-pressed={active}
                    className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium'
                        : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 ml-auto text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear filters</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* Articles Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          {filteredPosts.length === 0 ? (
            <div className="p-10 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center space-y-4">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                No matching guides found
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                Try clearing your search term or selecting a different category to view all
                published Royal Detail 100 articles.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Featured Lead Article */}
              {featuredPost ? (
                <article className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden group">
                  <Link
                    to={`/blog/${featuredPost.slug}`}
                    className="lg:col-span-7 block overflow-hidden bg-[var(--bg-elevated)] aspect-[16/10] lg:aspect-auto"
                  >
                    <img
                      src={sanitizeSafeImageSrc(featuredPost.featuredImage)}
                      alt={featuredPost.featuredImageAlt}
                      width={1600}
                      height={900}
                      fetchPriority="high"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </Link>
                  <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                        <span className="text-[var(--accent)] font-medium">
                          {featuredPost.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          <time dateTime={featuredPost.publishedAt}>
                            {formatArticleDate(featuredPost.publishedAt)}
                          </time>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{featuredPost.readingTimeMinutes} min read</span>
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-semibold leading-snug text-[var(--text-primary)]">
                        <Link
                          to={`/blog/${featuredPost.slug}`}
                          className="hover:text-[var(--accent)] transition-colors"
                        >
                          {featuredPost.title}
                        </Link>
                      </h2>

                      <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        {featuredPost.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                      <span className="text-xs text-[var(--text-muted)]">
                        By {featuredPost.author}
                      </span>
                      <Link
                        to={`/blog/${featuredPost.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                      >
                        <span>Read Full Guide</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ) : null}

              {/* Article Card Grid */}
              {gridPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                  {gridPosts.map((post) => (
                    <article
                      key={post.id}
                      className="flex flex-col border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden group"
                    >
                      <Link
                        to={`/blog/${post.slug}`}
                        className="block overflow-hidden aspect-[16/9] bg-[var(--bg-elevated)] border-b border-[var(--border-hairline)]"
                      >
                        <img
                          src={sanitizeSafeImageSrc(post.featuredImage)}
                          alt={post.featuredImageAlt}
                          width={1600}
                          height={900}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      </Link>
                      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
                            <span className="text-[var(--accent)] font-medium">
                              {post.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={post.publishedAt}>
                              {formatArticleDate(post.publishedAt)}
                            </time>
                            <span aria-hidden="true">·</span>
                            <span>{post.readingTimeMinutes} min read</span>
                          </div>

                          <h2 className="text-xl sm:text-2xl font-semibold leading-snug text-[var(--text-primary)]">
                            <Link
                              to={`/blog/${post.slug}`}
                              className="hover:text-[var(--accent)] transition-colors"
                            >
                              {post.title}
                            </Link>
                          </h2>

                          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                          <div className="flex flex-wrap gap-1.5">
                            {post.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 text-[11px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-muted)]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <Link
                            to={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap shrink-0"
                          >
                            <span>Read</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <QuoteCtaBand
        heading="Want tailored advice for your vehicle?"
        description="Speak directly with Royal Detail 100 in Brackenfell, Cape Town about detailing, paint correction, PPF, vinyl wraps, or ceramic coating."
      />
    </>
  );
}
