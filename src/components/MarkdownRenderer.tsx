import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { BlogArticleImage } from '../types/cms';
import { sanitizeSafeImageSrc, validateSafeExternalUrl } from '../utils/formatters';

interface MarkdownRendererProps {
  content: string;
  articleImages?: BlogArticleImage[];
}

function isSafeInternalPath(href: string): boolean {
  const trimmed = href.trim();
  return trimmed.startsWith('/') && !trimmed.startsWith('//');
}

/**
 * Pure React inline markdown parser (zero dangerouslySetInnerHTML).
 * Safely handles **bold**, *italic*, `code`, and [label](url) with strict URL scheme validation.
 */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3].trim();
      if (isSafeInternalPath(href)) {
        nodes.push(
          <Link
            key={key}
            to={href}
            className="text-[var(--accent)] font-medium underline decoration-[var(--accent)]/60 underline-offset-4 hover:text-[var(--accent-hover)] transition-colors"
          >
            {label}
          </Link>
        );
      } else if (href && validateSafeExternalUrl(href).valid) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] font-medium underline decoration-[var(--accent)]/60 underline-offset-4 hover:text-[var(--accent-hover)] transition-colors"
          >
            {label}
          </a>
        );
      } else {
        // Reject unsafe schemes (javascript:, data:, vbscript:) by rendering plain text
        nodes.push(<span key={key}>{label}</span>);
      }
    } else if (match[4] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-[var(--text-primary)]">
          {match[4]}
        </strong>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <em key={key} className="italic">
          {match[5]}
        </em>
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 text-[0.9em] bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
        >
          {match[6]}
        </code>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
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
  const trimmed = line.trim();
  return /^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(trimmed);
}

function renderInlineFigure(image: BlogArticleImage): ReactNode {
  const safeSrc = sanitizeSafeImageSrc(image.imageUrl);
  if (!safeSrc) return null;
  return (
    <figure key={`article-img-${image.id}`} className="my-10 max-w-4xl">
      <div className="aspect-[16/9] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <img
          src={safeSrc}
          alt={image.altText || 'Automotive detailing editorial photograph'}
          width={1200}
          height={675}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
      {image.caption ? (
        <figcaption className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed max-w-[70ch]">
          {image.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Pure React Markdown block renderer (zero raw HTML injection).
 * Preserves full editorial hierarchy: H2, H3, paragraphs, unordered/ordered lists,
 * blockquotes, horizontal rules, responsive data tables, and structured inline figures.
 */
export function MarkdownRenderer({ content, articleImages = [] }: MarkdownRendererProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  const sortedImages = [...articleImages].sort((a, b) => a.order - b.order);
  const renderedImageIds = new Set<string>();
  let currentH2Section = 0;
  let i = 0;

  const flushFiguresForSection = (sectionIndex: number) => {
    for (const img of sortedImages) {
      if (!renderedImageIds.has(img.id) && img.afterSectionIndex === sectionIndex) {
        const fig = renderInlineFigure(img);
        if (fig) blocks.push(fig);
        renderedImageIds.add(img.id);
      }
    }
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-10 max-w-[70ch] border-[var(--border-hairline)]" />);
      i++;
      continue;
    }

    // Heading H2 / H3 / H4 (never emit H1 inside article body to preserve single H1 hierarchy)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (level <= 2) {
        flushFiguresForSection(currentH2Section);
        currentH2Section++;
        blocks.push(
          <h2
            key={`h2-${i}`}
            className="mt-12 mb-4 max-w-[70ch] text-2xl sm:text-[28px] font-semibold leading-snug text-[var(--text-primary)] scroll-mt-24"
          >
            {renderInline(text, `h2-${i}`)}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={`h3-${i}`}
            className="mt-8 mb-3 max-w-[70ch] text-xl sm:text-[22px] font-semibold leading-snug text-[var(--text-primary)] scroll-mt-24"
          >
            {renderInline(text, `h3-${i}`)}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Markdown Table
    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableCells(trimmed);
      const rows: string[][] = [];
      const tableStart = i;
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${tableStart}`}
          className="my-8 overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                {headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    scope="col"
                    className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap"
                  >
                    {renderInline(header, `th-${tableStart}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[var(--bg-elevated)]/40 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 text-[var(--text-secondary)] align-top ${
                        cIdx === 0 ? 'font-medium text-[var(--text-primary)]' : ''
                      }`}
                    >
                      {renderInline(cell, `td-${tableStart}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      const startIdx = i;
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${startIdx}`}
          className="my-7 max-w-[70ch] pl-5 border-l-2 border-[var(--accent)] bg-[var(--bg-surface)] py-4 pr-5 text-sm sm:text-base italic text-[var(--text-secondary)] leading-relaxed"
        >
          {renderInline(quoteLines.join(' '), `bq-${startIdx}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${startIdx}`}
          className="my-5 max-w-[70ch] space-y-2.5 pl-5 list-disc marker:text-[var(--accent)]"
        >
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-[15px] sm:text-base text-[var(--text-secondary)] leading-[1.75] pl-1"
            >
              {renderInline(item, `ul-${startIdx}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${startIdx}`}
          className="my-5 max-w-[70ch] space-y-2.5 pl-5 list-decimal marker:text-[var(--accent)] marker:font-medium"
        >
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-[15px] sm:text-base text-[var(--text-secondary)] leading-[1.75] pl-1"
            >
              {renderInline(item, `ol-${startIdx}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect contiguous plain lines)
    const paraLines: string[] = [];
    const startIdx = i;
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
    blocks.push(
      <p
        key={`p-${startIdx}`}
        className="my-5 max-w-[70ch] text-[15px] sm:text-[16.5px] text-[var(--text-secondary)] leading-[1.8]"
      >
        {renderInline(paraLines.join(' '), `p-${startIdx}`)}
      </p>
    );
  }

  // Render any remaining inline figures configured after the final section
  for (const img of sortedImages) {
    if (!renderedImageIds.has(img.id)) {
      const fig = renderInlineFigure(img);
      if (fig) blocks.push(fig);
      renderedImageIds.add(img.id);
    }
  }

  return <div className="max-w-none">{blocks}</div>;
}
