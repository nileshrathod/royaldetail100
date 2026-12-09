import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found | Royal Detail 100"
        description="The page you requested could not be found on Royal Detail 100."
        path="/404"
        noIndex
      />

      <section className="py-24 lg:py-32">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6">
          <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
            404 · Page Not Found
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-[var(--text-primary)] leading-tight">
            We couldn’t find that page.
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            The link may have moved or the URL may contain a typing error. You can return to the
            home page, browse our four detailing and protection services, or contact us directly.
          </p>
          <div className="pt-3 flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm hover:bg-[var(--accent-hover)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
            >
              Browse Services
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
