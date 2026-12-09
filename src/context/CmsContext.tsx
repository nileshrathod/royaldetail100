import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CmsState } from '../types/cms';
import { INITIAL_CMS_STATE } from '../data/cmsSeed';
import { cmsRepository } from '../services/cmsRepository';
import { useTheme } from './ThemeContext';
import {
  sanitizeSafeImageSrc,
  sanitizeSafeInternalRoute,
  validateSafeExternalUrl,
} from '../utils/formatters';

const DEMO_ADMIN_SESSION_KEY = 'rd100_demo_admin_session';

interface DemoAdminSession {
  signedIn: boolean;
  reviewerName: string;
  role: 'Owner Reviewer (Demo)';
  signedInAt: string;
}

interface CmsContextValue {
  cms: CmsState;
  storageMode: 'browser-demo-local' | 'remote-database';
  storageDescription: string;
  lastSaveError: string | null;
  lastSavedAt: string | null;
  updateCms: (updater: (prev: CmsState) => CmsState) => { ok: boolean; error?: string };
  resetCmsToDefaults: () => void;
  exportCmsSnapshot: () => string;
  importCmsSnapshot: (rawJson: string) => { ok: boolean; error?: string };
  uploadDemoImage: (file: File) => Promise<{ ok: boolean; dataUrl?: string; error?: string }>;
  adminSession: DemoAdminSession | null;
  signInDemoAdmin: (reviewerName: string) => void;
  signOutDemoAdmin: () => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function loadDemoSession(): DemoAdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoAdminSession;
    return parsed && parsed.signedIn ? parsed : null;
  } catch {
    return null;
  }
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const { syncSiteAppearance } = useTheme();
  const [cms, setCms] = useState<CmsState>(() => cmsRepository.load());
  const [lastSaveError, setLastSaveError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [adminSession, setAdminSession] = useState<DemoAdminSession | null>(() =>
    loadDemoSession()
  );

  // Sync metallic accent preset into ThemeContext (initial Light/Dark always matches visitor OS)
  useEffect(() => {
    syncSiteAppearance(cms.siteSettings.accentPreset);
  }, [cms.siteSettings.accentPreset, syncSiteAppearance]);

  const updateCms = useCallback((updater: (prev: CmsState) => CmsState) => {
    let saveResult: { ok: boolean; error?: string } = { ok: true };
    setCms((prev) => {
      const next = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      saveResult = cmsRepository.save(next);
      if (saveResult.ok) {
        setLastSaveError(null);
        setLastSavedAt(next.updatedAt);
        return next;
      }
      setLastSaveError(saveResult.error ?? 'Failed to save changes.');
      return prev;
    });
    return saveResult;
  }, []);

  const resetCmsToDefaults = useCallback(() => {
    const fresh = cmsRepository.reset();
    setCms(fresh);
    setLastSaveError(null);
    setLastSavedAt(fresh.updatedAt);
  }, []);

  const exportCmsSnapshot = useCallback(() => {
    return JSON.stringify(cms, null, 2);
  }, [cms]);

  const importCmsSnapshot = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<CmsState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.siteSettings || !parsed.contact) {
        return { ok: false, error: 'Invalid Royal Detail 100 CMS JSON snapshot.' };
      }
      const merged: CmsState = {
        ...INITIAL_CMS_STATE,
        ...parsed,
        siteSettings: {
          ...INITIAL_CMS_STATE.siteSettings,
          ...parsed.siteSettings,
          logoUrl: sanitizeSafeImageSrc(parsed.siteSettings.logoUrl || ''),
          defaultOgImage: sanitizeSafeImageSrc(
            parsed.siteSettings.defaultOgImage || INITIAL_CMS_STATE.siteSettings.defaultOgImage,
            INITIAL_CMS_STATE.siteSettings.defaultOgImage
          ),
          announcementLinkUrl: sanitizeSafeInternalRoute(
            parsed.siteSettings.announcementLinkUrl || '/contact',
            '/contact'
          ),
          headerCtaPath: sanitizeSafeInternalRoute(
            parsed.siteSettings.headerCtaPath || '/contact',
            '/contact'
          ),
        },
        socialLinks: Array.isArray(parsed.socialLinks)
          ? parsed.socialLinks.map((item) => ({
              ...item,
              url: validateSafeExternalUrl(item.url || '').valid ? item.url : '',
            }))
          : INITIAL_CMS_STATE.socialLinks,
        galleryImages: Array.isArray(parsed.galleryImages)
          ? parsed.galleryImages.map((img) => ({
              ...img,
              imageUrl: sanitizeSafeImageSrc(img.imageUrl || ''),
            }))
          : INITIAL_CMS_STATE.galleryImages,
        blogPosts: Array.isArray(parsed.blogPosts)
          ? parsed.blogPosts.map((post) => ({
              ...post,
              featuredImage: sanitizeSafeImageSrc(post.featuredImage || ''),
              ogImage: sanitizeSafeImageSrc(post.ogImage || ''),
              articleImages: Array.isArray(post.articleImages)
                ? post.articleImages.map((img, idx) => ({
                    ...img,
                    imageUrl: sanitizeSafeImageSrc(img.imageUrl || ''),
                    order: typeof img.order === 'number' ? img.order : idx + 1,
                    afterSectionIndex:
                      typeof img.afterSectionIndex === 'number' ? img.afterSectionIndex : idx + 1,
                    isIllustrativeAsset: Boolean(img.isIllustrativeAsset),
                  }))
                : [],
              relatedServicePath: post.relatedServicePath
                ? sanitizeSafeInternalRoute(post.relatedServicePath, '/services')
                : undefined,
            }))
          : INITIAL_CMS_STATE.blogPosts,
        updatedAt: new Date().toISOString(),
      };
      const result = cmsRepository.save(merged);
      if (!result.ok) {
        setLastSaveError(result.error ?? 'Could not save imported snapshot.');
        return result;
      }
      setCms(merged);
      setLastSaveError(null);
      setLastSavedAt(merged.updatedAt);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to parse JSON. Check the file format and try again.' };
    }
  }, []);

  const uploadDemoImage = useCallback((file: File) => {
    return cmsRepository.readImageAsPreviewDataUrl(file);
  }, []);

  const signInDemoAdmin = useCallback((reviewerName: string) => {
    const cleanName = reviewerName.trim() || 'Client Reviewer';
    const session: DemoAdminSession = {
      signedIn: true,
      reviewerName: cleanName,
      role: 'Owner Reviewer (Demo)',
      signedInAt: new Date().toISOString(),
    };
    setAdminSession(session);
    try {
      window.sessionStorage.setItem(DEMO_ADMIN_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage error
    }
  }, []);

  const signOutDemoAdmin = useCallback(() => {
    setAdminSession(null);
    try {
      window.sessionStorage.removeItem(DEMO_ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
  }, []);

  const value = useMemo<CmsContextValue>(
    () => ({
      cms,
      storageMode: cmsRepository.mode,
      storageDescription: cmsRepository.storageDescription,
      lastSaveError,
      lastSavedAt,
      updateCms,
      resetCmsToDefaults,
      exportCmsSnapshot,
      importCmsSnapshot,
      uploadDemoImage,
      adminSession,
      signInDemoAdmin,
      signOutDemoAdmin,
    }),
    [
      cms,
      lastSaveError,
      lastSavedAt,
      updateCms,
      resetCmsToDefaults,
      exportCmsSnapshot,
      importCmsSnapshot,
      uploadDemoImage,
      adminSession,
      signInDemoAdmin,
      signOutDemoAdmin,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
