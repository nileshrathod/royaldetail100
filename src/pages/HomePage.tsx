import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MessageSquare, Phone } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  buildWhatsAppLink,
  normalizePhoneToTelHref,
  sanitizeSafeImageSrc,
  sanitizeSafeInternalRoute,
} from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { StudioImage } from '../components/StudioImage';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { FaqAccordion } from '../components/FaqAccordion';
import { QuoteCtaBand } from '../components/QuoteCtaBand';

const STUDIO_PRINCIPLES = [
  {
    number: '01',
    title: 'Inspection-Led Recommendations',
    body: 'Every finish responds differently to compounding, film adhesion, and coatings. We inspect paint depth, swirls, trim condition, and driving habits before recommending a scope.',
  },
  {
    number: '02',
    title: 'Preparation Before Protection',
    body: 'Clear PPF and ceramic coatings lock in whatever sits beneath them. Thorough decontamination and measured paint refinement come first so clarity matches longevity.',
  },
  {
    number: '03',
    title: 'Honest Technical Expectations',
    body: 'We explain clearly what each treatment can and cannot do — including why stone-chip defence belongs to PPF while chemical and UV protection belongs to ceramic coating.',
  },
  {
    number: '04',
    title: 'Cape Town Maintenance Guidance',
    body: 'Coastal salt air, harsh Western Cape sun, and highway gravel all wear automotive finishes. Every handover includes practical washing and care advice.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Initial Enquiry & Vehicle Details',
    detail:
      'Share your vehicle make, model, year, desired service, and photos via our enquiry form or WhatsApp.',
  },
  {
    step: '02',
    title: 'In-Person Paint & Panel Inspection',
    detail:
      'We inspect the paintwork, trim, and protection goals in person to confirm scope, film finishes, or correction stages.',
  },
  {
    step: '03',
    title: 'Methodical Studio Execution',
    detail:
      'Decontamination, correction, film application, wrapping, or coating is completed in a controlled workshop environment.',
  },
  {
    step: '04',
    title: 'Final Inspection & Aftercare Handover',
    detail:
      'Completed panels are reviewed under inspection lighting alongside straightforward wash and curing instructions.',
  },
];

