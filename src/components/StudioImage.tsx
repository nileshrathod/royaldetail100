import { useState } from 'react';
import { Shield } from 'lucide-react';

interface StudioImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  priority?: boolean;
  caption?: string;
  className?: string;
  imgClassName?: string;
}

export function StudioImage({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  priority = false,
  caption,
  className = '',
  imgClassName = '',
}: StudioImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`m-0 ${className}`}>
      <div
        className={`relative overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-hairline)] ${aspectClass}`}
      >
        {!failed && src ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : 'auto'}
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[var(--bg-elevated)]"
          >
            <Shield className="w-8 h-8 text-[var(--accent)] mb-3" aria-hidden="true" />
            <p className="text-sm text-[var(--text-secondary)] max-w-xs">{alt}</p>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-xs text-[var(--text-muted)] leading-relaxed">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
