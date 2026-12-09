import { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  DEMO_SUBDOMAIN_HOST,
  PRODUCTION_CANONICAL_ORIGIN,
  SITE_ENV,
} from '../config/env';
import type { PageSeoEntry } from '../types/cms';
import { buildCanonicalUrlForPath, generateSitemapXml } from '../utils/formatters';

export function AdminSeoSection() {
  const { cms, updateCms } = useCms();
  const [seoDraft, setSeoDraft] = useState<PageSeoEntry[]>(cms.pageSeo);
  const [selectedPath, setSelectedPath] = useState<string>(cms.pageSeo[0]?.path ?? '/');
  const [savedBanner, setSavedBanner] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  const selectedEntry = seoDraft.find((e) => e.path === selectedPath) ?? seoDraft[0];

  const updateSelected = (patch: Partial<PageSeoEntry>) => {
    if (!selectedEntry) return;
    setSeoDraft((prev) =>
      prev.map((entry) => (entry.path === selectedEntry.path ? { ...entry, ...patch } : entry))
    );
  };

  const handleSave = () => {
    const res = updateCms((prev) => ({ ...prev, pageSeo: seoDraft }));
    if (res.ok) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    }
  };

  const generatedSitemap = useMemo(
    () =>
      generateSitemapXml(
        { ...cms, pageSeo: seoDraft },
        PRODUCTION_CANONICAL_ORIGIN
      ),
    [cms, seoDraft]
  );

  const handleCopySitemap = async () => {
    try {
      await navigator.clipboard.writeText(generatedSitemap);
      setCopiedSitemap(true);
      setTimeout(() => setCopiedSitemap(false), 2000);
    } catch {
      setCopiedSitemap(false);
    }
  };

  const handleDownloadSitemap = () => {
    const blob = new Blob([generatedSitemap], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            SEO, Open Graph &amp; Sitemap Manager
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Configure per-page titles, meta descriptions, canonical paths, indexing flags, and
            preview the dynamically generated production XML sitemap.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Save SEO Metadata</span>
        </button>
      </div>

      {/* Environment Indexing Safeguard */}
      <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] leading-relaxed space-y-1.5">
        <p>
          <strong className="text-[var(--text-primary)]">Environment Protection Active:</strong>{' '}
          Current build environment is <code className="text-[var(--accent)]">{SITE_ENV}</code>.
          Demo deployments (such as <code>{DEMO_SUBDOMAIN_HOST}</code>) and <code>/admin</code>{' '}
          always emit <code>noindex, nofollow</code> automatically while preserving canonical URLs
          for <code>{PRODUCTION_CANONICAL_ORIGIN}</code>.
        </p>
        <p className="text-[var(--text-muted)]">
          <strong>Demonstration Note:</strong> Edits made here update your local browser session
          preview only — they do not automatically rewrite static HTML or the deployed{' '}
          <code>public/sitemap.xml</code> until exported or wired to an approved publishing backend.
          Individual blog article SEO settings can be edited in <strong>Blog Manager → SEO</strong>.
        </p>
      </div>

      {savedBanner ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          SEO metadata saved to local browser review storage and sitemap preview refreshed.
        </div>
      ) : null}

      {selectedEntry ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Page List */}
          <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="text-xs text-[var(--text-muted)] px-2 pb-1">Public Pages</p>
            {seoDraft.map((entry) => (
              <button
                key={entry.path}
                type="button"
                onClick={() => setSelectedPath(entry.path)}
                className={`w-full text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                  entry.path === selectedEntry.path
                    ? 'bg-[var(--bg-elevated)] border-[var(--accent)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
                }`}
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">{entry.label}</p>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  {entry.path} · {entry.noIndex ? 'noindex' : 'index'}
                </p>
              </button>
            ))}
          </div>

          {/* Selected Page SEO Fields */}
          <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-hairline)]">
              <div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                  {selectedEntry.label}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Canonical URL: {PRODUCTION_CANONICAL_ORIGIN}
                  {selectedEntry.canonicalPath}
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedEntry.noIndex}
                  onChange={(e) => updateSelected({ noIndex: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Exclude from indexing (noindex)</span>
              </label>
            </div>

            {/* Search Result Snippet Preview */}
            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1">
              <p className="text-[11px] text-[var(--text-muted)] mb-1.5">
                Search Snippet Preview — Google may display an alternative title or snippet based on
                the visitor’s query.
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {buildCanonicalUrlForPath(
                  selectedEntry.canonicalPath || selectedEntry.path,
                  PRODUCTION_CANONICAL_ORIGIN
                )}
              </p>
              <p className="text-base font-medium text-[var(--accent)] leading-snug">
                {selectedEntry.seoTitle || '(Missing SEO title)'}
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {selectedEntry.metaDescription || '(Missing meta description)'}
              </p>
            </div>

            {/* Validation Warnings */}
            {(!selectedEntry.seoTitle.trim() ||
              !selectedEntry.metaDescription.trim() ||
              selectedEntry.seoTitle.length > 65 ||
              selectedEntry.metaDescription.length > 165) ? (
              <div className="p-3 bg-[var(--warn-bg)] border border-[var(--warn-border)] text-xs text-[var(--warn-text)] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  {!selectedEntry.seoTitle.trim() ? <p>SEO title is required.</p> : null}
                  {!selectedEntry.metaDescription.trim() ? (
                    <p>Meta description is required.</p>
                  ) : null}
                  {selectedEntry.seoTitle.length > 65 ? (
                    <p>SEO title exceeds 65 characters and may truncate in search results.</p>
                  ) : null}
                  {selectedEntry.metaDescription.length > 165 ? (
                    <p>Meta description exceeds 165 characters and may truncate in snippets.</p>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="text-[var(--text-muted)]">SEO Title</label>
                <span className="text-[var(--text-muted)] tabular-nums">
                  {selectedEntry.seoTitle.length} chars (target 30–65)
                </span>
              </div>
              <input
                type="text"
                value={selectedEntry.seoTitle}
                onChange={(e) => updateSelected({ seoTitle: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="text-[var(--text-muted)]">Meta Description</label>
                <span className="text-[var(--text-muted)] tabular-nums">
                  {selectedEntry.metaDescription.length} chars (target 120–160)
                </span>
              </div>
              <textarea
                rows={3}
                value={selectedEntry.metaDescription}
                onChange={(e) => updateSelected({ metaDescription: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Open Graph Title
                </label>
                <input
                  type="text"
                  value={selectedEntry.ogTitle}
                  onChange={(e) => updateSelected({ ogTitle: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Open Graph Image Path
                </label>
                <input
                  type="text"
                  value={selectedEntry.ogImage}
                  onChange={(e) => updateSelected({ ogImage: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Open Graph Description
              </label>
              <textarea
                rows={2}
                value={selectedEntry.ogDescription}
                onChange={(e) => updateSelected({ ogDescription: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Dynamic XML Sitemap Generator */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Generated Production XML Sitemap
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Includes all published pages, services, and published blog posts. Automatically
              excludes /admin, draft articles, draft services, noIndex routes, and the demo
              subdomain.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySitemap}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{copiedSitemap ? 'Copied XML' : 'Copy XML'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSitemap}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Download sitemap.xml</span>
            </button>
          </div>
        </div>

        <pre className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
          {generatedSitemap}
        </pre>
      </section>
    </div>
  );
}
