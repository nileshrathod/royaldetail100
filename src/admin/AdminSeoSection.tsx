import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  DEMO_SUBDOMAIN_HOST,
  PRODUCTION_CANONICAL_ORIGIN,
  SITE_ENV,
} from '../config/env';
import type { PageSeoEntry } from '../types/cms';
import {
  buildCanonicalUrlForPath,
  evaluatePageSeoReadiness,
  generateSitemapXml,
  sanitizeVerificationToken,
} from '../utils/formatters';

export function AdminSeoSection() {
  const { cms, updateCms } = useCms();
  const [seoDraft, setSeoDraft] = useState<PageSeoEntry[]>(cms.pageSeo);
  const [gscInput, setGscInput] = useState<string>(cms.siteSettings.googleSiteVerification || '');
  const [bingInput, setBingInput] = useState<string>(cms.siteSettings.bingSiteVerification || '');
  const [selectedPath, setSelectedPath] = useState<string>(cms.pageSeo[0]?.path ?? '/');
  const [savedBanner, setSavedBanner] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);
  const [copiedSitemapUrl, setCopiedSitemapUrl] = useState(false);

  const selectedEntry = seoDraft.find((e) => e.path === selectedPath) ?? seoDraft[0];
  const productionSitemapUrl = `${PRODUCTION_CANONICAL_ORIGIN}/sitemap.xml`;
  const cleanGscToken = sanitizeVerificationToken(gscInput);
  const cleanBingToken = sanitizeVerificationToken(bingInput);

  const updateSelected = (patch: Partial<PageSeoEntry>) => {
    if (!selectedEntry) return;
    setSeoDraft((prev) =>
      prev.map((entry) => (entry.path === selectedEntry.path ? { ...entry, ...patch } : entry))
    );
  };

  const handleSave = () => {
    const cleanedGsc = sanitizeVerificationToken(gscInput);
    const cleanedBing = sanitizeVerificationToken(bingInput);
    setGscInput(cleanedGsc);
    setBingInput(cleanedBing);

    const res = updateCms((prev) => ({
      ...prev,
      siteSettings: {
        ...prev.siteSettings,
        googleSiteVerification: cleanedGsc,
        bingSiteVerification: cleanedBing,
      },
      pageSeo: seoDraft,
    }));
    if (res.ok) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    }
  };

  const selectedAudit = useMemo(
    () => (selectedEntry ? evaluatePageSeoReadiness(selectedEntry) : null),
    [selectedEntry]
  );

  const generatedSitemap = useMemo(
    () =>
      generateSitemapXml(
        { ...cms, pageSeo: seoDraft },
        PRODUCTION_CANONICAL_ORIGIN
      ),
    [cms, seoDraft]
  );

  const pagesWithKeywordsCount = useMemo(
    () => seoDraft.filter((e) => Boolean((e.focusKeyword || '').trim())).length,
    [seoDraft]
  );

  const pagesWithMetaCount = useMemo(
    () =>
      seoDraft.filter(
        (e) => e.seoTitle.trim().length > 0 && e.metaDescription.trim().length > 0
      ).length,
    [seoDraft]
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

  const handleCopySitemapUrl = async () => {
    try {
      await navigator.clipboard.writeText(productionSitemapUrl);
      setCopiedSitemapUrl(true);
      setTimeout(() => setCopiedSitemapUrl(false), 2000);
    } catch {
      setCopiedSitemapUrl(false);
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
            SEO, Keywords, Search Console &amp; Sitemap Manager
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage Google Search Console verification, per-page target keywords, meta titles &amp;
            descriptions, Open Graph cards, and your XML sitemap in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Save SEO Settings</span>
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
          preview only. For production static builds, also set <code>VITE_GSC_VERIFICATION</code>{' '}
          in your deployment environment variables (or update <code>cmsSeed.ts</code>) so Googlebot
          reads the verification tag in raw HTML. Individual blog article SEO settings can be edited
          in <strong>Blog Manager → SEO</strong>.
        </p>
      </div>

      {savedBanner ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          SEO settings, verification tokens, and target keywords saved to local browser review
          storage.
        </div>
      ) : null}

      {/* Google Search Console & Indexing Launch Panel */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Google Search Console &amp; Indexing Setup</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Connect ownership verification tags and prepare your production domain (
              <code>{PRODUCTION_CANONICAL_ORIGIN}</code>) for Google indexing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySitemapUrl}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{copiedSitemapUrl ? 'Copied Sitemap URL' : 'Copy Sitemap URL'}</span>
            </button>
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <span>Open Search Console</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Verification Meta Tag Inputs */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="gsc-verification-input"
                className="block text-xs font-medium text-[var(--text-primary)] mb-1"
              >
                Google Search Console Verification Code (HTML Tag Method)
              </label>
              <input
                id="gsc-verification-input"
                type="text"
                value={gscInput}
                onChange={(e) => setGscInput(e.target.value)}
                placeholder='Paste code or full <meta name="google-site-verification" content="..." /> tag'
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              />
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                In Google Search Console → Add Property → URL Prefix → HTML tag, paste either the
                full meta tag or just the <code>content</code> token.
              </p>
              {cleanGscToken ? (
                <code className="mt-2 block p-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] text-[var(--accent)] break-all">
                  {`<meta name="google-site-verification" content="${cleanGscToken}" />`}
                </code>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="bing-verification-input"
                className="block text-xs font-medium text-[var(--text-primary)] mb-1"
              >
                Bing Webmaster Tools Verification Code (Optional)
              </label>
              <input
                id="bing-verification-input"
                type="text"
                value={bingInput}
                onChange={(e) => setBingInput(e.target.value)}
                placeholder='Paste msvalidate.01 token or full <meta name="msvalidate.01" ... /> tag'
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              />
              {cleanBingToken ? (
                <code className="mt-2 block p-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] text-[var(--accent)] break-all">
                  {`<meta name="msvalidate.01" content="${cleanBingToken}" />`}
                </code>
              ) : null}
            </div>
          </div>

          {/* 4-Step Google Indexing Checklist */}
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Google Indexing Launch Checklist</span>
              </p>
              <span className="text-[11px] text-[var(--text-muted)]">
                Submit production domain only
              </span>
            </div>

            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                {cleanGscToken ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--ok-text)] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[var(--warn-text)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">1. Google Search Console:</strong>{' '}
                  {cleanGscToken
                    ? 'Verification tag configured. Verify ownership in GSC once deployed to production.'
                    : 'Add your verification token on the left (or verify via DNS TXT record when launching on www.royaldetail100.co.za).'}
                </span>
              </li>

              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--ok-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">2. XML Sitemap Ready:</strong>{' '}
                  Auto-generated at build time. Submit{' '}
                  <code className="text-[var(--accent)]">{productionSitemapUrl}</code> inside
                  Search Console → Sitemaps after production launch.
                </span>
              </li>

              <li className="flex items-start gap-2">
                {pagesWithKeywordsCount === seoDraft.length ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--ok-text)] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[var(--warn-text)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">3. Page Target Keywords:</strong>{' '}
                  {pagesWithKeywordsCount}/{seoDraft.length} public pages have a primary target
                  keyword configured below.
                </span>
              </li>

              <li className="flex items-start gap-2">
                {pagesWithMetaCount === seoDraft.length ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--ok-text)] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[var(--warn-text)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">
                    4. Meta Titles &amp; Descriptions:
                  </strong>{' '}
                  {pagesWithMetaCount}/{seoDraft.length} public pages have unique titles and
                  descriptions configured (plus all 9 blog posts in Blog Manager).
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {selectedEntry && selectedAudit ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Page List */}
          <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="text-xs text-[var(--text-muted)] px-2 pb-1">Public Pages</p>
            {seoDraft.map((entry) => {
              const audit = evaluatePageSeoReadiness(entry);
              return (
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
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {entry.label}
                    </p>
                    <span
                      className={`text-[11px] font-medium tabular-nums shrink-0 ${
                        audit.passedCount === audit.totalCount
                          ? 'text-[var(--ok-text)]'
                          : 'text-[var(--warn-text)]'
                      }`}
                    >
                      {audit.passedCount}/{audit.totalCount}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {entry.path} · {entry.focusKeyword || 'No keyword'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Page SEO Fields */}
          <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[var(--border-hairline)]">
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

            {/* Target Keyword Optimization */}
            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Target Keyword Optimization
                </p>
                <span
                  className={`text-xs font-medium tabular-nums ${
                    selectedAudit.passedCount === selectedAudit.totalCount
                      ? 'text-[var(--ok-text)]'
                      : 'text-[var(--warn-text)]'
                  }`}
                >
                  On-Page Readiness: {selectedAudit.passedCount}/{selectedAudit.totalCount} (
                  {selectedAudit.score}%)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Primary Target Keyword
                  </label>
                  <input
                    type="text"
                    value={selectedEntry.focusKeyword || ''}
                    onChange={(e) => updateSelected({ focusKeyword: e.target.value })}
                    placeholder="e.g. ceramic coating Cape Town"
                    className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Secondary Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={(selectedEntry.secondaryKeywords || []).join(', ')}
                    onChange={(e) =>
                      updateSelected({
                        secondaryKeywords: e.target.value
                          .split(',')
                          .map((k) => k.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="e.g. Brackenfell detailing, hydrophobic coating"
                    className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {selectedAudit.checks.map((check) => (
                  <div
                    key={check.id}
                    className="flex items-start gap-2 text-xs p-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                  >
                    {check.passed ? (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[var(--ok-text)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="w-3.5 h-3.5 text-[var(--warn-text)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[var(--text-primary)] font-medium leading-tight">
                        {check.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {check.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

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
                  {selectedEntry.metaDescription.length} chars (target 115–165)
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
          <div className="flex flex-wrap items-center gap-2">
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
