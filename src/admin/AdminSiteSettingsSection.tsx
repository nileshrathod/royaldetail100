import { useState, type ChangeEvent } from 'react';
import { Check, Plus, Trash2, Upload } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useTheme } from '../context/ThemeContext';
import type { AccentPreset, ThemeMode } from '../types/cms';

export function AdminSiteSettingsSection() {
  const { cms, updateCms, uploadDemoImage } = useCms();
  const { resolvedTheme, setMode, hasVisitorOverride, clearVisitorOverride } = useTheme();
  const [form, setForm] = useState(cms.siteSettings);
  const [privacyNotice, setPrivacyNotice] = useState(cms.privacyPage.effectiveNotice);
  const [privacySections, setPrivacySections] = useState(cms.privacyPage.sections);
  const [savedBanner, setSavedBanner] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleSave = () => {
    const res = updateCms((prev) => ({
      ...prev,
      siteSettings: form,
      privacyPage: {
        effectiveNotice: privacyNotice,
        sections: privacySections,
      },
    }));
    if (res.ok) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    }
  };

  const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const res = await uploadDemoImage(file);
    if (res.ok && res.dataUrl) {
      setForm((prev) => ({ ...prev, logoUrl: res.dataUrl! }));
    } else {
      setUploadError(res.error || 'Unable to upload logo.');
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Global Website Settings &amp; Theme
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Configure brand identity, Light/Dark preview, metallic accent palette,
            announcement banner, footer copy, and Privacy Policy content.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Save Settings</span>
        </button>
      </div>

      {savedBanner ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          Global settings and Privacy Policy saved to local browser review storage.
        </div>
      ) : null}

      {/* Brand Identity */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <h3 className="text-xl font-semibold text-[var(--text-primary)]">Brand &amp; Header</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">Business Name</label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Optional Logo Image (URL or local upload)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="Leave blank for clean editorial wordmark"
                className="flex-1 px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
            {uploadError ? (
              <p className="mt-1 text-xs text-[var(--danger-text)]">{uploadError}</p>
            ) : null}
          </div>

          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Primary Header CTA Label
            </label>
            <input
              type="text"
              value={form.headerCtaLabel}
              onChange={(e) => setForm({ ...form, headerCtaLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Primary Header CTA Destination Path
            </label>
            <input
              type="text"
              value={form.headerCtaPath}
              onChange={(e) => setForm({ ...form, headerCtaPath: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>
      </section>

      {/* Appearance & Metallic Accent */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="space-y-1">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">
            Light / Dark Mode &amp; Metallic Accent
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            First-time visitors automatically load in Dark mode if their device uses dark mode,
            or Light mode if their device uses light mode. They can toggle Light or Dark at any time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-2">
              Current Browser Theme Preview (Light / Dark)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['light', 'dark'] as ThemeMode[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMode(option)}
                  aria-pressed={resolvedTheme === option}
                  className={`py-2.5 px-3 text-xs font-medium border capitalize cursor-pointer ${
                    resolvedTheme === option
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            {hasVisitorOverride ? (
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Manual {resolvedTheme} selection is active in this browser.{' '}
                <button
                  type="button"
                  onClick={clearVisitorOverride}
                  className="text-[var(--accent)] underline underline-offset-4 cursor-pointer"
                >
                  Clear override to test automatic device matching
                </button>
              </p>
            ) : (
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Currently matching your device’s automatic {resolvedTheme} appearance.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-2">
              Restrained Metallic Accent Token
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'champagne', label: 'Champagne Gold' },
                  { id: 'silver', label: 'Brushed Silver' },
                  { id: 'bronze', label: 'Warm Bronze' },
                ] as { id: AccentPreset; label: string }[]
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setForm({ ...form, accentPreset: preset.id })}
                  aria-pressed={form.accentPreset === preset.id}
                  className={`py-2.5 px-3 text-xs font-medium border cursor-pointer ${
                    form.accentPreset === preset.id
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Site-wide Announcement Banner */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Site-Wide Announcement Banner
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Optional slim banner above the main header for seasonal hours or studio notices.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={form.announcementEnabled}
              onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            <span>Show Banner</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">Banner Text</label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Optional Link Label
            </label>
            <input
              type="text"
              value={form.announcementLinkLabel}
              onChange={(e) => setForm({ ...form, announcementLinkLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Optional Link Path
            </label>
            <input
              type="text"
              value={form.announcementLinkUrl}
              onChange={(e) => setForm({ ...form, announcementLinkUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>
      </section>

      {/* Footer & Default Metadata */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <h3 className="text-xl font-semibold text-[var(--text-primary)]">
          Footer Copy &amp; Default Metadata
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Footer Brand Description
            </label>
            <textarea
              rows={2}
              value={form.footerDescription}
              onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Copyright Notice Text
            </label>
            <input
              type="text"
              value={form.copyrightText}
              onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1.5">
              Default Social Share Image Path / URL
            </label>
            <input
              type="text"
              value={form.defaultOgImage}
              onChange={(e) => setForm({ ...form, defaultOgImage: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>
      </section>

      {/* Privacy Policy Editor */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">
            Privacy Policy Content
          </h3>
          <button
            type="button"
            onClick={() =>
              setPrivacySections((prev) => [
                ...prev,
                {
                  id: `priv-${Date.now()}`,
                  heading: `${prev.length + 1}. New Privacy Section`,
                  body: '',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Section</span>
          </button>
        </div>

        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1.5">Effective Notice</label>
          <input
            type="text"
            value={privacyNotice}
            onChange={(e) => setPrivacyNotice(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="space-y-4">
          {privacySections.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3"
            >
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={sec.heading}
                  onChange={(e) =>
                    setPrivacySections((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, heading: e.target.value } : item))
                    )
                  }
                  className="flex-1 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPrivacySections((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label={`Remove ${sec.heading}`}
                  className="p-2 border border-[var(--border-hairline)] text-[var(--danger-text)] hover:bg-[var(--danger-bg)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <textarea
                rows={3}
                value={sec.body}
                onChange={(e) =>
                  setPrivacySections((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, body: e.target.value } : item))
                  )
                }
                className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs sm:text-sm text-[var(--text-secondary)]"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
