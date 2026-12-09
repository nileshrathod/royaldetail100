import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  Images,
  Info,
  LayoutDashboard,
  LogOut,
  Phone,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { AdminDashboardSection, type AdminTabId } from '../admin/AdminDashboardSection';
import { AdminSiteSettingsSection } from '../admin/AdminSiteSettingsSection';
import { AdminNavigationSection } from '../admin/AdminNavigationSection';
import { AdminPagesServicesSection } from '../admin/AdminPagesServicesSection';
import { AdminBlogSection } from '../admin/AdminBlogSection';
import { AdminGallerySection } from '../admin/AdminGallerySection';
import { AdminComparisonsSection } from '../admin/AdminComparisonsSection';
import { AdminContactSocialSection } from '../admin/AdminContactSocialSection';
import { AdminSeoSection } from '../admin/AdminSeoSection';

const NAV_TABS: { id: AdminTabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'settings', label: 'Global Settings & Theme', icon: Settings },
  { id: 'navigation', label: 'Navigation & Footer', icon: Compass },
  { id: 'pages', label: 'Pages & Services', icon: FileText },
  { id: 'blog', label: 'Blog Manager', icon: BookOpen },
  { id: 'gallery', label: 'Gallery Manager', icon: Images },
  { id: 'comparisons', label: 'Before & After', icon: SlidersHorizontal },
  { id: 'contact', label: 'Contact & Socials', icon: Phone },
  { id: 'seo', label: 'SEO & Sitemap', icon: Globe },
];

export function AdminPage() {
  const {
    cms,
    storageDescription,
    lastSaveError,
    lastSavedAt,
    adminSession,
    signInDemoAdmin,
    signOutDemoAdmin,
  } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTabId>('dashboard');
  const [reviewerName, setReviewerName] = useState('');

  const handleDemoSignIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    signInDemoAdmin(reviewerName);
  };

  if (!adminSession) {
    return (
      <>
        <SeoHead
          title="Admin CMS (Client Review Demo) | Royal Detail 100"
          description="Protected CMS administration preview for Royal Detail 100."
          path="/admin"
          noIndex
        />

        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
          <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Public Website</span>
              </Link>
              <ThemeSwitcher variant="dropdown" />
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center px-5 py-16">
            <div className="max-w-lg w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8 sm:p-10 space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Client Review Demonstration Mode</span>
                </div>
                <h1 className="text-3xl font-semibold text-[var(--text-primary)]">
                  {cms.siteSettings.businessName} CMS
                </h1>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Review the full content management interface without enabling paid backend
                  infrastructure yet. Edits made here persist only in your current browser’s local
                  storage and do not sync across devices.
                </p>
              </div>

              <div className="p-4 bg-[var(--warn-bg)] border border-[var(--warn-border)] text-xs text-[var(--warn-text)] leading-relaxed">
                <strong>Not a production authentication boundary:</strong> No hardcoded password or
                frontend secret is used. Once client approval is granted, this access gate connects
                to backend role-based authentication (e.g. Supabase Auth or Firebase Auth) with
                server-side database and storage policies.
              </div>

              <form onSubmit={handleDemoSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="demo-reviewer-name"
                    className="block text-xs text-[var(--text-muted)] mb-1.5"
                  >
                    Reviewer Name (optional, local session only)
                  </label>
                  <input
                    id="demo-reviewer-name"
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="e.g. Studio Owner"
                    className="w-full px-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  Enter Demo Admin Workspace
                </button>
              </form>
            </div>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Admin CMS (Client Review Demo) | Royal Detail 100"
        description="Royal Detail 100 CMS administration workspace."
        path="/admin"
        noIndex
      />

      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
        {/* Honest Demo Persistence Banner */}
        <div className="bg-[var(--warn-bg)] border-b border-[var(--warn-border)] px-5 py-2.5 text-xs text-[var(--warn-text)]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>{storageDescription}</span>
            </div>
            {lastSavedAt ? (
              <span className="tabular-nums opacity-85 whitespace-nowrap">
                Last saved locally: {new Date(lastSavedAt).toLocaleTimeString()}
              </span>
            ) : null}
          </div>
        </div>

        {/* Admin Top Bar */}
        <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="font-display text-xl sm:text-2xl font-semibold text-[var(--text-primary)] truncate"
              >
                {cms.siteSettings.businessName}
              </Link>
              <span className="hidden sm:inline text-xs text-[var(--text-muted)]">
                · Admin CMS ({adminSession.reviewerName})
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <ThemeSwitcher variant="dropdown" />
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] whitespace-nowrap"
              >
                <span>View Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={signOutDemoAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {lastSaveError ? (
          <div
            role="alert"
            className="bg-[var(--danger-bg)] border-b border-[var(--danger-border)] px-5 py-3 text-xs text-[var(--danger-text)]"
          >
            <div className="max-w-7xl mx-auto">{lastSaveError}</div>
          </div>
        ) : null}

        {/* Workspace Layout */}
        <div className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <nav
            aria-label="Admin CMS sections"
            className="lg:col-span-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-24"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active Workspace Content */}
          <main className="lg:col-span-9 min-w-0">
            {activeTab === 'dashboard' ? (
              <AdminDashboardSection onNavigateTab={setActiveTab} />
            ) : null}
            {activeTab === 'settings' ? <AdminSiteSettingsSection /> : null}
            {activeTab === 'navigation' ? <AdminNavigationSection /> : null}
            {activeTab === 'pages' ? <AdminPagesServicesSection /> : null}
            {activeTab === 'blog' ? <AdminBlogSection /> : null}
            {activeTab === 'gallery' ? <AdminGallerySection /> : null}
            {activeTab === 'comparisons' ? <AdminComparisonsSection /> : null}
            {activeTab === 'contact' ? <AdminContactSocialSection /> : null}
            {activeTab === 'seo' ? <AdminSeoSection /> : null}
          </main>
        </div>
      </div>
    </>
  );
}
