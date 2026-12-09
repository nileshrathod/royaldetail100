import { useState, type ChangeEvent } from 'react';
import { Check, Copy, ExternalLink, Plus, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import type { PublishStatus, ServiceRecord } from '../types/cms';

export function AdminPagesServicesSection() {
  const { cms, updateCms, uploadDemoImage } = useCms();
  const [subTab, setSubTab] = useState<'home' | 'services' | 'about'>('home');
  const [homeDraft, setHomeDraft] = useState(cms.homePage);
  const [aboutDraft, setAboutDraft] = useState(cms.aboutPage);
  const [servicesDraft, setServicesDraft] = useState<ServiceRecord[]>(cms.services);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(cms.services[0]?.id ?? '');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const selectedService =
    servicesDraft.find((s) => s.id === selectedServiceId) ?? servicesDraft[0];

  const notifySaved = (label: string) => {
    setSavedMsg(`${label} saved locally for this browser session.`);
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const handleSaveHome = () => {
    const res = updateCms((prev) => ({ ...prev, homePage: homeDraft }));
    if (res.ok) notifySaved('Home page content');
  };

  const handleSaveAbout = () => {
    const res = updateCms((prev) => ({ ...prev, aboutPage: aboutDraft }));
    if (res.ok) notifySaved('About page content');
  };

  const handleSaveServices = () => {
    const res = updateCms((prev) => ({ ...prev, services: servicesDraft }));
    if (res.ok) notifySaved('Service pages');
  };

  const updateSelectedService = (patch: Partial<ServiceRecord>) => {
    if (!selectedService) return;
    setServicesDraft((prev) =>
      prev.map((svc) => (svc.id === selectedService.id ? { ...svc, ...patch } : svc))
    );
  };

  const handleDuplicateService = () => {
    if (!selectedService) return;
    const copyId = `${selectedService.id}-copy-${Date.now()}`;
    const copySlug = `${selectedService.slug}-copy-${Date.now().toString().slice(-4)}`;
    const nextNum = String(servicesDraft.length + 1).padStart(2, '0');
    const duplicate: ServiceRecord = {
      ...JSON.parse(JSON.stringify(selectedService)),
      id: copyId,
      slug: copySlug,
      path: `/services/${copySlug}`,
      number: nextNum,
      name: `${selectedService.name} (Draft Copy)`,
      shortName: `${selectedService.shortName} (Copy)`,
      status: 'draft',
      order: servicesDraft.length + 1,
    };
    const nextList = [...servicesDraft, duplicate];
    setServicesDraft(nextList);
    setSelectedServiceId(copyId);
    updateCms((prev) => ({ ...prev, services: nextList }));
    notifySaved('Duplicated service draft');
  };

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadErr(null);
    const res = await uploadDemoImage(file);
    if (res.ok && res.dataUrl) {
      onSuccess(res.dataUrl);
    } else {
      setUploadErr(res.error || 'Could not process uploaded image.');
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          Page &amp; Service Content Editor
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Edit headlines, hero imagery, overlay contrast, service descriptions, process stages,
          maintenance guides, FAQs, and publish/draft status.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-4">
        {(
          [
            { id: 'home', label: 'Home Page' },
            { id: 'services', label: `Services (${servicesDraft.length})` },
            { id: 'about', label: 'About Page' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
              subTab === tab.id
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {savedMsg ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          {savedMsg}
        </div>
      ) : null}

      {uploadErr ? (
        <div
          role="alert"
          className="p-3.5 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger-text)]"
        >
          {uploadErr}
        </div>
      ) : null}

      {/* HOME EDITOR */}
      {subTab === 'home' ? (
        <div className="space-y-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                Hero Banner &amp; Overlay
              </h3>
              <div className="flex items-center gap-3">
                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--accent)] hover:underline"
                >
                  <span>Preview Home</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleSaveHome}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Publish Home Changes</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Location Kicker
                </label>
                <input
                  type="text"
                  value={homeDraft.heroKicker}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroKicker: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Hero Overlay Scrim Opacity ({homeDraft.heroOverlayOpacity}%)
                </label>
                <input
                  type="range"
                  min={45}
                  max={95}
                  value={homeDraft.heroOverlayOpacity}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, heroOverlayOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--accent)] mt-2"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Main Hero Headline (H1)
                </label>
                <input
                  type="text"
                  value={homeDraft.heroTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroTitle: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Hero Value Proposition
                </label>
                <textarea
                  rows={3}
                  value={homeDraft.heroSubtitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroSubtitle: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Hero Photograph URL / Upload
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={homeDraft.heroImage}
                    onChange={(e) => setHomeDraft({ ...homeDraft, heroImage: e.target.value })}
                    className="flex-1 px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs cursor-pointer hover:border-[var(--accent)] whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        handleImageUpload(e, (url) => setHomeDraft({ ...homeDraft, heroImage: url }))
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Primary CTA Label
                </label>
                <input
                  type="text"
                  value={homeDraft.heroPrimaryCtaLabel}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, heroPrimaryCtaLabel: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1.5">
                  Secondary CTA Label
                </label>
                <input
                  type="text"
                  value={homeDraft.heroSecondaryCtaLabel}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, heroSecondaryCtaLabel: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>
          </div>

          {/* Home FAQs */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">Home Page FAQs</h3>
              <button
                type="button"
                onClick={() =>
                  setHomeDraft({
                    ...homeDraft,
                    faqs: [...homeDraft.faqs, { question: 'New question?', answer: '' }],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {homeDraft.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setHomeDraft({
                          ...homeDraft,
                          faqs: homeDraft.faqs.map((f, i) =>
                            i === idx ? { ...f, question: e.target.value } : f
                          ),
                        })
                      }
                      className="flex-1 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setHomeDraft({
                          ...homeDraft,
                          faqs: homeDraft.faqs.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Remove FAQ"
                      className="p-2 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setHomeDraft({
                        ...homeDraft,
                        faqs: homeDraft.faqs.map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f
                        ),
                      })
                    }
                    className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs sm:text-sm text-[var(--text-secondary)]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* SERVICES EDITOR */}
      {subTab === 'services' && selectedService ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-2">
            <p className="text-xs text-[var(--text-muted)] px-2 pb-2">Select Service Entry</p>
            {servicesDraft.map((svc) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => setSelectedServiceId(svc.id)}
                className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                  svc.id === selectedService.id
                    ? 'bg-[var(--bg-elevated)] border-[var(--accent)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
                }`}
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {svc.number}. {svc.shortName}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 capitalize">
                  Status: {svc.status} · {svc.path}
                </p>
              </button>
            ))}

            <button
              type="button"
              onClick={handleDuplicateService}
              className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Duplicate Selected as Draft</span>
            </button>
          </div>

          <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                  {selectedService.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">Route: {selectedService.path}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  to={selectedService.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleSaveServices}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save Service</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Service Title</label>
                <input
                  type="text"
                  value={selectedService.name}
                  onChange={(e) => updateSelectedService({ name: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Publication Status
                </label>
                <select
                  value={selectedService.status}
                  onChange={(e) =>
                    updateSelectedService({ status: e.target.value as PublishStatus })
                  }
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                >
                  <option value="published">Published (Live &amp; Indexable)</option>
                  <option value="draft">Draft (Hidden from public lists &amp; sitemap)</option>
                  <option value="archived">Archived (Returns 404)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1">Hero Summary</label>
                <textarea
                  rows={2}
                  value={selectedService.heroSummary}
                  onChange={(e) => updateSelectedService({ heroSummary: e.target.value })}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Featured Photograph
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={selectedService.image}
                    onChange={(e) => updateSelectedService({ image: e.target.value })}
                    className="flex-1 px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        handleImageUpload(e, (url) => updateSelectedService({ image: url }))
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Overview Paragraphs (one paragraph per line)
                </label>
                <textarea
                  rows={5}
                  value={selectedService.whatItIs.join('\n\n')}
                  onChange={(e) =>
                    updateSelectedService({
                      whatItIs: e.target.value
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  Maintenance Considerations (one point per line)
                </label>
                <textarea
                  rows={4}
                  value={selectedService.maintenanceConsiderations.join('\n')}
                  onChange={(e) =>
                    updateSelectedService({
                      maintenanceConsiderations: e.target.value
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]"
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ABOUT EDITOR */}
      {subTab === 'about' ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">About Us Page</h3>
            <button
              type="button"
              onClick={handleSaveAbout}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save About Page</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Heading</label>
              <input
                type="text"
                value={aboutDraft.heading}
                onChange={(e) => setAboutDraft({ ...aboutDraft, heading: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Introduction Paragraphs (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={5}
                value={aboutDraft.introParagraphs.join('\n\n')}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    introParagraphs: e.target.value
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Verification Notice Copy
              </label>
              <textarea
                rows={3}
                value={aboutDraft.verificationNoticeBody}
                onChange={(e) =>
                  setAboutDraft({ ...aboutDraft, verificationNoticeBody: e.target.value })
                }
                className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
