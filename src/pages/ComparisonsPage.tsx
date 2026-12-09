import { useMemo, useState } from 'react';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { QuoteCtaBand } from '../components/QuoteCtaBand';

export function ComparisonsPage() {
  const { cms } = useCms();
  const [selectedService, setSelectedService] = useState<string>('all');

  const publishedComparisons = useMemo(
    () =>
      [...cms.comparisons]
        .filter((item) => item.status === 'published')
        .sort((a, b) => a.order - b.order),
    [cms.comparisons]
  );

  const availableCategories = useMemo(() => {
    const map = new Map<string, string>();
    publishedComparisons.forEach((item) => {
      map.set(item.serviceCategorySlug, item.serviceCategoryLabel);
    });
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
  }, [publishedComparisons]);

  const filtered = useMemo(() => {
    if (selectedService === 'all') return publishedComparisons;
    return publishedComparisons.filter((item) => item.serviceCategorySlug === selectedService);
  }, [publishedComparisons, selectedService]);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Before & After Comparisons', path: '/comparisons' },
  ];

  return (
    <>
      <SeoHead path="/comparisons" breadcrumbs={breadcrumbs} />

      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="max-w-3xl space-y-5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Interactive Visual Inspections
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] text-[var(--text-primary)]">
              Before &amp; After Comparisons
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Slide the divider with mouse, touch, or keyboard arrow keys to compare surface states
              side-by-side. All entries currently displayed are clearly labelled illustrative
              demonstrations awaiting authentic Royal Detail 100 client vehicle photography.
            </p>
          </div>

          {availableCategories.length > 1 ? (
            <div
              role="group"
              aria-label="Filter comparisons by service"
              className="mt-10 flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-6"
            >
              <button
                type="button"
                onClick={() => setSelectedService('all')}
                aria-pressed={selectedService === 'all'}
                className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedService === 'all'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                All Comparisons ({publishedComparisons.length})
              </button>

              {availableCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedService(cat.slug)}
                  aria-pressed={selectedService === cat.slug}
                  className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedService === cat.slug
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {filtered.length === 0 ? (
            <div className="p-10 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center space-y-2">
              <p className="text-base font-medium text-[var(--text-primary)]">
                No published comparisons in this category yet.
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                Add or publish comparisons through Admin CMS → Before &amp; After.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
              {filtered.map((item) => (
                <BeforeAfterSlider key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      <QuoteCtaBand
        heading="Book a paint or protection inspection for your vehicle"
        description="Share your vehicle make, model, and current paint condition to discuss realistic outcomes for your car."
      />
    </>
  );
}
