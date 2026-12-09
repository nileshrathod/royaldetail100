import { ExternalLink, Globe } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { getActiveSocialLinks } from '../utils/formatters';

interface SocialLinksRowProps {
  placement: 'header' | 'footer' | 'contact';
  compact?: boolean;
}

export function SocialLinksRow({ placement, compact = false }: SocialLinksRowProps) {
  const { cms } = useCms();
  const activeLinks = getActiveSocialLinks(cms.socialLinks, placement);

  if (activeLinks.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {activeLinks.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.displayName} (opens in new tab)`}
          className={
            compact
              ? 'inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap'
              : 'inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap'
          }
        >
          <Globe className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>{item.displayName}</span>
          <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
