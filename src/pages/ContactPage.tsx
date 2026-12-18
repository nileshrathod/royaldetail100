import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, MessageSquare } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  buildMailtoLink,
  buildWhatsAppLink,
  getLocationSummaryFromContact,
  normalizePhoneToTelHref,
  validateSafeExternalUrl,
} from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EnquiryForm } from '../components/EnquiryForm';
import { SocialLinksRow } from '../components/SocialLinksRow';

export function ContactPage() {
  const { cms } = useCms();
  const { contact, siteSettings } = cms;
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || undefined;

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ];

  const telHref = normalizePhoneToTelHref(contact.phoneDisplay);
  const whatsappDirectUrl = buildWhatsAppLink(
    contact.whatsappNumber,
    preselectedService
      ? `Hello ${siteSettings.businessName}, I would like to request a quote for ${preselectedService}.`
      : contact.defaultWhatsappMessage
  );
  const emailDirectUrl = buildMailtoLink(
    contact.email,
    preselectedService
      ? `Quote Enquiry: ${preselectedService} — ${siteSettings.businessName}`
      : `Vehicle Quote Enquiry — ${siteSettings.businessName}`,
    `Hello ${siteSettings.businessName},\n\nI would like to request a quote for my vehicle:\n- Make / Model / Year:\n- Service of interest:\n- Notes:\n`
  );

  const hasValidMapsUrl =
    contact.addressConfirmed &&
    Boolean(contact.googleMapsDirectionsUrl.trim()) &&
    validateSafeExternalUrl(contact.googleMapsDirectionsUrl).valid;

  return (
    <>
      <SeoHead path="/contact" breadcrumbs={breadcrumbs} />

      {/* Monumental Editorial Contact Hero */}
      <section className="pt-14 pb-12 lg:pt-24 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="max-w-4xl space-y-6 pt-2">
            <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
              Contact · {contact.suburb}, {contact.city}
            </p>
            <h1 className="text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[1.03] tracking-tight text-[var(--text-primary)]">
              Let’s Connect and Get Started
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              {contact.contactPageIntro}
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Numbered Conversational Form (left) + Architectural Studio Details (right) */}
      <section className="pb-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Numbered 01–05 Enquiry Form */}
          <div className="lg:col-span-8">
            <EnquiryForm defaultService={preselectedService} />
          </div>

          {/* Architectural Right-Hand Studio Info Column */}
          <aside
            id="direct-channels"
            className="lg:col-span-4 lg:sticky lg:top-28 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]"
          >
            {/* Contact Us */}
            <div className="py-8 space-y-5">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Contact us
              </h2>

              <div className="space-y-3 text-base">
                {contact.phoneConfirmed && telHref ? (
                  <div>
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-2 text-[var(--text-primary)] hover:text-[var(--accent)] font-medium transition-colors tabular-nums"
                    >
                      <span>{contact.phoneDisplay}</span>
                      <ArrowUpRight className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)]">{contact.phoneDisplay}</p>
                )}

                {contact.emailConfirmed && emailDirectUrl ? (
                  <div>
                    <a
                      href={emailDirectUrl}
                      className="inline-block text-sm sm:text-base text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors break-all"
                    >
                      {contact.email}
                    </a>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)]">{contact.email}</p>
                )}
              </div>

              {contact.whatsappConfirmed && whatsappDirectUrl ? (
                <div className="pt-1">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-5 py-3 border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              ) : null}
            </div>

            {/* Locations / Service Area */}
            <div className="py-8 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Location
              </h2>
              <p className="text-base font-medium text-[var(--text-primary)]">
                {contact.city}
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {getLocationSummaryFromContact(contact)}
              </p>
              {contact.serviceAreaConfirmed && contact.confirmedAreas.length > 0 ? (
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {contact.confirmedAreas.join(' · ')}
                </p>
              ) : null}

              {hasValidMapsUrl ? (
                <div className="pt-2">
                  <a
                    href={contact.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
                  >
                    <span>Open Directions in Google Maps</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : null}
            </div>

            {/* Trading Hours */}
            <div className="py-8 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Trading hours
              </h2>

              <dl className="space-y-2.5 text-sm">
                {contact.schedule.map((row) => (
                  <div key={row.id} className="flex items-baseline justify-between gap-4">
                    <dt className="text-[var(--text-secondary)]">{row.dayLabel}</dt>
                    <dd className="text-[var(--text-primary)] font-medium tabular-nums text-right">
                      {row.displayHours}
                    </dd>
                  </div>
                ))}
              </dl>

              {contact.hoursNotice ? (
                <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                  {contact.hoursNotice}
                </p>
              ) : null}
            </div>

            {/* Social Channels */}
            <div className="py-8">
              <SocialLinksRow placement="contact" />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
