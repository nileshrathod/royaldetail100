import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { FaqEntry } from '../types/cms';

interface FaqAccordionProps {
  items: FaqEntry[];
  idPrefix: string;
}

export function FaqAccordion({ items, idPrefix }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${idPrefix}-panel-${idx}`;
        const buttonId = `${idPrefix}-button-${idx}`;

        return (
          <div key={`${item.question}-${idx}`}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full py-5 flex items-center justify-between gap-6 text-left font-sans text-base font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <span className="shrink-0 text-[var(--accent)]" aria-hidden="true">
                  {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pb-6 pr-8 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-3xl"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
