import { useId } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export function ThemeSwitcher({ variant: _variant }: { variant?: 'dropdown' | 'segmented' }) {
  const { resolvedTheme, hasVisitorOverride, toggleMode } = useTheme();
  const tooltipId = useId();

  const isDark = resolvedTheme === 'dark';
  const currentThemeLabel = isDark ? 'Dark' : 'Light';
  const nextThemeLabel = isDark ? 'Light' : 'Dark';
  const tooltipText = hasVisitorOverride
    ? `${currentThemeLabel} mode`
    : `${currentThemeLabel} mode (System)`;
  const ariaLabel = `${tooltipText} active. Switch to ${nextThemeLabel} mode`;

  return (
    <div className="relative inline-flex items-center group shrink-0">
      <button
        type="button"
        onClick={toggleMode}
        title={tooltipText}
        aria-label={ariaLabel}
        aria-describedby={tooltipId}
        aria-pressed={isDark}
        className="inline-flex items-center justify-center w-10 h-10 bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent-hover)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] transition-all duration-150 cursor-pointer shrink-0"
      >
        {isDark ? (
          <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
        ) : (
          <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
        )}
      </button>

      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none absolute right-0 top-full mt-2 px-2.5 py-1 text-[11px] font-medium leading-none whitespace-nowrap bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-lg opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-50"
      >
        {tooltipText}
      </span>
    </div>
  );
}
