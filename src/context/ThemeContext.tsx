import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AccentPreset, ThemeMode } from '../types/cms';

export const THEME_STORAGE_KEY = 'rd100_theme_preference';

interface ThemeContextValue {
  /** Active light or dark theme applied to the document. */
  mode: ThemeMode;
  /** Alias matching active applied theme ('light' | 'dark'). */
  resolvedTheme: ThemeMode;
  /** Whether the visitor manually selected Light or Dark in this browser. */
  hasVisitorOverride: boolean;
  /** Manually switch to Light or Dark mode (persists in this browser). */
  setMode: (nextMode: ThemeMode) => void;
  /** Toggle between Light and Dark mode. */
  toggleMode: () => void;
  /** Clear manual override so the site returns to matching the device's appearance. */
  clearVisitorOverride: () => void;
  /** Sync metallic accent preset from CMS settings. */
  syncSiteAppearance: (accentPreset: AccentPreset) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Resolves the effective Light/Dark theme:
 * - If the visitor has explicitly chosen Light or Dark, honour their selection.
 * - Otherwise, automatically match the visitor's OS/browser prefers-color-scheme.
 */
export function resolveEffectiveTheme(
  visitorChoice: ThemeMode | null,
  systemPrefersDark: boolean
): ThemeMode {
  if (visitorChoice === 'light' || visitorChoice === 'dark') {
    return visitorChoice;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

function readStoredVisitorMode(): ThemeMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Ignore storage read errors in restricted browsing contexts
  }
  return null;
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({
  children,
  initialAccentPreset = 'champagne',
}: {
  children: ReactNode;
  initialAccentPreset?: AccentPreset;
}) {
  const [accentPreset, setAccentPreset] = useState<AccentPreset>(initialAccentPreset);
  const [visitorMode, setVisitorMode] = useState<ThemeMode | null>(() => readStoredVisitorMode());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => getSystemPrefersDark());

  const resolvedTheme = resolveEffectiveTheme(visitorMode, systemPrefersDark);

  // Automatically follow OS light/dark changes live when visitor has not set a manual override
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    setSystemPrefersDark(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Apply .dark class, data-theme, data-accent, and meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvedTheme === 'dark';
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-accent', accentPreset);
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0B0B0D' : '#F7F6F2');
    }
  }, [resolvedTheme, accentPreset]);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setVisitorMode(nextMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // Non-fatal
    }
  }, []);

  const toggleMode = useCallback(() => {
    setMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setMode]);

  const clearVisitorOverride = useCallback(() => {
    setVisitorMode(null);
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // Non-fatal
    }
  }, []);

  const syncSiteAppearance = useCallback((nextAccent: AccentPreset) => {
    setAccentPreset(nextAccent);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode: resolvedTheme,
      resolvedTheme,
      hasVisitorOverride: visitorMode !== null,
      setMode,
      toggleMode,
      clearVisitorOverride,
      syncSiteAppearance,
    }),
    [resolvedTheme, visitorMode, setMode, toggleMode, clearVisitorOverride, syncSiteAppearance]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
