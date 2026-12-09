import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { ComparisonItem } from '../types/cms';
import { sanitizeSafeImageSrc } from '../utils/formatters';

interface BeforeAfterSliderProps {
  item: ComparisonItem;
  compact?: boolean;
}

export function BeforeAfterSlider({ item, compact = false }: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<number>(() =>
    Math.min(95, Math.max(5, item.initialPosition ?? 50))
  );
  const [isDragging, setIsDragging] = useState(false);

  // Sync if admin edits initialPosition in live preview
  useEffect(() => {
    setPosition(Math.min(95, Math.max(5, item.initialPosition ?? 50)));
  }, [item.initialPosition, item.id]);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, ratio)));
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updatePositionFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePositionFromClientX(event.clientX);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((prev) => Math.max(0, prev - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((prev) => Math.min(100, prev + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(100);
    }
  };

  const roundedPos = Math.round(position);

  return (
    <article className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden flex flex-col">
      {/* Interactive Comparison Viewport — both images locked identically via clip-path so zero jump or stretch */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative aspect-[4/3] w-full overflow-hidden select-none touch-none cursor-ew-resize bg-[#0B0B0D]"
      >
        {/* Base Layer: AFTER photograph */}
        <img
          src={sanitizeSafeImageSrc(item.afterImageUrl)}
          alt={item.afterAltText}
          width={1200}
          height={896}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />

        {/* Clipped Top Layer: BEFORE photograph */}
        <div
          aria-hidden="true"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <img
            src={sanitizeSafeImageSrc(item.beforeImageUrl)}
            alt={item.beforeAltText}
            width={1200}
            height={896}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* High-contrast Before / After labels */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-3.5 px-2.5 py-1 bg-[#0B0B0D]/80 text-[#F4F3EF] text-xs font-medium tracking-wide border border-white/15"
        >
          Before
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 right-3.5 px-2.5 py-1 bg-[#0B0B0D]/80 text-[#F4F3EF] text-xs font-medium tracking-wide border border-white/15"
        >
          After
        </span>

        {/* Draggable Divider Line & Accessible Slider Handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Before and after comparison slider for ${item.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={roundedPos}
          aria-valuetext={`${roundedPos}% Before, ${100 - roundedPos}% After`}
          onKeyDown={handleKeyDown}
          style={{ left: `${position}%` }}
          className="absolute top-0 bottom-0 -translate-x-1/2 w-10 flex items-center justify-center focus-visible:outline-none group"
        >
          <span
            aria-hidden="true"
            className="w-[2px] h-full bg-[#F4F3EF] shadow-[0_0_12px_rgba(0,0,0,0.85)]"
          />
          <span
            aria-hidden="true"
            className="absolute w-10 h-10 bg-[#0B0B0D]/90 border-2 border-[#C9A96E] text-[#F4F3EF] flex items-center justify-center shadow-lg transition-transform duration-150 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[#C9A96E] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#0B0B0D]"
          >
            <MoveHorizontal className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Metadata & Honest Disclosure */}
      <div className={compact ? 'p-5 space-y-2' : 'p-6 sm:p-7 space-y-3'}>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="text-[var(--accent)] font-medium">{item.serviceCategoryLabel}</span>
          {item.isDemoAsset ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Illustrative demonstration</span>
            </>
          ) : null}
          {item.projectDate ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.projectDate}</span>
            </>
          ) : null}
        </div>

        <h3
          className={`${
            compact ? 'text-xl' : 'text-2xl'
          } font-semibold text-[var(--text-primary)] leading-snug`}
        >
          {item.title}
        </h3>

        {item.vehicleDetails ? (
          <p className="text-xs text-[var(--text-muted)]">{item.vehicleDetails}</p>
        ) : null}

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.description}</p>

        <p className="text-xs text-[var(--text-muted)] pt-1">
          Drag slider or focus handle and use Left/Right arrow keys ({roundedPos}% Before /{' '}
          {100 - roundedPos}% After).
        </p>
      </div>
    </article>
  );
}
