import { useMemo, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { GalleryCategoryItem, GalleryImageItem, PublishStatus } from '../types/cms';
import { sanitizeSafeImageSrc } from '../utils/formatters';

export function AdminGallerySection() {
  const { cms, updateCms, uploadDemoImage } = useCms();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...cms.galleryCategories].sort((a, b) => a.order - b.order),
    [cms.galleryCategories]
  );

  const sortedImages = useMemo(
    () => [...cms.galleryImages].sort((a, b) => a.order - b.order),
    [cms.galleryImages]
  );

  const filteredImages = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sortedImages.filter((img) => {
      if (filterCat !== 'all' && img.categorySlug !== filterCat) return false;
      if (!query) return true;
      return (
        img.title.toLowerCase().includes(query) ||
        img.caption.toLowerCase().includes(query) ||
        img.projectGroup.toLowerCase().includes(query)
      );
    });
  }, [sortedImages, filterCat, search]);

  const handleBulkUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setUploadError(null);
    const defaultCategorySlug =
      filterCat !== 'all' ? filterCat : sortedCategories[0]?.slug ?? 'detailing';
    const created: GalleryImageItem[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadStatus(`Processing image ${i + 1} of ${files.length}: ${file.name}`);
      const res = await uploadDemoImage(file);
      if (res.ok && res.dataUrl) {
        const cleanBase = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        created.push({
          id: `gal-upload-${Date.now()}-${i}`,
          categorySlug: defaultCategorySlug,
          projectGroup: 'Uploaded Client Vehicle Set',
          title: cleanBase || 'Uploaded Studio Photograph',
          caption: 'Uploaded via Admin CMS — add detailed caption before publishing.',
          altText: `${cleanBase} — Royal Detail 100 Cape Town`,
          projectDescription: '',
          imageUrl: res.dataUrl,
          aspect: '4:3',
          isDemoAsset: false,
          status: 'published',
          order: sortedImages.length + created.length + 1,
        });
      } else {
        errors.push(`${file.name}: ${res.error}`);
      }
    }

    if (created.length > 0) {
      const saveRes = updateCms((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...created],
      }));
      if (!saveRes.ok) {
        setUploadError(saveRes.error || 'Could not persist uploaded images in local browser storage.');
      } else {
        setUploadStatus(`Added ${created.length} photograph${created.length === 1 ? '' : 's'} to gallery.`);
      }
    } else {
      setUploadStatus(null);
    }

    if (errors.length > 0) {
      setUploadError(errors.join(' | '));
    }

    event.target.value = '';
  };

  const handleReplaceImage = async (id: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const res = await uploadDemoImage(file);
    if (res.ok && res.dataUrl) {
      updateCms((prev) => ({
        ...prev,
        galleryImages: prev.galleryImages.map((img) =>
          img.id === id ? { ...img, imageUrl: res.dataUrl! } : img
        ),
      }));
    } else {
      setUploadError(res.error || 'Replacement failed.');
    }
    event.target.value = '';
  };

  const handleReorder = (id: string, dir: -1 | 1) => {
    const idx = sortedImages.findIndex((i) => i.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sortedImages.length) return;
    const next = [...sortedImages];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    updateCms((prev) => ({
      ...prev,
      galleryImages: next.map((img, i) => ({ ...img, order: i + 1 })),
    }));
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug || cms.galleryCategories.some((c) => c.slug === slug)) return;
    const nextCat: GalleryCategoryItem = {
      id: `cat-${Date.now()}`,
      slug,
      name: trimmed,
      visible: true,
      order: cms.galleryCategories.length + 1,
    };
    updateCms((prev) => ({
      ...prev,
      galleryCategories: [...prev.galleryCategories, nextCat],
    }));
    setNewCategoryName('');
  };

  const updateImageField = (id: string, patch: Partial<GalleryImageItem>) => {
    updateCms((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.map((img) => (img.id === id ? { ...img, ...patch } : img)),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Gallery &amp; Category Manager
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Bulk-upload photographs (JPEG/PNG/WebP, max 2.5 MB each in demo), organize multi-photo
            projects, reorder, toggle Demo vs. Authentic Client status, or unpublish.
          </p>
        </div>

        <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Bulk Upload Photos</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleBulkUpload}
            className="hidden"
          />
        </label>
      </div>

      {uploadStatus ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          {uploadStatus}
        </div>
      ) : null}

      {uploadError ? (
        <div
          role="alert"
          className="p-3.5 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger-text)]"
        >
          {uploadError}
        </div>
      ) : null}

      {/* Categories Management Bar */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Gallery Categories
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Empty or hidden categories are automatically excluded from the public Gallery page.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name"
              className="px-3 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {sortedCategories.map((cat) => {
            const count = cms.galleryImages.filter((i) => i.categorySlug === cat.slug).length;
            return (
              <div
                key={cat.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs"
              >
                <span className={cat.visible ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] line-through'}>
                  {cat.name} ({count})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateCms((prev) => ({
                      ...prev,
                      galleryCategories: prev.galleryCategories.map((c) =>
                        c.id === cat.id ? { ...c, visible: !c.visible } : c
                      ),
                    }))
                  }
                  aria-label={`Toggle ${cat.name} visibility`}
                  className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                >
                  {cat.visible ? (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, caption, or project group..."
            className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          aria-label="Filter gallery items by category"
          className="px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
        >
          <option value="all">All Categories ({sortedImages.length})</option>
          {sortedCategories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredImages.map((img, idx) => {
          const isEditing = editingId === img.id;
          return (
            <article
              key={img.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden flex flex-col"
            >
              <div className="grid grid-cols-12 gap-4 p-4">
                <div className="col-span-4 aspect-[4/3] bg-[#0B0B0D] overflow-hidden border border-[var(--border-hairline)]">
                  <img
                    src={sanitizeSafeImageSrc(img.imageUrl)}
                    alt={img.altText}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-8 flex flex-col justify-between gap-2 min-w-0">
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {img.categorySlug} · {img.status} ·{' '}
                      {img.isDemoAsset ? 'Demo asset' : 'Authentic'}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                      {img.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {img.caption}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : img.id)}
                      className="px-2.5 py-1 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {isEditing ? 'Done' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(img.id, -1)}
                      disabled={idx === 0}
                      aria-label="Move photo earlier"
                      className="p-1.5 border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(img.id, 1)}
                      disabled={idx === filteredImages.length - 1}
                      aria-label="Move photo later"
                      className="p-1.5 border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateImageField(img.id, {
                          status: img.status === 'published' ? 'draft' : 'published',
                        })
                      }
                      aria-label="Toggle publish status"
                      className="p-1.5 border border-[var(--border-hairline)] cursor-pointer"
                    >
                      {img.status === 'published' ? (
                        <Eye className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(img.id)}
                      aria-label={`Delete ${img.title}`}
                      className="p-1.5 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {deleteConfirmId === img.id ? (
                <div className="px-4 py-3 bg-[var(--danger-bg)] border-t border-[var(--danger-border)] flex items-center justify-between gap-3 text-xs text-[var(--danger-text)]">
                  <span>Delete this photograph permanently?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateCms((prev) => ({
                          ...prev,
                          galleryImages: prev.galleryImages.filter((item) => item.id !== img.id),
                        }));
                        setDeleteConfirmId(null);
                      }}
                      className="px-3 py-1 bg-red-700 text-white font-medium cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-3 py-1 border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              {isEditing ? (
                <div className="p-4 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[var(--text-muted)] mb-1">Title</label>
                      <input
                        type="text"
                        value={img.title}
                        onChange={(e) => updateImageField(img.id, { title: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[var(--text-muted)] mb-1">Category</label>
                      <select
                        value={img.categorySlug}
                        onChange={(e) => updateImageField(img.id, { categorySlug: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                      >
                        {sortedCategories.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[var(--text-muted)] mb-1">
                        Project Group (for multi-photo sets)
                      </label>
                      <input
                        type="text"
                        value={img.projectGroup}
                        onChange={(e) => updateImageField(img.id, { projectGroup: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[var(--text-muted)] mb-1">Status</label>
                      <select
                        value={img.status}
                        onChange={(e) =>
                          updateImageField(img.id, { status: e.target.value as PublishStatus })
                        }
                        className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft (Unpublished)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[var(--text-muted)] mb-1">Caption</label>
                    <input
                      type="text"
                      value={img.caption}
                      onChange={(e) => updateImageField(img.id, { caption: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[var(--text-muted)] mb-1">
                      Descriptive Alt Text (Accessibility &amp; SEO)
                    </label>
                    <input
                      type="text"
                      value={img.altText}
                      onChange={(e) => updateImageField(img.id, { altText: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-[var(--text-primary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={img.isDemoAsset}
                        onChange={(e) =>
                          updateImageField(img.id, { isDemoAsset: e.target.checked })
                        }
                        className="w-4 h-4 accent-[var(--accent)]"
                      />
                      <span>Label as Demonstration / Illustrative Asset</span>
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>Replace Image File</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleReplaceImage(img.id, e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--accent)] text-[var(--accent-ink)] font-medium cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Close Editor</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
