import { useState, type ChangeEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { ASSETS } from '../data/cmsSeed';
import type { ComparisonItem, PublishStatus } from '../types/cms';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';

export function AdminComparisonsSection() {
  const { cms, updateCms, uploadDemoImage } = useCms();
  const sorted = [...cms.comparisons].sort((a, b) => a.order - b.order);
  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id ?? '');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selected = sorted.find((c) => c.id === selectedId) ?? sorted[0] ?? null;

  const updateItem = (id: string, patch: Partial<ComparisonItem>) => {
    updateCms((prev) => ({
      ...prev,
      comparisons: prev.comparisons.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const handleAddComparison = () => {
    const firstSvc = cms.services[0];
    const created: ComparisonItem = {
      id: `cmp-${Date.now()}`,
      serviceCategorySlug: firstSvc?.slug ?? 'detailing-paint-correction',
      serviceCategoryLabel: firstSvc?.shortName ?? 'Detailing & Paint Correction',
      title: 'New Before & After Comparison (Draft)',
      description: 'Describe the vehicle panel, work completed, and lighting conditions.',
      vehicleDetails: '',
      projectDate: '',
      beforeImageUrl: ASSETS.swirlsBefore,
      beforeAltText: 'Before image description',
      afterImageUrl: ASSETS.swirlsAfter,
      afterAltText: 'After image description',
      initialPosition: 50,
      isDemoAsset: true,
      status: 'draft',
      order: sorted.length + 1,
    };
    updateCms((prev) => ({ ...prev, comparisons: [...prev.comparisons, created] }));
    setSelectedId(created.id);
  };

  const handleReorder = (id: string, dir: -1 | 1) => {
    const idx = sorted.findIndex((i) => i.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updateCms((prev) => ({
      ...prev,
      comparisons: copy.map((c, i) => ({ ...c, order: i + 1 })),
    }));
  };

  const handleUploadSide = async (
    id: string,
    field: 'beforeImageUrl' | 'afterImageUrl',
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const res = await uploadDemoImage(file);
    if (res.ok && res.dataUrl) {
      updateItem(id, { [field]: res.dataUrl });
    } else {
      setUploadError(res.error || 'Image upload failed.');
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Before &amp; After Comparisons Manager
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage before/after pairs, alt text, service placement, and test the live interactive
            slider directly before publishing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddComparison}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Comparison</span>
        </button>
      </div>

      {uploadError ? (
        <div
          role="alert"
          className="p-3.5 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger-text)]"
        >
          {uploadError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Selector list */}
        <div className="xl:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-2.5">
          <p className="text-xs text-[var(--text-muted)] px-1">
            Comparison Entries ({sorted.length})
          </p>
          {sorted.map((item, idx) => (
            <div
              key={item.id}
              className={`p-3 border transition-colors ${
                selected?.id === item.id
                  ? 'bg-[var(--bg-elevated)] border-[var(--accent)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="w-full text-left cursor-pointer"
              >
                <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">
                  {item.title}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 capitalize">
                  {item.serviceCategoryLabel} · {item.status}
                </p>
              </button>
              <div className="mt-2.5 flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => handleReorder(item.id, -1)}
                  disabled={idx === 0}
                  aria-label="Move comparison up"
                  className="p-1.5 border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleReorder(item.id, 1)}
                  disabled={idx === sorted.length - 1}
                  aria-label="Move comparison down"
                  className="p-1.5 border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="p-1.5 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>

              {deleteConfirmId === item.id ? (
                <div className="mt-2 p-2.5 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger-text)] flex items-center justify-between gap-2">
                  <span>Confirm delete?</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        updateCms((prev) => ({
                          ...prev,
                          comparisons: prev.comparisons.filter((c) => c.id !== item.id),
                        }));
                        setDeleteConfirmId(null);
                      }}
                      className="px-2 py-1 bg-red-700 text-white cursor-pointer"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2 py-1 border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Editor + Interactive Live Slider Preview */}
        {selected ? (
          <div className="xl:col-span-8 space-y-6">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Title</label>
                  <input
                    type="text"
                    value={selected.title}
                    onChange={(e) => updateItem(selected.id, { title: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Linked Service Category
                  </label>
                  <select
                    value={selected.serviceCategorySlug}
                    onChange={(e) => {
                      const match = cms.services.find((s) => s.slug === e.target.value);
                      updateItem(selected.id, {
                        serviceCategorySlug: e.target.value,
                        serviceCategoryLabel: match?.shortName ?? e.target.value,
                      });
                    }}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  >
                    {cms.services.map((svc) => (
                      <option key={svc.id} value={svc.slug}>
                        {svc.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Publication Status
                  </label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      updateItem(selected.id, { status: e.target.value as PublishStatus })
                    }
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Hidden from public)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Optional Vehicle Details
                  </label>
                  <input
                    type="text"
                    value={selected.vehicleDetails}
                    onChange={(e) => updateItem(selected.id, { vehicleDetails: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Initial Divider Position ({selected.initialPosition}%)
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={selected.initialPosition}
                    onChange={(e) =>
                      updateItem(selected.id, { initialPosition: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--accent)] mt-2"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={selected.description}
                    onChange={(e) => updateItem(selected.id, { description: e.target.value })}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-secondary)]"
                  />
                </div>

                {/* Before Image & Alt */}
                <div className="space-y-2 p-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      Before Photograph
                    </span>
                    <label className="inline-flex items-center gap-1 text-xs text-[var(--accent)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleUploadSide(selected.id, 'beforeImageUrl', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={selected.beforeImageUrl}
                    onChange={(e) => updateItem(selected.id, { beforeImageUrl: e.target.value })}
                    placeholder="Image URL"
                    className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
                  />
                  <input
                    type="text"
                    value={selected.beforeAltText}
                    onChange={(e) => updateItem(selected.id, { beforeAltText: e.target.value })}
                    placeholder="Before alt text"
                    className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                </div>

                {/* After Image & Alt */}
                <div className="space-y-2 p-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      After Photograph
                    </span>
                    <label className="inline-flex items-center gap-1 text-xs text-[var(--accent)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleUploadSide(selected.id, 'afterImageUrl', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={selected.afterImageUrl}
                    onChange={(e) => updateItem(selected.id, { afterImageUrl: e.target.value })}
                    placeholder="Image URL"
                    className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
                  />
                  <input
                    type="text"
                    value={selected.afterAltText}
                    onChange={(e) => updateItem(selected.id, { afterAltText: e.target.value })}
                    placeholder="After alt text"
                    className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={selected.isDemoAsset}
                  onChange={(e) => updateItem(selected.id, { isDemoAsset: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>Label publicly as Illustrative Demonstration (uncheck only for real verified vehicle results)</span>
              </label>
            </div>

            {/* Live Interactive Preview */}
            <div className="space-y-3">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                Live Interactive Slider Preview
              </p>
              <BeforeAfterSlider item={selected} compact />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
