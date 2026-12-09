import { useMemo, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Eye,
  FileEdit,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { BlogArticleImage, BlogPostItem, PublishStatus } from '../types/cms';
import { PRODUCTION_CANONICAL_ORIGIN } from '../config/env';
import {
  buildCanonicalUrlForPath,
  sanitizeSafeImageSrc,
  sanitizeSlug,
} from '../utils/formatters';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

export function AdminBlogSection() {
  const { cms, updateCms, uploadDemoImage } = useCms();
  const posts = cms.blogPosts ?? [];
  const [selectedId, setSelectedId] = useState<string>(posts[0]?.id ?? '');
  const [editorTab, setEditorTab] = useState<'write' | 'preview' | 'seo'>('write');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedId) ?? posts[0] ?? null,
    [posts, selectedId]
  );

  const [draft, setDraft] = useState<BlogPostItem | null>(selectedPost);
  const [tagsText, setTagsText] = useState<string>(selectedPost?.tags.join(', ') ?? '');

  const selectPost = (post: BlogPostItem) => {
    setSelectedId(post.id);
    setDraft(post);
    setTagsText(post.tags.join(', '));
    setConfirmDeleteId(null);
    setUploadError(null);
  };

  const showSaved = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 3200);
  };

  const handleCreatePost = () => {
    const id = `blog-post-demo-${Date.now()}`;
    const slug = `new-detailing-guide-${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();
    const fresh: BlogPostItem = {
      id,
      slug,
      title: 'Untitled Detailing Guide',
      excerpt: 'Write a clear 1–2 sentence summary for search cards and the blog overview.',
      content:
        '## Introduction\n\nStart writing your article using clean Markdown headings (`##`, `###`), bullet lists (`-`), tables, and internal links (`/contact`).\n',
      author: cms.siteSettings.businessName,
      publishedAt: now,
      updatedAt: now,
      category: 'Car Care',
      tags: ['auto detailing', 'Cape Town'],
      featuredImage: '/src/assets/images/blog/auto-detailing-snow-foam-studio.webp',
      featuredImageAlt: 'Royal Detail 100 detailing guide featured photograph',
      featuredImageCaption: 'Illustrative studio placeholder — replace with original studio photo.',
      articleImages: [],
      imageSourceNote: 'Demonstration placeholder — replace before production launch.',
      imageOwnershipPendingVerification: false,
      status: 'draft',
      originalUrl: '',
      relatedSlugs: [],
      relatedServicePath: '/services',
      seoTitle: 'Untitled Detailing Guide | Royal Detail 100',
      seoDescription:
        'Draft guide for Royal Detail 100 in Brackenfell, Cape Town covering automotive detailing and vehicle protection.',
      ogTitle: 'Untitled Detailing Guide | Royal Detail 100',
      ogDescription:
        'Draft guide for Royal Detail 100 in Brackenfell, Cape Town covering automotive detailing and vehicle protection.',
      ogImage: '/src/assets/images/blog/auto-detailing-snow-foam-studio.webp',
      canonicalPath: `/blog/${slug}`,
      noIndex: true,
      readingTimeMinutes: 1,
    };

    const res = updateCms((prev) => ({
      ...prev,
      blogPosts: [fresh, ...(prev.blogPosts ?? [])],
    }));
    if (res.ok) {
      selectPost(fresh);
      setEditorTab('write');
      showSaved('Created new draft article in local browser storage.');
    }
  };

  const handleSave = () => {
    if (!draft) return;
    const cleanSlug = sanitizeSlug(draft.slug || draft.title) || `post-${Date.now()}`;
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const words = draft.content.trim().split(/\s+/).filter(Boolean).length;
    const readingTimeMinutes = Math.max(1, Math.round(words / 220));

    const updated: BlogPostItem = {
      ...draft,
      slug: cleanSlug,
      tags: parsedTags,
      readingTimeMinutes,
      updatedAt: new Date().toISOString(),
      canonicalPath: draft.canonicalPath?.trim() || `/blog/${cleanSlug}`,
    };

    const res = updateCms((prev) => ({
      ...prev,
      blogPosts: (prev.blogPosts ?? []).map((p) => (p.id === updated.id ? updated : p)),
    }));
    if (res.ok) {
      setDraft(updated);
      showSaved('Article changes saved to local browser review storage.');
    }
  };

  const handleDelete = (id: string) => {
    const remaining = posts.filter((p) => p.id !== id);
    const res = updateCms((prev) => ({
      ...prev,
      blogPosts: remaining,
    }));
    if (res.ok) {
      setConfirmDeleteId(null);
      if (remaining[0]) {
        selectPost(remaining[0]);
      } else {
        setSelectedId('');
        setDraft(null);
      }
      showSaved('Article removed from local browser review storage.');
    }
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !draft) return;
    setUploadError(null);
    const res = await uploadDemoImage(file);
    if (res.ok && res.dataUrl) {
      setDraft({
        ...draft,
        featuredImage: res.dataUrl,
        ogImage: res.dataUrl,
        imageOwnershipPendingVerification: false,
      });
    } else {
      setUploadError(res.error || 'Could not load image.');
    }
    event.target.value = '';
  };

  const handleInlineImageUpload = async (
    imageId: string,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !draft) return;
    setUploadError(null);
    const res = await uploadDemoImage(file);
    if (res.ok && res.dataUrl) {
      setDraft({
        ...draft,
        articleImages: (draft.articleImages ?? []).map((img) =>
          img.id === imageId
            ? { ...img, imageUrl: res.dataUrl!, isIllustrativeAsset: false }
            : img
        ),
      });
    } else {
      setUploadError(res.error || 'Could not load inline image.');
    }
    event.target.value = '';
  };

  const handleAddInlineImage = () => {
    if (!draft) return;
    const current = draft.articleImages ?? [];
    const nextOrder = current.length + 1;
    const added: BlogArticleImage = {
      id: `inline-img-${Date.now()}`,
      imageUrl: '/src/assets/images/blog/luxury-coupe-studio-gloss-finish.webp',
      altText: 'Detailed vehicle paintwork inside automotive detailing studio',
      caption: 'Illustrative studio photograph — update caption or upload workshop photo.',
      afterSectionIndex: Math.min(nextOrder * 2, 6),
      order: nextOrder,
      isIllustrativeAsset: true,
    };
    setDraft({ ...draft, articleImages: [...current, added] });
  };

  const handleUpdateInlineImage = (imageId: string, patch: Partial<BlogArticleImage>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      articleImages: (draft.articleImages ?? []).map((img) =>
        img.id === imageId ? { ...img, ...patch } : img
      ),
    });
  };

  const handleMoveInlineImage = (imageId: string, direction: -1 | 1) => {
    if (!draft) return;
    const list = [...(draft.articleImages ?? [])].sort((a, b) => a.order - b.order);
    const idx = list.findIndex((img) => img.id === imageId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;
    [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
    const reordered = list.map((img, i) => ({ ...img, order: i + 1 }));
    setDraft({ ...draft, articleImages: reordered });
  };

  const handleRemoveInlineImage = (imageId: string) => {
    if (!draft) return;
    const remaining = (draft.articleImages ?? [])
      .filter((img) => img.id !== imageId)
      .map((img, i) => ({ ...img, order: i + 1 }));
    setDraft({ ...draft, articleImages: remaining });
  };

  const toggleRelatedSlug = (slug: string) => {
    if (!draft) return;
    const exists = draft.relatedSlugs.includes(slug);
    setDraft({
      ...draft,
      relatedSlugs: exists
        ? draft.relatedSlugs.filter((s) => s !== slug)
        : [...draft.relatedSlugs, slug],
    });
  };

  // Validation & SEO warnings for active draft
  const validationWarnings = useMemo(() => {
    if (!draft) return [];
    const warnings: string[] = [];
    const duplicateSlug = posts.some(
      (p) => p.id !== draft.id && p.slug.toLowerCase() === sanitizeSlug(draft.slug)
    );
    if (duplicateSlug) warnings.push('Duplicate URL slug detected — each article must have a unique slug.');
    if (!draft.title.trim()) warnings.push('Article title is missing.');
    if (!draft.excerpt.trim()) warnings.push('Short excerpt is missing.');
    if (draft.content.trim().length < 200) warnings.push('Article body is very short (under 200 characters).');
    if (draft.featuredImage.trim() && !sanitizeSafeImageSrc(draft.featuredImage)) {
      warnings.push('Featured image URL is invalid or uses a blocked scheme (use /src/assets/..., https://, or an uploaded image).');
    }
    if (!draft.featuredImageAlt.trim()) warnings.push('Featured image alt text is missing (required for accessibility & SEO).');
    for (const inlineImg of draft.articleImages ?? []) {
      if (inlineImg.imageUrl.trim() && !sanitizeSafeImageSrc(inlineImg.imageUrl)) {
        warnings.push(`Inline image #${inlineImg.order} uses an invalid or unsafe URL.`);
      }
      if (!inlineImg.altText.trim()) {
        warnings.push(`Inline image #${inlineImg.order} is missing descriptive alt text.`);
      }
    }
    if (draft.imageOwnershipPendingVerification) {
      warnings.push('Image ownership / licensing is flagged as pending owner confirmation before production launch.');
    }
    if (draft.seoTitle.length < 30 || draft.seoTitle.length > 65) {
      warnings.push(`SEO title is ${draft.seoTitle.length} chars (recommended 30–60 chars).`);
    }
    if (draft.seoDescription.length < 110 || draft.seoDescription.length > 165) {
      warnings.push(`Meta description is ${draft.seoDescription.length} chars (recommended 120–160 chars).`);
    }
    if (draft.status === 'published' && draft.noIndex) {
      warnings.push('Article is published but marked noindex — search engines will not index it.');
    }
    return warnings;
  }, [draft, posts]);

  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Blog &amp; Migrated Articles Manager
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {posts.length} articles total ({publishedCount} published publicly, {draftCount} draft
            articles excluded from public output &amp; sitemap).
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreatePost}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Article</span>
        </button>
      </div>

      {/* Honest Demo Persistence Disclosure */}
      <div className="p-4 bg-[var(--warn-bg)] border border-[var(--warn-border)] text-xs text-[var(--warn-text)] leading-relaxed">
        <strong>Client Demonstration Notice:</strong> All 9 original articles from{' '}
        <code>www.royaldetail100.co.za</code> are pre-loaded here (5 published + 4 unpublished
        campaign drafts). Edits made in this demo save only to your browser’s local storage and do
        not sync across devices or update the deployed HTML/sitemap automatically until a production
        CMS backend is approved.
      </div>

      {savedBanner ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          {savedBanner}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Article Inventory Sidebar */}
        <aside className="lg:col-span-4 space-y-2.5">
          {posts.map((post) => {
            const active = draft?.id === post.id;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => selectPost(post)}
                className={`w-full text-left p-4 border transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[var(--bg-surface)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)]/70 border-[var(--border-hairline)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`px-2 py-0.5 font-medium uppercase tracking-wide border ${
                      post.status === 'published'
                        ? 'bg-[var(--ok-bg)] border-[var(--ok-border)] text-[var(--ok-text)]'
                        : 'bg-[var(--warn-bg)] border-[var(--warn-border)] text-[var(--warn-text)]'
                    }`}
                  >
                    {post.status}
                  </span>
                  <span className="text-[var(--text-muted)] truncate">{post.category}</span>
                </div>
                <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                  {post.title}
                </p>
                <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                  /blog/{post.slug}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Active Article Editor */}
        {draft ? (
          <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-6">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
                {(
                  [
                    { id: 'write', label: 'Edit Content', icon: FileEdit },
                    { id: 'preview', label: 'Live Preview', icon: Eye },
                    { id: 'seo', label: 'SEO & Metadata', icon: Check },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = editorTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEditorTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/blog/${draft.slug}${draft.status !== 'published' ? '?preview=1' : ''}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  <span>Open Route</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save Article</span>
                </button>
              </div>
            </div>

            {/* Validation Warnings */}
            {validationWarnings.length > 0 ? (
              <div className="p-4 bg-[var(--warn-bg)] border border-[var(--warn-border)] space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--warn-text)]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Editorial &amp; SEO Warnings ({validationWarnings.length})</span>
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--warn-text)]">
                  {validationWarnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* WRITE TAB */}
            {editorTab === 'write' ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Article Title (H1)
                    </label>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      URL Slug (/blog/slug)
                    </label>
                    <input
                      type="text"
                      value={draft.slug}
                      onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm font-mono text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Publication Status
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) => {
                        const status = e.target.value as PublishStatus;
                        setDraft({
                          ...draft,
                          status,
                          noIndex: status !== 'published',
                        });
                      }}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    >
                      <option value="published">Published (Public + Sitemap)</option>
                      <option value="draft">Draft (Hidden from Public + Sitemap)</option>
                      <option value="archived">Archived (Hidden)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Category</label>
                    <input
                      type="text"
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Author</label>
                    <input
                      type="text"
                      value={draft.author}
                      onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Publication Date (ISO)
                    </label>
                    <input
                      type="date"
                      value={draft.publishedAt.slice(0, 10)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          publishedAt: e.target.value
                            ? `${e.target.value}T09:00:00Z`
                            : draft.publishedAt,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Related Service Link
                    </label>
                    <select
                      value={draft.relatedServicePath || ''}
                      onChange={(e) =>
                        setDraft({ ...draft, relatedServicePath: e.target.value || undefined })
                      }
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    >
                      <option value="">None</option>
                      {cms.services.map((svc) => (
                        <option key={svc.id} value={svc.path}>
                          {svc.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Excerpt</label>
                    <textarea
                      rows={2}
                      value={draft.excerpt}
                      onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                {/* Featured Image Controls */}
                <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3">
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    Featured Image &amp; Accessibility
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                    <div className="sm:col-span-4 aspect-[16/9] border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-surface)]">
                      {sanitizeSafeImageSrc(draft.featuredImage) ? (
                        <img
                          src={sanitizeSafeImageSrc(draft.featuredImage)}
                          alt={draft.featuredImageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-2 text-[11px] text-[var(--text-muted)] text-center">
                          No valid image preview
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-8 space-y-2.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={draft.featuredImage}
                          onChange={(e) => setDraft({ ...draft, featuredImage: e.target.value })}
                          placeholder="/src/assets/images/blog/..."
                          className="flex-1 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-primary)]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {uploadError ? (
                        <p className="text-xs text-[var(--danger-text)]">{uploadError}</p>
                      ) : null}
                      <input
                        type="text"
                        value={draft.featuredImageAlt}
                        onChange={(e) => setDraft({ ...draft, featuredImageAlt: e.target.value })}
                        placeholder="Descriptive image alt text (required)"
                        className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                      />
                      <input
                        type="text"
                        value={draft.featuredImageCaption}
                        onChange={(e) =>
                          setDraft({ ...draft, featuredImageCaption: e.target.value })
                        }
                        placeholder="Optional image caption"
                        className="w-full px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                      />
                      {draft.imageSourceNote ? (
                        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                          <strong>Media note:</strong> {draft.imageSourceNote}
                        </p>
                      ) : null}
                      <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.imageOwnershipPendingVerification}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              imageOwnershipPendingVerification: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-[var(--accent)]"
                        />
                        <span>Flag image licensing / ownership as pending owner confirmation</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Inline Article Images Manager */}
                <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-primary)]">
                        Additional Inline Article Images ({(draft.articleImages ?? []).length})
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Add, replace, reorder, or remove supporting photographs rendered cleanly
                        between H2 sections inside the article body.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddInlineImage}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>Add Inline Image</span>
                    </button>
                  </div>

                  {(draft.articleImages ?? []).length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-2">
                      No additional inline images configured for this article yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {[...(draft.articleImages ?? [])]
                        .sort((a, b) => a.order - b.order)
                        .map((img, idx, arr) => (
                          <div
                            key={img.id}
                            className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-[var(--text-primary)]">
                                Inline Image #{idx + 1} · After Section {img.afterSectionIndex}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveInlineImage(img.id, -1)}
                                  aria-label={`Move inline image ${idx + 1} up`}
                                  className="p-1.5 border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => handleMoveInlineImage(img.id, 1)}
                                  aria-label={`Move inline image ${idx + 1} down`}
                                  className="p-1.5 border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveInlineImage(img.id)}
                                  aria-label={`Remove inline image ${idx + 1}`}
                                  className="p-1.5 border border-[var(--border-hairline)] text-[var(--danger-text)] hover:bg-[var(--danger-bg)] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                              <div className="sm:col-span-4 aspect-[16/9] border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-canvas)]">
                                {sanitizeSafeImageSrc(img.imageUrl) ? (
                                  <img
                                    src={sanitizeSafeImageSrc(img.imageUrl)}
                                    alt={img.altText}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center p-2 text-[11px] text-[var(--danger-text)] text-center">
                                    Invalid image URL
                                  </div>
                                )}
                              </div>
                              <div className="sm:col-span-8 space-y-2">
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={img.imageUrl}
                                    onChange={(e) =>
                                      handleUpdateInlineImage(img.id, { imageUrl: e.target.value })
                                    }
                                    placeholder="/src/assets/images/blog/..."
                                    className="flex-1 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-primary)]"
                                  />
                                  <label className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap">
                                    <Upload className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                                    <span>Replace</span>
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp,image/avif"
                                      onChange={(e) => handleInlineImageUpload(img.id, e)}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                                <input
                                  type="text"
                                  value={img.altText}
                                  onChange={(e) =>
                                    handleUpdateInlineImage(img.id, { altText: e.target.value })
                                  }
                                  placeholder="Descriptive alt text (required)"
                                  className="w-full px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                                />
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                  <input
                                    type="text"
                                    value={img.caption}
                                    onChange={(e) =>
                                      handleUpdateInlineImage(img.id, { caption: e.target.value })
                                    }
                                    placeholder="Optional caption"
                                    className="sm:col-span-8 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                                  />
                                  <label className="sm:col-span-4 flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                                    <span>After H2 #</span>
                                    <input
                                      type="number"
                                      min={0}
                                      max={12}
                                      value={img.afterSectionIndex}
                                      onChange={(e) =>
                                        handleUpdateInlineImage(img.id, {
                                          afterSectionIndex: Math.max(
                                            0,
                                            Number.parseInt(e.target.value || '0', 10) || 0
                                          ),
                                        })
                                      }
                                      className="w-12 bg-transparent text-[var(--text-primary)] font-mono focus:outline-none"
                                    />
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Full Markdown Content Editor */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-[var(--text-muted)]">
                      Full Article Body (Safe Markdown: ## Headings, ### Subheadings, - Lists, |
                      Tables |, [Links](/contact))
                    </label>
                    <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {draft.content.length.toLocaleString()} chars
                    </span>
                  </div>
                  <textarea
                    rows={16}
                    value={draft.content}
                    onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                    className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm font-mono leading-relaxed text-[var(--text-primary)]"
                  />
                </div>

                {/* Related Articles Selection */}
                <div className="space-y-2">
                  <p className="text-xs text-[var(--text-muted)]">
                    Related Articles (select up to 3)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {posts
                      .filter((p) => p.id !== draft.id)
                      .map((other) => {
                        const checked = draft.relatedSlugs.includes(other.slug);
                        return (
                          <label
                            key={other.id}
                            className="flex items-center gap-2 p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleRelatedSlug(other.slug)}
                              className="w-3.5 h-3.5 accent-[var(--accent)]"
                            />
                            <span className="truncate">{other.title}</span>
                          </label>
                        );
                      })}
                  </div>
                </div>

                {/* Delete Article */}
                <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                  <span className="text-xs text-[var(--text-muted)]">
                    {draft.originalUrl ? `Migrated from: ${draft.originalUrl}` : 'Demonstration article'}
                  </span>
                  {confirmDeleteId === draft.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(draft.id)}
                        className="px-3 py-1.5 bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs font-medium text-[var(--danger-text)] cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(draft.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs text-[var(--danger-text)] hover:bg-[var(--danger-bg)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete Article</span>
                    </button>
                  )}
                </div>
              </div>
            ) : null}

            {/* PREVIEW TAB */}
            {editorTab === 'preview' ? (
              <div className="p-6 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-6">
                <div className="space-y-2 pb-5 border-b border-[var(--border-hairline)]">
                  <p className="text-xs text-[var(--accent)] font-medium">
                    {draft.category} · {draft.author}
                  </p>
                  <h3 className="text-3xl font-semibold text-[var(--text-primary)]">
                    {draft.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">{draft.excerpt}</p>
                </div>
                {sanitizeSafeImageSrc(draft.featuredImage) ? (
                  <img
                    src={sanitizeSafeImageSrc(draft.featuredImage)}
                    alt={draft.featuredImageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover border border-[var(--border-hairline)]"
                  />
                ) : null}
                <MarkdownRenderer content={draft.content} articleImages={draft.articleImages} />
              </div>
            ) : null}

            {/* SEO TAB */}
            {editorTab === 'seo' ? (
              <div className="space-y-5">
                {/* Search Engine Snippet Preview */}
                <div className="p-5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5">
                  <p className="text-[11px] text-[var(--text-muted)] mb-2">
                    Search Result Preview (Google may choose a different title or snippet based on
                    search intent)
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {buildCanonicalUrlForPath(
                      draft.canonicalPath || `/blog/${draft.slug}`,
                      PRODUCTION_CANONICAL_ORIGIN
                    )}
                  </p>
                  <p className="text-lg font-medium text-[var(--accent)] leading-snug">
                    {draft.seoTitle || draft.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {draft.seoDescription || draft.excerpt}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-[var(--text-muted)]">SEO Title</label>
                      <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                        {draft.seoTitle.length} / 60 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      value={draft.seoTitle}
                      onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-[var(--text-muted)]">Meta Description</label>
                      <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                        {draft.seoDescription.length} / 160 chars
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={draft.seoDescription}
                      onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Canonical Path (Production)
                    </label>
                    <input
                      type="text"
                      value={draft.canonicalPath || `/blog/${draft.slug}`}
                      onChange={(e) => setDraft({ ...draft, canonicalPath: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm font-mono text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.noIndex)}
                        onChange={(e) => setDraft({ ...draft, noIndex: e.target.checked })}
                        className="w-4 h-4 accent-[var(--accent)]"
                      />
                      <span>Set noindex, nofollow (exclude from search engines &amp; sitemap)</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Open Graph Title
                    </label>
                    <input
                      type="text"
                      value={draft.ogTitle || ''}
                      onChange={(e) => setDraft({ ...draft, ogTitle: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Open Graph Image Path
                    </label>
                    <input
                      type="text"
                      value={draft.ogImage || ''}
                      onChange={(e) => setDraft({ ...draft, ogImage: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm font-mono text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[var(--text-muted)] mb-1">
                      Open Graph Description
                    </label>
                    <textarea
                      rows={2}
                      value={draft.ogDescription || ''}
                      onChange={(e) => setDraft({ ...draft, ogDescription: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
