import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function PrivacyPolicyPage() {
  const { cms } = useCms();
  const { privacyPage, contact, siteSettings } = cms;

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Privacy Policy', path: '/privacy-policy' },
  ];

  return (
    <>
      <SeoHead path="/privacy-policy" breadcrumbs={breadcrumbs} />

      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <p className="text-xs text-[var(--accent)] font-medium tracking-wide mb-3">
            POPIA Transparency &amp; Data Handling
          </p>
          <h1 className="text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-tight text-[var(--text-primary)]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-[var(--text-muted)]">{privacyPage.effectiveNotice}</p>
        </div>
      </section>

      <article className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10 text-[15px] sm:text-base text-[var(--text-secondary)] leading-relaxed">
          {privacyPage.sections.map((sec) => (
            <section key={sec.id} className="space-y-3">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">{sec.heading}</h2>
              <p>{sec.body}</p>
            </section>
          ))}

          <section className="space-y-3 pt-6 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
              Privacy Contact &amp; Information Officer
            </h2>
            <p>
              For POPIA access, correction, or deletion enquiries regarding direct communications
              with {siteSettings.businessName}, please use the confirmed details published on our{' '}
              <Link
                to="/contact"
                className="text-[var(--accent)] font-medium underline underline-offset-4"
              >
                Contact &amp; Location page
              </Link>
              .
            </p>
            {!contact.emailConfirmed || !contact.phoneConfirmed ? (
              <p className="text-xs text-[var(--text-muted)]">
                Pre-launch note: Official Information Officer email and telephone details remain
                placeholders until confirmed by the owner before production launch.
              </p>
            ) : null}
          </section>
        </div>
      </article>
    </>
  );
}
