import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import { Camera, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { getVisiblePublicGalleryCategories, sanitizeSafeImageSrc } from '../utils/formatters';
import { AUTHENTIC_PORTFOLIO_SLOTS } from '../data/gallery';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StudioImage } from '../components/StudioImage';
import { QuoteCtaBand } from '../components/QuoteCtaBand';

export function GalleryPage() {
  const { cms } = useCms();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedTriggerRef = useRef<HTMLElement | null>(null);

  const publishedImages = useMemo(
    () =>
      [...cms.galleryImages]
        .filter((img) => img.status === 'published')
        .sort((a, b) => a.order - b.order),
    [cms.galleryImages]
  );

  // Never show empty categories on the public website
  const visibleCategories = useMemo(
    () => getVisiblePublicGalleryCategories(cms.galleryCategories, publishedImages),
    [cms.galleryCategories, publishedImages]
  );

  const categoryNameBySlug = useMemo(() => {
    const map = new Map<string, string>();
    cms.galleryCategories.forEach((cat) => map.set(cat.slug, cat.name));
    return map;
  }, [cms.galleryCategories]);

  // If the active category becomes hidden or empty after CMS edits, fall back to 'all'
  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      !visibleCategories.some((cat) => cat.slug === activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, visibleCategories]);

  const filteredImages = useMemo(() => {
    if (activeCategory === 'all') return publishedImages;
    return publishedImages.filter((img) => img.categorySlug === activeCategory);
  }, [activeCategory, publishedImages]);

  // Group counts per project so multi-photo projects are clearly identifiable
  const projectPhotoCounts = useMemo(() => {
    const counts = new Map<string, number>();
    filteredImages.forEach((img) => {
      const key = img.projectGroup || img.title;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return counts;
  }, [filteredImages]);

  const activeLightboxItem =
    lightboxIndex !== null && filteredImages[lightboxIndex] ? filteredImages[lightboxIndex] : null;

  const openLightbox = useCallback((idx: number) => {
    lastFocusedTriggerRef.current = document.activeElement as HTMLElement | null;
    setLightboxIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    requestAnimationFrame(() => {
      lastFocusedTriggerRef.current?.focus();
    });
  }, []);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredImages.length === 0) return null;
      return (prev - 1 + filteredImages.length) % filteredImages.length;
    });
  }, [filteredImages.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredImages.length === 0) return null;
      return (prev + 1) % filteredImages.length;
    });
  }, [filteredImages.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    closeButtonRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, closeLightbox, goPrev, goNext]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta > 0) goPrev();
      else goNext();
    }
    touchStartX.current = null;
  };

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Gallery & Portfolio', path: '/gallery' },
  ];

  return (
    <>
      <SeoHead path="/gallery" breadcrumbs={breadcrumbs} />

      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="max-w-3xl space-y-5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Categorized Showcase &amp; Visual Transparency
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] text-[var(--text-primary)]">
              Gallery &amp; Portfolio
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Browse multi-photograph studio showcases across detailing, paint correction, PPF,
              vinyl wraps, ceramic coating, and interior &amp; wheel care. Demonstration imagery is
              clearly labelled so it is never confused with verified Royal Detail 100 client
              vehicles.
            </p>
          </div>

          {/* Dynamic Category Filters — empty categories automatically hidden */}
          <div
            role="group"
            aria-label="Filter gallery by service category"
            className="mt-10 flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-6"
          >
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setLightboxIndex(null);
              }}
              aria-pressed={activeCategory === 'all'}
              className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
              }`}
            >
              All ({publishedImages.length})
            </button>

            {visibleCategories.map((cat) => {
              const count = publishedImages.filter((i) => i.categorySlug === cat.slug).length;
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.slug);
                    setLightboxIndex(null);
                  }}
                  aria-pressed={active}
                  className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Responsive Multi-Image Gallery Grid */}
      <section className="py-16 lg:py-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredImages.map((item, idx) => {
              const catName = categoryNameBySlug.get(item.categorySlug) ?? item.categorySlug;
              const projectCount = projectPhotoCounts.get(item.projectGroup || item.title) ?? 1;

              return (
                <article
                  key={item.id}
                  className="group bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="relative overflow-hidden">
                      <button
                        type="button"
                        onClick={() => openLightbox(idx)}
                        aria-label={`Open full viewer for ${item.title}`}
                        className="block w-full text-left cursor-pointer relative"
                      >
                        <StudioImage
                          src={item.imageUrl}
                          alt={item.altText}
                          aspectClass="aspect-[4/3]"
                          className="border-0"
                          imgClassName="group-hover:scale-[1.03]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B0B0D]/85 border border-white/15 text-xs font-medium text-[#F4F3EF] group-hover:border-[#C9A96E] transition-colors"
                        >
                          <Maximize2 className="w-3.5 h-3.5 text-[#C9A96E]" aria-hidden="true" />
                          <span>View</span>
                        </span>
                      </button>
                    </div>

                    <div className="p-5 sm:p-6 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
                        <span className="text-[var(--accent)] font-medium">{catName}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.isDemoAsset ? 'Demonstration asset' : 'Authentic client build'}
                        </span>
                        {projectCount > 1 ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{projectCount}-photo set</span>
                          </>
                        ) : null}
                      </div>

                      <h2 className="text-xl font-semibold text-[var(--text-primary)] leading-snug">
                        {item.title}
                      </h2>

                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                  </div>

                  {item.projectGroup ? (
                    <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                      Project set: <span className="text-[var(--text-secondary)]">{item.projectGroup}</span>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Authentic Royal Detail 100 Owner Photography Slots */}
      <section className="py-16 lg:py-20 bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10 space-y-2.5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Authentic Client Portfolio
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              Ready for Genuine Royal Detail 100 Client Vehicles
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
              Demonstration visuals above are strictly separated from authentic client builds. Using
              the <strong>Admin CMS → Gallery Manager</strong>, the owner can upload real
              photographs, mark them as authentic client projects, and unpublish or replace any
              demonstration imagery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {AUTHENTIC_PORTFOLIO_SLOTS.map((slot) => (
              <div
                key={slot.id}
                className="p-6 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>{slot.categoryLabel}</span>
                    <Camera className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    {slot.slotTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {slot.recommendedPhotos}
                  </p>
                </div>
                <p className="text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--border-hairline)]">
                  Awaiting verified owner photos
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Lightbox Image Viewer with Prev/Next, Keyboard & Touch Swipe */}
      {activeLightboxItem && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 bg-[#0B0B0D]/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--border-hairline)]">
              <div className="min-w-0">
                <p className="text-xs text-[var(--accent)] font-medium truncate">
                  {categoryNameBySlug.get(activeLightboxItem.categorySlug) ??
                    activeLightboxItem.categorySlug}{' '}
                  ·{' '}
                  {activeLightboxItem.isDemoAsset
                    ? 'Demonstration studio image'
                    : 'Authentic client vehicle'}{' '}
                  ·{' '}
                  <span className="tabular-nums">
                    {lightboxIndex + 1} / {filteredImages.length}
                  </span>
                </p>
                <h2
                  id="gallery-lightbox-title"
                  className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] truncate"
                >
                  {activeLightboxItem.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close image viewer"
                className="w-10 h-10 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Viewport with Prev / Next Controls */}
            <div className="relative bg-[#0B0B0D] flex items-center justify-center">
              <img
                src={sanitizeSafeImageSrc(activeLightboxItem.imageUrl)}
                alt={activeLightboxItem.altText}
                width={1200}
                height={896}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full max-h-[65vh] object-contain mx-auto select-none"
              />

              {filteredImages.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photograph"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#0B0B0D]/80 border border-white/20 text-[#F4F3EF] hover:border-[#C9A96E] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photograph"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#0B0B0D]/80 border border-white/20 text-[#F4F3EF] hover:border-[#C9A96E] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>

            {/* Caption & Project Description Footer */}
            <div className="px-5 py-4 border-t border-[var(--border-hairline)] space-y-1.5">
              <p className="text-sm text-[var(--text-primary)]">{activeLightboxItem.caption}</p>
              {activeLightboxItem.projectDescription ? (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {activeLightboxItem.projectDescription}
                </p>
              ) : null}
              <p className="text-xs text-[var(--text-muted)] pt-1">
                Tip: Use Left / Right arrow keys, swipe on touch screens, or press Escape to close.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <QuoteCtaBand
        heading="Want tailored advice for your own vehicle?"
        description="Send your make, model, paint colour, and protection goals to Royal Detail 100 to arrange an in-person assessment."
      />
    </>
  );
}
