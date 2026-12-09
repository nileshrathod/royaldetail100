import { useSearchParams } from 'react-router-dom';
import { Clock, ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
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
    { name: 'Contact & Location', path: '/contact' },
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

      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="max-w-3xl space-y-5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Enquiries &amp; Studio Location
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] text-[var(--text-primary)]">
              {contact.contactPageHeading}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {contact.contactPageIntro}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Accessible Quote Enquiry Builder */}
          <div className="lg:col-span-7">
            <EnquiryForm defaultService={preselectedService} />
          </div>

          {/* Direct Contact Channels, Social, Location & Hours */}
          <aside id="direct-channels" className="lg:col-span-5 space-y-8">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                  Direct Contact Channels
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Call, WhatsApp, or email Royal Detail 100 directly for quotes and bookings.
                </p>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                {/* Phone */}
                <div className="py-5 flex items-start gap-4">
                  <Phone
                    className="w-4 h-4 text-[var(--accent)] mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1.5 flex-1">
                    <p className="text-xs text-[var(--text-muted)]">Telephone (Click-to-Call)</p>
                    {contact.phoneConfirmed && telHref ? (
                      <a
                        href={telHref}
                        className="inline-block text-base font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                      >
                        {contact.phoneDisplay}
                      </a>
                    ) : (
                      <>
                        <p className="text-sm text-[var(--text-primary)]">{contact.phoneDisplay}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Click-to-call activates once the owner confirms the live telephone number.
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="py-5 flex items-start gap-4">
                  <MessageSquare
                    className="w-4 h-4 text-[var(--accent)] mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-2 flex-1">
                    <p className="text-xs text-[var(--text-muted)]">WhatsApp Enquiry</p>
                    {contact.whatsappConfirmed && whatsappDirectUrl ? (
                      <>
                        <p className="text-sm text-[var(--text-primary)]">
                          {contact.whatsappDisplay || contact.whatsappNumber}
                        </p>
                        <a
                          href={whatsappDirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium hover:bg-[var(--accent-hover)] transition-colors"
                        >
                          <span>Start Prefilled WhatsApp Chat</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-[var(--text-primary)]">
                          {contact.whatsappDisplay}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Prefilled WhatsApp messaging activates once the owner confirms the live
                          WhatsApp number.
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div className="py-5 flex items-start gap-4">
                  <Mail className="w-4 h-4 text-[var(--accent)] mt-1 shrink-0" aria-hidden="true" />
                  <div className="space-y-1.5 flex-1">
                    <p className="text-xs text-[var(--text-muted)]">Email</p>
                    {contact.emailConfirmed && emailDirectUrl ? (
                      <a
                        href={emailDirectUrl}
                        className="inline-block text-base font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors break-all"
                      >
                        {contact.email}
                      </a>
                    ) : (
                      <>
                        <p className="text-sm text-[var(--text-primary)]">
                          Placeholder: {contact.email}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Awaiting owner confirmation of the official business email address.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <SocialLinksRow placement="contact" />
            </div>

            {/* Studio Location & Map Gating */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[var(--accent)] mt-1 shrink-0" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                    Studio Location
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {getLocationSummaryFromContact(contact)}
                  </p>
                </div>
              </div>

              {contact.serviceAreaConfirmed && contact.confirmedAreas.length > 0 ? (
                <div className="text-xs text-[var(--text-muted)]">
                  Confirmed service area:{' '}
                  <span className="text-[var(--text-secondary)]">
                    {contact.confirmedAreas.join(' · ')}
                  </span>
                </div>
              ) : null}

              {hasValidMapsUrl ? (
                <a
                  href={contact.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--accent)] text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-sm font-medium transition-colors"
                >
                  <span>Open Directions in Google Maps</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : contact.addressConfirmed ? (
                <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  <p className="font-medium text-[var(--text-primary)]">
                    We Come To You — Mobile Detailing Across Cape Town
                  </p>
                  <p>
                    Serving {contact.suburb}, {contact.city} &amp; surrounding areas (
                    {contact.postalCode}). No need to drop your vehicle off — our team arrives at
                    your home, office, or marina by appointment.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                  <p className="font-medium text-[var(--text-primary)]">
                    Map &amp; Directions Pending Address Verification
                  </p>
                  <p>
                    Public directory records list {siteSettings.businessName} in {contact.suburb},{' '}
                    {contact.city}. An interactive map pin and turn-by-turn directions link remain
                    withheld until the exact street address is confirmed directly with the owner.
                  </p>
                </div>
              )}

              {/* Hours */}
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                  <Clock className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Trading Hours</span>
                </div>

                {!contact.hoursConfirmed ? (
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {contact.hoursNotice}
                  </p>
                ) : null}

                <dl className="divide-y divide-[var(--border-hairline)] text-sm">
                  {contact.schedule.map((row) => (
                    <div
                      key={row.id}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <dt className="text-[var(--text-secondary)]">{row.dayLabel}</dt>
                      <dd className="text-[var(--text-primary)] tabular-nums text-right text-xs sm:text-sm">
                        {row.displayHours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
