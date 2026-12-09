import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { ThemeSwitcher } from './ThemeSwitcher';
import { SocialLinksRow } from './SocialLinksRow';
import { sanitizeSafeImageSrc, sanitizeSafeInternalRoute } from '../utils/formatters';

export function Header() {
  const { cms } = useCms();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdownId(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenDropdownId(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const visibleHeaderItems = [...cms.navigation.headerItems]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const { siteSettings } = cms;
  const safeLogoUrl = sanitizeSafeImageSrc(siteSettings.logoUrl || '');
  const safeAnnouncementPath = sanitizeSafeInternalRoute(
    siteSettings.announcementLinkUrl || '',
    '/contact'
  );
  const safeHeaderCtaPath = sanitizeSafeInternalRoute(
    siteSettings.headerCtaPath || '/contact',
    '/contact'
  );

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-overlay)] backdrop-blur-md border-b border-[var(--border-hairline)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--accent)] focus:text-[var(--accent-ink)] focus:font-medium focus:text-sm"
      >
        Skip to main content
      </a>

      {/* Optional CMS-managed announcement bar */}
      {siteSettings.announcementEnabled && siteSettings.announcementText.trim() ? (
        <div className="bg-[var(--bg-elevated)] border-b border-[var(--border-hairline)] px-4 py-2 text-center text-xs text-[var(--text-secondary)]">
          <span>{siteSettings.announcementText}</span>
          {siteSettings.announcementLinkLabel && siteSettings.announcementLinkUrl ? (
            <>
              {' '}
              <Link
                to={safeAnnouncementPath}
                className="text-[var(--accent)] font-medium underline underline-offset-4 hover:text-[var(--accent-hover)]"
              >
                {siteSettings.announcementLinkLabel}
              </Link>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Authentic Royal Detail 100 Brand Logo */}
        <Link
          to="/"
          aria-label={`${siteSettings.businessName} — Home`}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          {safeLogoUrl ? (
            <img
              src={safeLogoUrl}
              alt={siteSettings.businessName}
              width={855}
              height={200}
              decoding="async"
              className="block h-9 sm:h-10 lg:h-11 w-auto max-w-[175px] sm:max-w-[215px] object-contain"
            />
          ) : (
            <span className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap">
              {siteSettings.businessName}
            </span>
          )}
        </Link>

        {/* Zone 2: CMS-configured primary navigation */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm text-[var(--text-secondary)]"
        >
          {visibleHeaderItems.map((item) => {
            const visibleChildren = (item.children ?? [])
              .filter((child) => child.visible)
              .sort((a, b) => a.order - b.order);
            const hasChildren = visibleChildren.length > 0;
            const isOpen = openDropdownId === item.id;
            const isActive =
              location.pathname === item.path ||
              (hasChildren && visibleChildren.some((c) => location.pathname === c.path));

            if (hasChildren) {
              return (
                <div key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdownId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={`inline-flex items-center gap-1.5 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-[var(--text-primary)] underline decoration-[var(--accent)] underline-offset-8'
                        : 'hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen ? (
                    <div
                      role="menu"
                      aria-label={`${item.label} submenu`}
                      className="absolute left-0 top-full mt-2 w-72 bg-[var(--bg-surface)] border border-[var(--border-hairline)] py-1.5 shadow-2xl z-50"
                    >
                      {visibleChildren.map((child) => {
                        const childActive = location.pathname === child.path;
                        return (
                          <Link
                            key={child.id}
                            to={child.path}
                            role="menuitem"
                            className={`block px-5 py-2.5 text-sm transition-colors ${
                              childActive
                                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[var(--text-primary)] underline decoration-[var(--accent)] underline-offset-8'
                    : 'hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme selector + Primary CTA + Mobile drawer toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <ThemeSwitcher variant="dropdown" />

          <Link
            to={safeHeaderCtaPath}
            className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            {siteSettings.headerCtaLabel || 'Request Quote'}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="lg:hidden bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] px-5 py-6 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <div className="space-y-6">
            <div className="space-y-1">
              <Link
                to="/"
                aria-current={location.pathname === '/' ? 'page' : undefined}
                className={`block py-2.5 text-base font-medium ${
                  location.pathname === '/'
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                Home
              </Link>

              {visibleHeaderItems.map((item) => {
                const visibleChildren = (item.children ?? [])
                  .filter((c) => c.visible)
                  .sort((a, b) => a.order - b.order);
                return (
                  <div key={item.id}>
                    <Link
                      to={item.path}
                      aria-current={location.pathname === item.path ? 'page' : undefined}
                      className={`block py-2.5 text-base font-medium ${
                        location.pathname === item.path
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                    {visibleChildren.length > 0 ? (
                      <div className="pl-4 pb-2 space-y-1">
                        {visibleChildren.map((child) => (
                          <Link
                            key={child.id}
                            to={child.path}
                            className={`block py-2 text-sm ${
                              location.pathname === child.path
                                ? 'text-[var(--accent)] font-medium'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <SocialLinksRow placement="header" compact />

            <div className="pt-5 border-t border-[var(--border-hairline)] space-y-3">
              <Link
                to={safeHeaderCtaPath}
                className="flex items-center justify-center w-full py-3 px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium"
              >
                {siteSettings.headerCtaLabel || 'Request a Vehicle Quote'}
              </Link>
              <div className="flex items-center justify-center gap-4 text-xs text-[var(--text-muted)]">
                <Link to="/privacy-policy" className="hover:text-[var(--text-primary)]">
                  Privacy Policy
                </Link>
                <span aria-hidden="true">·</span>
                <Link to="/admin" className="hover:text-[var(--text-primary)]">
                  Admin CMS
                </Link>
              </div>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