export function HomePage() {
  const { cms } = useCms();
  const { homePage, contact } = cms;

  const publishedServices = [...cms.services]
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.order - b.order);

  const publishedComparisons = [...cms.comparisons]
    .filter((c) => c.status === 'published')
    .sort((a, b) => a.order - b.order)
    .slice(0, 2);

  const previewGallery = [...cms.galleryImages]
    .filter((img) => img.status === 'published')
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  const whatsappUrl = buildWhatsAppLink(contact.whatsappNumber, contact.defaultWhatsappMessage);
  const telHref = normalizePhoneToTelHref(contact.phoneDisplay);
  const overlayAlpha = Math.min(0.95, Math.max(0.45, (homePage.heroOverlayOpacity ?? 75) / 100));

  return (
    <>
      <SeoHead path="/" faqs={homePage.faqs} />

      {/* Full-Bleed Motorsport Studio Hero */}
      <section className="relative border-b border-[var(--border-hairline)] bg-[#0D0D0D]">
        <div className="relative min-h-[640px] lg:min-h-[760px] flex flex-col justify-between">
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={sanitizeSafeImageSrc(homePage.heroImage)}
              alt={homePage.heroImageAlt}
              width={1376}
              height={768}
              referrerPolicy="no-referrer"
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              style={{
                background: `linear-gradient(95deg, rgba(13,13,13,${Math.min(
                  0.96,
                  overlayAlpha + 0.16
                )}) 0%, rgba(13,13,13,${overlayAlpha}) 52%, rgba(13,13,13,${Math.max(
                  0.32,
                  overlayAlpha - 0.35
                )}) 100%)`,
              }}
              className="absolute inset-0"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-transparent to-[#0D0D0D]/40"
            />
          </div>

          <div className="relative max-w-7xl mx-auto w-full px-5 sm:px-8 pt-24 pb-16 lg:pt-32 lg:pb-20 my-auto">
            <div className="max-w-3xl space-y-7">
              <p className="text-xs sm:text-sm text-[#E3C487] font-medium tracking-wide">
                {homePage.heroKicker}
              </p>

              <h1 className="text-[clamp(2.65rem,5.4vw,4.75rem)] font-semibold leading-[1.02] tracking-tight text-[#F5F5F3]">
                {homePage.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#CECDC6] leading-relaxed max-w-xl">
                {homePage.heroSubtitle}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to={sanitizeSafeInternalRoute(homePage.heroPrimaryCtaPath || '/contact', '/contact')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-[#D1AD6A] text-[#0D0D0D] font-medium text-sm hover:bg-[#E3C487] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{homePage.heroPrimaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to={sanitizeSafeInternalRoute(homePage.heroSecondaryCtaPath || '/services', '/services')}
                  className="inline-flex items-center justify-center px-6 py-4 border border-[#F5F5F3]/25 text-[#F5F5F3] hover:border-[#D1AD6A] hover:text-[#E3C487] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  {homePage.heroSecondaryCtaLabel}
                </Link>
              </div>
            </div>
          </div>

          {/* Sleek Bottom Discipline Strip */}
          <div className="relative border-t border-white/10 bg-[#0D0D0D]/75 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {publishedServices.map((svc) => (
                <Link
                  key={svc.id}
                  to={svc.path}
                  className="group flex items-center justify-between gap-2 text-xs sm:text-sm text-[#CECDC6] hover:text-[#F5F5F3] transition-colors"
                >
                  <span className="truncate">
                    <span className="text-[#D1AD6A] tabular-nums mr-2">{svc.number}</span>
                    {svc.shortName}
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#D1AD6A] opacity-70 group-hover:opacity-100 shrink-0 transition-opacity"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Services Section — Architectural Editorial Rows + Studio Imagery */}
      <section id="services" className="py-20 lg:py-28 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                Detailing &amp; Protection Services
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[var(--text-primary)] leading-[1.08]">
                {homePage.servicesHeading}
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {homePage.servicesIntro}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Compare All Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {publishedServices.map((service) => (
              <article
                key={service.id}
                className="group py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
              >
                <div className="lg:col-span-4 overflow-hidden">
                  <Link to={service.path} className="block">
                    <StudioImage
                      src={service.image}
                      alt={service.imageAlt}
                      aspectClass="aspect-[16/10]"
                      className="border border-[var(--border-hairline)]"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>

                <div className="lg:col-span-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
                    <span className="tabular-nums text-[var(--accent)] font-medium">
                      {service.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{service.categoryLabel}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                    <Link
                      to={service.path}
                      className="hover:text-[var(--accent)] transition-colors"
                    >
                      {service.name}
                    </Link>
                  </h3>

                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                    {service.cardSummary}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end">
                  <Link
                    to={service.path}
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Before & After Comparisons Showcase */}
      {publishedComparisons.length > 0 ? (
        <section className="py-20 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                  Visual Proof
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                  {homePage.comparisonHeading}
                </h2>
                <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                  {homePage.comparisonIntro}
                </p>
              </div>
              <Link
                to="/comparisons"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View All Comparisons</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {publishedComparisons.map((item) => (
                <BeforeAfterSlider key={item.id} item={item} compact />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Studio Standards — Asymmetric Editorial Split */}
      <section className="py-20 lg:py-28 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                Studio Standards
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                {homePage.standardsHeading}
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {homePage.standardsIntro}
              </p>
              <div className="pt-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent)] underline underline-offset-8 decoration-[var(--accent)] transition-colors"
                >
                  <span>About Royal Detail 100</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
              {STUDIO_PRINCIPLES.map((item) => (
                <div key={item.number} className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-2 text-xs text-[var(--accent)] font-medium tabular-nums pt-1">
                    {item.number}
                  </div>
                  <div className="sm:col-span-10 space-y-1.5">
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Studio Process */}
      <section className="py-20 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
              How We Work
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              {homePage.processHeading}
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              {homePage.processIntro}
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROCESS_STEPS.map((item) => (
              <li
                key={item.step}
                className="pt-6 border-t border-[var(--border-strong)] space-y-3"
              >
                <span className="block text-xs text-[var(--accent)] font-medium tabular-nums">
                  {item.step}
                </span>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Gallery Preview Grid */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                Gallery &amp; Portfolio
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                Studio Finish Showcase
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Explore categorized detailing photography across paint correction, PPF, vinyl
                wraps, ceramic coating, and cabin care.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {previewGallery.map((img) => (
              <Link
                key={img.id}
                to="/gallery"
                className="group block bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors"
              >
                <StudioImage
                  src={img.imageUrl}
                  alt={img.altText}
                  aspectClass="aspect-[4/3]"
                  className="border-0"
                  imgClassName="group-hover:scale-[1.03]"
                />
                <div className="p-5 space-y-1">
                  <p className="text-xs text-[var(--text-muted)]">
                    {img.projectGroup} · {img.isDemoAsset ? 'Studio reference' : 'Client vehicle'}
                  </p>
                  <p className="text-base font-medium text-[var(--text-primary)]">{img.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 lg:py-28 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                Frequently Asked Questions
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                Practical Answers Before You Book
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Clear guidance on paint correction, PPF versus ceramic coating, turnaround times,
                and mobile or appointment bookings in Cape Town.
              </p>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={homePage.faqs} idPrefix="home-faq" />
            </div>
          </div>
        </div>
      </section>

      {/* Location & Direct Access — Clean Architectural Split */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10 border-t border-[var(--border-hairline)] items-start">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                Cape Town Studio &amp; Mobile Service
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
                {contact.suburb}, {contact.city}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-lg">
                {contact.addressConfirmed
                  ? `${contact.streetAddress} — ${contact.suburb}, ${contact.city}, ${contact.postalCode}, ${contact.country}.`
                  : `Serving ${contact.suburb}, ${contact.city} and surrounding Western Cape areas.`}
              </p>
              {contact.hoursConfirmed ? (
                <dl className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[var(--border-hairline)] text-sm">
                  {contact.schedule
                    .filter((row) => row.opens || row.displayHours)
                    .map((row) => (
                      <div key={row.id}>
                        <dt className="text-xs text-[var(--text-muted)]">{row.dayLabel}</dt>
                        <dd className="text-[var(--text-primary)] font-medium tabular-nums mt-0.5">
                          {row.displayHours}
                        </dd>
                      </div>
                    ))}
                </dl>
              ) : null}
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-[var(--border-hairline)] lg:pl-12 space-y-5">
              <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
                Direct Contact
              </p>
              <div className="space-y-3">
                {contact.phoneConfirmed && telHref ? (
                  <a
                    href={telHref}
                    className="flex items-center gap-3 text-xl sm:text-2xl font-display font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors tabular-nums"
                  >
                    <Phone className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    <span>{contact.phoneDisplay}</span>
                  </a>
                ) : null}

                {contact.emailConfirmed && contact.email ? (
                  <p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-base text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors break-all"
                    >
                      {contact.email}
                    </a>
                  </p>
                ) : null}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {contact.whatsappConfirmed && whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp Studio</span>
                  </a>
                ) : null}

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                >
                  <span>Start Online Enquiry</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <QuoteCtaBand
        heading="Book Your Detailing Appointment Today"
        description="Share your vehicle details and protection goals to prepare a direct WhatsApp or email quotation with Royal Detail 100."
      />
    </>
  );
}
