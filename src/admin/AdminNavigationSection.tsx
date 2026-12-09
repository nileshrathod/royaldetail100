import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { INITIAL_CMS_STATE } from '../data/cmsSeed';
import type { NavItem } from '../types/cms';

export function AdminNavigationSection() {
  const { cms, updateCms } = useCms();
  const [headerItems, setHeaderItems] = useState<NavItem[]>(cms.navigation.headerItems);
  const [footerItems, setFooterItems] = useState<NavItem[]>(cms.navigation.footerStudioItems);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const persistNavigation = (nextHeader: NavItem[], nextFooter: NavItem[]) => {
    setHeaderItems(nextHeader);
    setFooterItems(nextFooter);
    const res = updateCms((prev) => ({
      ...prev,
      navigation: {
        headerItems: nextHeader.map((item, idx) => ({ ...item, order: idx + 1 })),
        footerStudioItems: nextFooter.map((item, idx) => ({ ...item, order: idx + 1 })),
      },
    }));
    if (res.ok) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 2500);
    }
  };

  const moveItem = (list: NavItem[], index: number, direction: -1 | 1): NavItem[] => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    return copy.map((item, idx) => ({ ...item, order: idx + 1 }));
  };

  const handleDelete = (
    listType: 'header' | 'footer',
    item: NavItem,
    forceConfirm = false
  ) => {
    if (item.isSystemProtected && !forceConfirm) {
      setWarningMessage(
        `"${item.label}" (${item.path}) is an essential system route. Hide it instead, or click Reset Default Navigation at any time if you need to recover.`
      );
      return;
    }
    setWarningMessage(null);
    if (listType === 'header') {
      persistNavigation(
        headerItems.filter((i) => i.id !== item.id),
        footerItems
      );
    } else {
      persistNavigation(
        headerItems,
        footerItems.filter((i) => i.id !== item.id)
      );
    }
  };

  const addHeaderChild = (parentId: string) => {
    const next = headerItems.map((item) => {
      if (item.id !== parentId) return item;
      const children = item.children ?? [];
      return {
        ...item,
        children: [
          ...children,
          {
            id: `sub-${Date.now()}`,
            label: 'New Submenu Link',
            path: '/services',
            visible: true,
            order: children.length + 1,
          },
        ],
      };
    });
    setHeaderItems(next);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Navigation &amp; Footer Manager
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Edit, reorder, nest submenus, or hide header and footer links. Changes update the live
            public Header and Footer immediately upon saving.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              persistNavigation(
                INITIAL_CMS_STATE.navigation.headerItems,
                INITIAL_CMS_STATE.navigation.footerStudioItems
              );
              setWarningMessage(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Recover Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => persistNavigation(headerItems, footerItems)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Save Navigation</span>
          </button>
        </div>
      </div>

      {savedBanner ? (
        <div
          role="status"
          className="p-3.5 bg-[var(--ok-bg)] border border-[var(--ok-border)] text-xs text-[var(--ok-text)]"
        >
          Header and footer navigation saved.
        </div>
      ) : null}

      {warningMessage ? (
        <div
          role="alert"
          className="p-4 bg-[var(--warn-bg)] border border-[var(--warn-border)] text-xs text-[var(--warn-text)] flex items-start gap-2.5"
        >
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{warningMessage}</span>
        </div>
      ) : null}

      {/* Live Desktop & Mobile Navigation Preview */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Live Navigation Preview
          </h3>
          <div className="inline-flex border border-[var(--border-hairline)] p-0.5 bg-[var(--bg-canvas)]">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                previewMode === 'desktop'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                previewMode === 'mobile'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Mobile Drawer
            </button>
          </div>
        </div>

        {previewMode === 'desktop' ? (
          <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-between gap-6 overflow-x-auto">
            <span className="font-display text-lg font-semibold text-[var(--text-primary)] whitespace-nowrap">
              {cms.siteSettings.businessName}
            </span>
            <div className="flex items-center gap-5 text-xs text-[var(--text-secondary)]">
              {headerItems
                .filter((i) => i.visible)
                .map((item) => (
                  <span key={item.id} className="whitespace-nowrap">
                    {item.label}
                    {item.children && item.children.some((c) => c.visible) ? ' ▾' : ''}
                  </span>
                ))}
            </div>
            <span className="px-3 py-1.5 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium whitespace-nowrap">
              {cms.siteSettings.headerCtaLabel}
            </span>
          </div>
        ) : (
          <div className="max-w-xs p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2 text-xs">
            <p className="font-display text-base font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-hairline)]">
              {cms.siteSettings.businessName}
            </p>
            {headerItems
              .filter((i) => i.visible)
              .map((item) => (
                <div key={item.id} className="space-y-1">
                  <p className="font-medium text-[var(--text-primary)]">{item.label}</p>
                  {(item.children ?? [])
                    .filter((c) => c.visible)
                    .map((child) => (
                      <p key={child.id} className="pl-3 text-[var(--text-muted)]">
                        {child.label}
                      </p>
                    ))}
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Header Navigation Editor */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">Header Menu Items</h3>
          <button
            type="button"
            onClick={() =>
              setHeaderItems((prev) => [
                ...prev,
                {
                  id: `nav-${Date.now()}`,
                  label: 'New Link',
                  path: '/services',
                  visible: true,
                  order: prev.length + 1,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Header Link</span>
          </button>
        </div>

        <div className="space-y-3">
          {headerItems.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <input
                  type="text"
                  aria-label="Menu label"
                  value={item.label}
                  onChange={(e) =>
                    setHeaderItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x))
                    )
                  }
                  className="md:col-span-4 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  aria-label="Menu path"
                  value={item.path}
                  onChange={(e) =>
                    setHeaderItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, path: e.target.value } : x))
                    )
                  }
                  className="md:col-span-4 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
                />
                <div className="md:col-span-4 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => addHeaderChild(item.id)}
                    className="px-2.5 py-1.5 border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    + Submenu
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeaderItems(moveItem(headerItems, idx, -1))}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="p-2 border border-[var(--border-hairline)] text-[var(--text-secondary)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeaderItems(moveItem(headerItems, idx, 1))}
                    disabled={idx === headerItems.length - 1}
                    aria-label="Move down"
                    className="p-2 border border-[var(--border-hairline)] text-[var(--text-secondary)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHeaderItems((prev) =>
                        prev.map((x) => (x.id === item.id ? { ...x, visible: !x.visible } : x))
                      )
                    }
                    aria-label={item.visible ? 'Hide item' : 'Show item'}
                    className="p-2 border border-[var(--border-hairline)] text-[var(--text-secondary)] cursor-pointer"
                  >
                    {item.visible ? (
                      <Eye className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete('header', item)}
                    aria-label={`Delete ${item.label}`}
                    className="p-2 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Nested Submenu Items */}
              {item.children && item.children.length > 0 ? (
                <div className="pl-4 sm:pl-6 pt-2 border-t border-[var(--border-hairline)] space-y-2">
                  <p className="text-xs text-[var(--text-muted)]">Submenu links</p>
                  {item.children.map((child) => (
                    <div key={child.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={child.label}
                        onChange={(e) =>
                          setHeaderItems((prev) =>
                            prev.map((parent) =>
                              parent.id === item.id
                                ? {
                                    ...parent,
                                    children: (parent.children ?? []).map((c) =>
                                      c.id === child.id ? { ...c, label: e.target.value } : c
                                    ),
                                  }
                                : parent
                            )
                          )
                        }
                        className="sm:col-span-5 px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
                      />
                      <input
                        type="text"
                        value={child.path}
                        onChange={(e) =>
                          setHeaderItems((prev) =>
                            prev.map((parent) =>
                              parent.id === item.id
                                ? {
                                    ...parent,
                                    children: (parent.children ?? []).map((c) =>
                                      c.id === child.id ? { ...c, path: e.target.value } : c
                                    ),
                                  }
                                : parent
                            )
                          )
                        }
                        className="sm:col-span-5 px-2.5 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
                      />
                      <div className="sm:col-span-2 flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setHeaderItems((prev) =>
                              prev.map((parent) =>
                                parent.id === item.id
                                  ? {
                                      ...parent,
                                      children: (parent.children ?? []).map((c) =>
                                        c.id === child.id ? { ...c, visible: !c.visible } : c
                                      ),
                                    }
                                  : parent
                              )
                            )
                          }
                          aria-label="Toggle submenu visibility"
                          className="p-1.5 border border-[var(--border-hairline)] cursor-pointer"
                        >
                          {child.visible ? (
                            <Eye className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setHeaderItems((prev) =>
                              prev.map((parent) =>
                                parent.id === item.id
                                  ? {
                                      ...parent,
                                      children: (parent.children ?? []).filter(
                                        (c) => c.id !== child.id
                                      ),
                                    }
                                  : parent
                              )
                            )
                          }
                          aria-label="Remove submenu link"
                          className="p-1.5 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Footer Navigation Editor */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">Footer Studio Links</h3>
          <button
            type="button"
            onClick={() =>
              setFooterItems((prev) => [
                ...prev,
                {
                  id: `ft-${Date.now()}`,
                  label: 'New Footer Link',
                  path: '/about',
                  visible: true,
                  order: prev.length + 1,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Footer Link</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {footerItems.map((item, idx) => (
            <div
              key={item.id}
              className="p-3.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <input
                type="text"
                value={item.label}
                onChange={(e) =>
                  setFooterItems((prev) =>
                    prev.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x))
                  )
                }
                className="md:col-span-4 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={item.path}
                onChange={(e) =>
                  setFooterItems((prev) =>
                    prev.map((x) => (x.id === item.id ? { ...x, path: e.target.value } : x))
                  )
                }
                className="md:col-span-5 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)]"
              />
              <div className="md:col-span-3 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setFooterItems(moveItem(footerItems, idx, -1))}
                  disabled={idx === 0}
                  aria-label="Move footer link up"
                  className="p-2 border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setFooterItems(moveItem(footerItems, idx, 1))}
                  disabled={idx === footerItems.length - 1}
                  aria-label="Move footer link down"
                  className="p-2 border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFooterItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, visible: !x.visible } : x))
                    )
                  }
                  aria-label="Toggle visibility"
                  className="p-2 border border-[var(--border-hairline)] cursor-pointer"
                >
                  {item.visible ? (
                    <Eye className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete('footer', item)}
                  aria-label={`Delete ${item.label}`}
                  className="p-2 border border-[var(--border-hairline)] text-[var(--danger-text)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
