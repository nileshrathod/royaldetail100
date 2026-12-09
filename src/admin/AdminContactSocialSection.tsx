import { useState } from 'react';
import { AlertTriangle, Check, Plus, Trash2 } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { SocialLinkItem, SocialPlatform } from '../types/cms';
import {
  buildWhatsAppLink,
  normalizePhoneToTelHref,
  validateSafeExternalUrl,
} from '../utils/formatters';

export function AdminContactSocialSection() {
  const { cms, updateCms } = useCms();
  const [contactDraft, setContactDraft] = useState(cms.contact);
  const [socialDraft, setSocialDraft] = useState<SocialLinkItem[]>(cms.socialLinks);
  const [savedBanner, setSavedBanner] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const generatedTel = normalizePhoneToTelHref(contactDraft.phoneDisplay);
  const generatedWa = buildWhatsAppLink(
    contactDraft.whatsappNumber,
    contactDraft.defaultWhatsappMessage
  );

  const handleSave = () => {
    // Validate external URLs before saving
    for (const item of socialDraft) {
      const check = validateSafeExternalUrl(item.url);
      if (!check.valid) {
        setValidationError(`Social link "${item.displayName}": ${check.reason}`);
        return;
      }
    }
    if (contactDraft.googleMapsDirectionsUrl.trim()) {
      const mapCheck = validateSafeExternalUrl(contactDraft.googleMapsDirectionsUrl);
      if (!mapCheck.valid) {
        setValidationError(`Google Maps URL: ${mapCheck.reason}`);
        return;
      }
    }

    setValidationError(null);
    const res = updateCms((prev) => ({
      ...prev,
      contact: contactDraft,
      socialLinks: socialDraft.map((item, idx) => ({ ...item, order: idx + 1 })),
    }));
    if (res.ok) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    }
  };

  const unconfirmedCount = [
    contactDraft.phoneConfirmed,
    contactDraft.whatsappConfirmed,
    contactDraft.emailConfirmed,
    contactDraft.addressConfirmed,
    contactDraft.hoursConfirmed,
  ].filter((v) => !v).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Contact, Messaging &amp; Social Media
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Single source of truth for telephone, WhatsApp, email, Brackenfell Industrial address,
            trading hours, and social profiles across the entire website.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Save Contact &amp; Socials</span>
        </button>
      </div>

      {unconfirmedCount > 0 ? (
        <div className="p-4 bg-[var(--warn-bg)] border border-[var(--warn-border)] text-xs text-[var(--warn-text)] flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>{unconfirmedCount} business detail(s)</strong> are still marked unconfirmed.
            Unconfirmed placeholders are never published as verified contact links or Schema.org
            structured data.
          </span>
        </div>
      ) : null}

      {validationError ? (
        <div
          role="alert"
          className="p-3.5 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger-text)]"
        >
          {validationError}
        </div>
      ) : null}

      {savedBanner ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          Contact details and social links updated across Header, Footer, Service Pages, and Contact
          Page.
        </div>
      ) : null}

      {/* Phone, WhatsApp, Email */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-6">
        <h3 className="text-xl font-semibold text-[var(--text-primary)]">
          Direct Telephone, WhatsApp &amp; Email
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Phone */}
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-[var(--text-primary)]">
                Telephone Number
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={contactDraft.phoneConfirmed}
                  onChange={(e) =>
                    setContactDraft({ ...contactDraft, phoneConfirmed: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Confirmed by Owner</span>
              </label>
            </div>
            <input
              type="text"
              value={contactDraft.phoneDisplay}
              onChange={(e) => setContactDraft({ ...contactDraft, phoneDisplay: e.target.value })}
              placeholder="+27 21 000 0000"
              className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
            <p className="text-xs text-[var(--text-muted)] break-all">
              Generated link: <code>{generatedTel || 'Not valid yet'}</code>
            </p>
          </div>

          {/* WhatsApp */}
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-[var(--text-primary)]">
                WhatsApp Number (with country code)
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={contactDraft.whatsappConfirmed}
                  onChange={(e) =>
                    setContactDraft({ ...contactDraft, whatsappConfirmed: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Confirmed by Owner</span>
              </label>
            </div>
            <input
              type="text"
              value={contactDraft.whatsappNumber}
              onChange={(e) =>
                setContactDraft({
                  ...contactDraft,
                  whatsappNumber: e.target.value,
                  whatsappDisplay: e.target.value || '[Owner to confirm WhatsApp number]',
                })
              }
              placeholder="e.g. +27 82 123 4567 or 0821234567"
              className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
            <p className="text-xs text-[var(--text-muted)] break-all">
              Normalized link:{' '}
              <code>{generatedWa ? generatedWa.slice(0, 56) + '...' : 'Enter number to preview'}</code>
            </p>
          </div>

          {/* Email */}
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-[var(--text-primary)]">
                Business Email Address
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={contactDraft.emailConfirmed}
                  onChange={(e) =>
                    setContactDraft({ ...contactDraft, emailConfirmed: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Confirmed by Owner</span>
              </label>
            </div>
            <input
              type="email"
              value={contactDraft.email}
              onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>

          {/* Default WhatsApp Enquiry Message */}
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2">
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Default WhatsApp Prefill Message
            </label>
            <textarea
              rows={2}
              value={contactDraft.defaultWhatsappMessage}
              onChange={(e) =>
                setContactDraft({ ...contactDraft, defaultWhatsappMessage: e.target.value })
              }
              className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
      </section>

      {/* Physical Address, Map & Trading Hours */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">
            Physical Location, Map &amp; Trading Hours
          </h3>
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={contactDraft.addressConfirmed}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, addressConfirmed: e.target.checked })
                }
                className="w-4 h-4 accent-[var(--accent)]"
              />
              <span>Address &amp; Map Confirmed</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={contactDraft.hoursConfirmed}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, hoursConfirmed: e.target.checked })
                }
                className="w-4 h-4 accent-[var(--accent)]"
              />
              <span>Trading Hours Confirmed</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs text-[var(--text-muted)] mb-1">Street Address</label>
            <input
              type="text"
              value={contactDraft.streetAddress}
              onChange={(e) => setContactDraft({ ...contactDraft, streetAddress: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Suburb</label>
            <input
              type="text"
              value={contactDraft.suburb}
              onChange={(e) => setContactDraft({ ...contactDraft, suburb: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">City &amp; Postal Code</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={contactDraft.city}
                onChange={(e) => setContactDraft({ ...contactDraft, city: e.target.value })}
                className="px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={contactDraft.postalCode}
                onChange={(e) => setContactDraft({ ...contactDraft, postalCode: e.target.value })}
                className="px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              Google Maps Directions URL (activates publicly once Address Confirmed is checked)
            </label>
            <input
              type="url"
              value={contactDraft.googleMapsDirectionsUrl}
              onChange={(e) =>
                setContactDraft({ ...contactDraft, googleMapsDirectionsUrl: e.target.value })
              }
              placeholder="https://maps.google.com/?q=..."
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* Hours Schedule */}
        <div className="space-y-2.5 pt-2">
          <p className="text-xs font-medium text-[var(--text-muted)]">Weekly Trading Schedule</p>
          {contactDraft.schedule.map((row, idx) => (
            <div key={row.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={row.dayLabel}
                onChange={(e) =>
                  setContactDraft({
                    ...contactDraft,
                    schedule: contactDraft.schedule.map((s, i) =>
                      i === idx ? { ...s, dayLabel: e.target.value } : s
                    ),
                  })
                }
                className="sm:col-span-5 px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={row.displayHours}
                onChange={(e) =>
                  setContactDraft({
                    ...contactDraft,
                    schedule: contactDraft.schedule.map((s, i) =>
                      i === idx ? { ...s, displayHours: e.target.value } : s
                    ),
                  })
                }
                className="sm:col-span-7 px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Social Media Management */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Social Media Profiles
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Links without a configured https:// URL stay hidden automatically. Never enter
              unverified URLs.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSocialDraft((prev) => [
                ...prev,
                {
                  id: `social-${Date.now()}`,
                  platform: 'other',
                  displayName: 'New Platform',
                  url: '',
                  visible: false,
                  showInHeader: false,
                  showInFooter: true,
                  showInContact: true,
                  order: prev.length + 1,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Social Profile</span>
          </button>
        </div>

        <div className="space-y-3">
          {socialDraft.map((item) => {
            const urlStatus = validateSafeExternalUrl(item.url);
            return (
              <div
                key={item.id}
                className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <select
                    value={item.platform}
                    onChange={(e) =>
                      setSocialDraft((prev) =>
                        prev.map((s) =>
                          s.id === item.id
                            ? { ...s, platform: e.target.value as SocialPlatform }
                            : s
                        )
                      )
                    }
                    className="md:col-span-2 px-2.5 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                    <option value="other">Other</option>
                  </select>

                  <input
                    type="text"
                    value={item.displayName}
                    onChange={(e) =>
                      setSocialDraft((prev) =>
                        prev.map((s) =>
                          s.id === item.id ? { ...s, displayName: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Display Name"
                    className="md:col-span-3 px-2.5 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />

                  <input
                    type="url"
                    value={item.url}
                    onChange={(e) =>
                      setSocialDraft((prev) =>
                        prev.map((s) => (s.id === item.id ? { ...s, url: e.target.value } : s))
                      )
                    }
                    placeholder="https://instagram.com/royaldetail100"
                    className="md:col-span-6 px-2.5 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />

                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setSocialDraft((prev) => prev.filter((s) => s.id !== item.id))
                      }
                      aria-label={`Remove ${item.displayName}`}
                      className="p-2 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {!urlStatus.valid ? (
                  <p className="text-xs text-[var(--danger-text)]">{urlStatus.reason}</p>
                ) : null}

                <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-primary)] font-medium">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(e) =>
                        setSocialDraft((prev) =>
                          prev.map((s) =>
                            s.id === item.id ? { ...s, visible: e.target.checked } : s
                          )
                        )
                      }
                      className="w-3.5 h-3.5 accent-[var(--accent)]"
                    />
                    <span>Enabled</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.showInHeader}
                      onChange={(e) =>
                        setSocialDraft((prev) =>
                          prev.map((s) =>
                            s.id === item.id ? { ...s, showInHeader: e.target.checked } : s
                          )
                        )
                      }
                      className="w-3.5 h-3.5 accent-[var(--accent)]"
                    />
                    <span>Mobile Header</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.showInFooter}
                      onChange={(e) =>
                        setSocialDraft((prev) =>
                          prev.map((s) =>
                            s.id === item.id ? { ...s, showInFooter: e.target.checked } : s
                          )
                        )
                      }
                      className="w-3.5 h-3.5 accent-[var(--accent)]"
                    />
                    <span>Footer</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.showInContact}
                      onChange={(e) =>
                        setSocialDraft((prev) =>
                          prev.map((s) =>
                            s.id === item.id ? { ...s, showInContact: e.target.checked } : s
                          )
                        )
                      }
                      className="w-3.5 h-3.5 accent-[var(--accent)]"
                    />
                    <span>Contact Page</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
