import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import { getActiveSocialLinks } from '../utils/formatters';

export type AdminTabId =
  | 'dashboard'
  | 'settings'
  | 'navigation'
  | 'pages'
  | 'blog'
  | 'gallery'
  | 'comparisons'
  | 'contact'
  | 'seo';

export function AdminDashboardSection({ onNavigateTab }: { onNavigateTab: (tab: AdminTabId) => void }) {
  const { cms, exportCmsSnapshot, importCmsSnapshot, resetCmsToDefaults } = useCms();
  const [confirmReset, setConfirmReset] = useState(false);
  const [importMessage, setImportMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const publishedServicesCount = cms.services.filter((s) => s.status === 'published').length;
  const publishedBlogCount = (cms.blogPosts ?? []).filter((b) => b.status === 'published').length;
  const draftBlogCount = (cms.blogPosts ?? []).filter((b) => b.status === 'draft').length;
  const unverifiedBlogImagesCount = (cms.blogPosts ?? []).filter(
    (b) => b.imageOwnershipPendingVerification
  ).length;
  const publishedGalleryCount = cms.galleryImages.filter((i) => i.status === 'published').length;
  const demoGalleryCount = cms.galleryImages.filter(
    (i) => i.status === 'published' && i.isDemoAsset
  ).length;
  const publishedComparisonsCount = cms.comparisons.filter((c) => c.status === 'published').length;
  const activeSocialsCount = getActiveSocialLinks(cms.socialLinks, 'footer').length;

  const readinessChecks = [
    {
      label: 'Telephone number confirmed',
      passed: cms.contact.phoneConfirmed,
      tab: 'contact' as AdminTabId,
      detail: cms.contact.phoneConfirmed ? cms.contact.phoneDisplay : 'Placeholder active',
    },
    {
      label: 'WhatsApp Business number confirmed',
      passed: cms.contact.whatsappConfirmed && Boolean(cms.contact.whatsappNumber.trim()),
      tab: 'contact' as AdminTabId,
      detail: cms.contact.whatsappConfirmed ? cms.contact.whatsappDisplay : 'Placeholder active',
    },
    {
      label: 'Official business email confirmed',
      passed: cms.contact.emailConfirmed,
      tab: 'contact' as AdminTabId,
      detail: cms.contact.emailConfirmed ? cms.contact.email : 'Placeholder active',
    },
    {
      label: 'Brackenfell Industrial street address & map confirmed',
      passed: cms.contact.addressConfirmed,
      tab: 'contact' as AdminTabId,
      detail: cms.contact.addressConfirmed
        ? cms.contact.streetAddress
        : 'Map directions withheld until confirmed',
    },
    {
      label: 'Trading hours confirmed',
      passed: cms.contact.hoursConfirmed,
      tab: 'contact' as AdminTabId,
      detail: cms.contact.hoursConfirmed ? 'Confirmed' : 'Pending owner confirmation',
    },
    {
      label: 'Authentic client photography uploaded',
      passed: publishedGalleryCount > 0 && demoGalleryCount === 0,
      tab: 'gallery' as AdminTabId,
      detail:
        demoGalleryCount > 0
          ? `${demoGalleryCount} of ${publishedGalleryCount} published gallery photos are labelled demonstration assets`
          : 'All published photos marked authentic',
    },
    {
      label: 'Migrated blog media licensing verified',
      passed: unverifiedBlogImagesCount === 0,
      tab: 'blog' as AdminTabId,
      detail:
        unverifiedBlogImagesCount > 0
          ? `${unverifiedBlogImagesCount} migrated blog images from GoDaddy Airo pending owner rights confirmation`
          : 'All blog featured images verified',
    },
  ];

  const handleDownloadJson = () => {
    const json = exportCmsSnapshot();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `royaldetail100-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importCmsSnapshot(text);
      if (result.ok) {
        setImportMessage({ ok: true, text: 'CMS JSON snapshot imported into this browser.' });
      } else {
        setImportMessage({ ok: false, text: result.error || 'Import failed.' });
      }
    } catch {
      setImportMessage({ ok: false, text: 'Could not read selected file.' });
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          CMS Overview &amp; Publishing Readiness
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Real content counts from your current CMS data. No fabricated traffic, lead counts, or
          analytics metrics are displayed.
        </p>
      </div>

      {/* Real Content Inventory Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('pages')}
          className="text-left p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)]">Published Services</p>
          <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
            {publishedServicesCount}
          </p>
          <p className="mt-1 text-xs text-[var(--accent)]">Edit services</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('blog')}
          className="text-left p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)]">Blog Articles</p>
          <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
            {publishedBlogCount}
          </p>
          <p className="mt-1 text-xs text-[var(--accent)]">
            {draftBlogCount} drafts in queue
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('gallery')}
          className="text-left p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)]">Gallery Photos</p>
          <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
            {publishedGalleryCount}
          </p>
          <p className="mt-1 text-xs text-[var(--accent)]">Manage gallery</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('comparisons')}
          className="text-left p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)]">Before &amp; After</p>
          <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
            {publishedComparisonsCount}
          </p>
          <p className="mt-1 text-xs text-[var(--accent)]">Manage sets</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('contact')}
          className="text-left p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)]">Social Profiles</p>
          <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
            {activeSocialsCount}
          </p>
          <p className="mt-1 text-xs text-[var(--accent)]">Configure socials</p>
        </button>
      </div>

      {/* Pre-Launch Validation Checklist */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Pre-Production Owner Verification Status
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Items flagged below remain placeholders and should be confirmed before going live on
              www.royaldetail100.co.za.
            </p>
          </div>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap"
          >
            <span>Open Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
          {readinessChecks.map((item) => (
            <li
              key={item.label}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                {item.passed ? (
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--ok-text)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-4 h-4 text-[var(--warn-text)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.detail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab(item.tab)}
                className="self-start sm:self-center px-3 py-1.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.passed ? 'Review' : 'Update'}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Quick Actions & Snapshot Tools */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">
            Demo Snapshot Backup &amp; Reset
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Export your review edits as JSON to share with a developer, import a saved snapshot, or
            reset back to the original demonstration seed data.
          </p>
        </div>

        {importMessage ? (
          <div
            role="status"
            className={`p-3 border text-xs ${
              importMessage.ok
                ? 'bg-[var(--ok-bg)] border-[var(--ok-border)] text-[var(--ok-text)]'
                : 'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--danger-text)]'
            }`}
          >
            {importMessage.text}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Export CMS JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Import CMS JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--danger-border)] text-xs font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 p-2 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger-text)]">
              <span>Reset all local edits?</span>
              <button
                type="button"
                onClick={() => {
                  resetCmsToDefaults();
                  setConfirmReset(false);
                  setImportMessage({ ok: true, text: 'Restored default demonstration content.' });
                }}
                className="px-2.5 py-1 bg-red-700 text-white font-medium cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
