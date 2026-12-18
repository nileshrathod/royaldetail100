import type { CmsState } from '../types/cms';
import { INITIAL_CMS_STATE } from '../data/cmsSeed';
import { sanitizeCmsState, validateImageFile } from '../utils/formatters';

export const CMS_STORAGE_KEY = 'rd100_cms_demo_v4';

/**
 * Modular CMS Repository Interface
 * --------------------------------
 * UI components and contexts talk exclusively to this interface.
 * During client review, `DemoLocalStorageRepository` stores edits in the
 * current browser's localStorage. Once the client approves production hosting,
 * swap this adapter for a persistent database/storage implementation (e.g.,
 * Supabase PostgreSQL + Supabase Storage or Cloud SQL + Cloud Storage) without
 * rewriting public pages or admin screens.
 */
export interface CmsRepository {
  readonly mode: 'browser-demo-local' | 'remote-database';
  readonly storageDescription: string;
  load(): CmsState;
  save(state: CmsState): { ok: boolean; error?: string };
  reset(): CmsState;
  readImageAsPreviewDataUrl(file: File): Promise<{ ok: boolean; dataUrl?: string; error?: string }>;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function mergeWithSeedDefaults(parsed: Partial<CmsState>): CmsState {
  const seed = deepClone(INITIAL_CMS_STATE);
  const merged: CmsState = {
    ...seed,
    ...parsed,
    siteSettings: {
      ...seed.siteSettings,
      ...(parsed.siteSettings ?? {}),
      logoUrl:
        parsed.siteSettings?.logoUrl && parsed.siteSettings.logoUrl.trim()
          ? parsed.siteSettings.logoUrl
          : seed.siteSettings.logoUrl,
    },
    contact: { ...seed.contact, ...(parsed.contact ?? {}) },
    navigation: { ...seed.navigation, ...(parsed.navigation ?? {}) },
    homePage: { ...seed.homePage, ...(parsed.homePage ?? {}) },
    aboutPage: { ...seed.aboutPage, ...(parsed.aboutPage ?? {}) },
    privacyPage: { ...seed.privacyPage, ...(parsed.privacyPage ?? {}) },
    services:
      Array.isArray(parsed.services) && parsed.services.length > 0
        ? parsed.services
        : seed.services,
    socialLinks: Array.isArray(parsed.socialLinks) ? parsed.socialLinks : seed.socialLinks,
    galleryCategories:
      Array.isArray(parsed.galleryCategories) && parsed.galleryCategories.length > 0
        ? parsed.galleryCategories
        : seed.galleryCategories,
    galleryImages: Array.isArray(parsed.galleryImages) ? parsed.galleryImages : seed.galleryImages,
    comparisons: Array.isArray(parsed.comparisons) ? parsed.comparisons : seed.comparisons,
    blogPosts: Array.isArray(parsed.blogPosts) ? parsed.blogPosts : seed.blogPosts,
    pageSeo:
      Array.isArray(parsed.pageSeo) && parsed.pageSeo.length > 0
        ? parsed.pageSeo.map((entry) => {
            const seedMatch = seed.pageSeo.find((s) => s.path === entry.path);
            return {
              ...entry,
              focusKeyword: entry.focusKeyword ?? seedMatch?.focusKeyword ?? '',
              secondaryKeywords: entry.secondaryKeywords ?? seedMatch?.secondaryKeywords ?? [],
            };
          })
        : seed.pageSeo,
  };
  return sanitizeCmsState(merged, seed);
}

export class DemoLocalStorageRepository implements CmsRepository {
  readonly mode = 'browser-demo-local' as const;
  readonly storageDescription =
    'Client Review Demo Mode — edits persist only inside this browser’s local storage and do not sync across devices or visitors.';

  load(): CmsState {
    if (typeof window === 'undefined') {
      return deepClone(INITIAL_CMS_STATE);
    }
    try {
      const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
      if (!raw) return deepClone(INITIAL_CMS_STATE);
      const parsed = JSON.parse(raw) as Partial<CmsState>;
      if (!parsed || typeof parsed !== 'object') {
        return deepClone(INITIAL_CMS_STATE);
      }
      return mergeWithSeedDefaults(parsed);
    } catch {
      return deepClone(INITIAL_CMS_STATE);
    }
  }

  save(state: CmsState): { ok: boolean; error?: string } {
    if (typeof window === 'undefined') return { ok: true };
    try {
      const payload: CmsState = {
        ...state,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(payload));
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === 'QuotaExceededError'
          ? 'Browser local storage is full (large uploaded images can exceed the ~5 MB browser quota). Remove unused demo uploads or use smaller compressed images.'
          : 'Could not save changes to local browser storage.';
      return { ok: false, error: message };
    }
  }

  reset(): CmsState {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(CMS_STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
    }
    return deepClone(INITIAL_CMS_STATE);
  }

  async readImageAsPreviewDataUrl(
    file: File
  ): Promise<{ ok: boolean; dataUrl?: string; error?: string }> {
    const check = validateImageFile(file);
    if (!check.valid) {
      return { ok: false, error: check.error };
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve({ ok: true, dataUrl: reader.result });
        } else {
          resolve({ ok: false, error: 'Unable to read image file.' });
        }
      };
      reader.onerror = () => resolve({ ok: false, error: 'Failed reading selected image.' });
      reader.readAsDataURL(file);
    });
  }
}

export const cmsRepository: CmsRepository = new DemoLocalStorageRepository();
