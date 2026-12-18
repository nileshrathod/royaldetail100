import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import {
  buildMailtoLink,
  buildWhatsAppLink,
  normalizePhoneToTelHref,
  sanitizeSafeImageSrc,
} from '../utils/formatters';
import { SocialLinksRow } from './SocialLinksRow';

export function Footer() {
  const { cms } = useCms();
  const { siteSettings, contact } = cms;
  const year = new Date().getFullYear();
  const safeLogoUrl = sanitizeSafeImageSrc(siteSettings.logoUrl || '');

  const publishedServices = [...cms.services]
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.order - b.order);

  const visibleFooterItems = [...cms.navigation.footerStudioItems]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const telHref = normalizePhoneToTelHref(contact.phoneDisplay);
  const whatsappUrl = buildWhatsAppLink(contact.whatsappNumber, contact.defaultWhatsappMessage);
  const mailtoUrl = buildMailtoLink(
    contact.email,
    `Vehicle Quote Enquiry — ${siteSettings.businessName}`,
    `Hello ${siteSettings.businessName},\n\nI would like to enquire about:\n- Service:\n- Vehicle make/model/year:\n- Notes:\n`
  );

  return (
    <footer className="bg-[var(--bg-footer)] border-t border-[var(--border-hairline)] text-[var(--text-secondary)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        {/* Bold Architectural Studio Brand Statement */}
        <div className="pb-12 mb-12 border-b border-[var(--border-hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4">
            <Link
              to="/"
              aria-label={`${siteSettings.businessName} — Home`}
              className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              {safeLogoUrl ? (
                <img
                  src={safeLogoUrl}
                  alt={siteSettings.businessName}
                  width={855}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  className="block h-10 sm:h-12 w-auto max-w-[225px] object-contain"
                />
              ) : (
                <span className="font-display text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                  {siteSettings.businessName}
                </span>
              )}
            </Link>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] tracking-tight">
              Experience the Power of Precision
            </p>
          </div>

          <SocialLinksRow placement="footer" compact />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand Summary & Location */}
          <div className="lg:col-span-4 space-y-4">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] max-w-sm">
              {siteSettings.footerDescription}
            </p>
            <div className="pt-2 text-xs text-[var(--text-muted)] space-y-1">
              <p>
                {contact.suburb}, {contact.city} &amp; Surrounding Areas
                {contact.postalCode ? ` · ${contact.postalCode}` : ''}
              </p>
              {contact.hoursConfirmed ? (
                <p>
                  {contact.schedule
                    .filter((row) => row.opens && row.closes)
                    .map(
                      (row) =>
                        `${row.dayLabel
                          .replace('Monday – Friday', 'Mon – Fri')
                          .replace('Saturday', 'Sat')}: ${row.displayHours}`
                    )
                    .join(' · ')}
                </p>
              ) : (
                <p>Exact street address &amp; trading hours pending owner confirmation.</p>
              )}
            </div>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-4">
              Services
            </h2>
            <ul className="space-y-2.5 text-sm">
              {publishedServices.map((service) => (
                <li key={service.id}>
                  <Link
                    to={service.path}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {service.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-4">
              Studio
            </h2>
            <ul className="space-y-2.5 text-sm">
              {visibleFooterItems.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Enquiries */}
          <div className="lg:col-span-3 space-y-3 text-sm">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-4">
              Enquiries
            </h2>
            <div className="space-y-2.5">
              <div>
                <span className="block text-xs text-[var(--text-muted)]">Telephone</span>
                {contact.phoneConfirmed && telHref ? (
                  <a
                    href={telHref}
                    className="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors tabular-nums"
                  >
                    {contact.phoneDisplay}
                  </a>
                ) : (
                  <span className="text-xs text-[var(--text-secondary)]">
                    {contact.phoneDisplay}
                  </span>
                )}
              </div>

              <div>
                <span className="block text-xs text-[var(--text-muted)]">WhatsApp</span>
                {contact.whatsappConfirmed && whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                  >
                    Message on WhatsApp ({contact.whatsappDisplay || contact.whatsappNumber})
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {contact.whatsappDisplay} — use enquiry page
                  </Link>
                )}
              </div>

              <div>
                <span className="block text-xs text-[var(--text-muted)]">Email</span>
                {contact.emailConfirmed && mailtoUrl ? (
                  <a
                    href={mailtoUrl}
                    className="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors break-all"
                  >
                    {contact.email}
                  </a>
                ) : (
                  <span className="text-xs text-[var(--text-secondary)]">
                    [Pending owner confirmation — placeholder: {contact.email}]
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p>
            © {year} {siteSettings.copyrightText}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>www.royaldetail100.co.za</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/privacy-policy"
              className="hover:text-[var(--text-primary)] underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/admin"
              className="hover:text-[var(--text-primary)] underline underline-offset-4"
            >
              Admin CMS (Demo)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
