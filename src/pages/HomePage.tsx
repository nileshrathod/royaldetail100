import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, MessageSquare, Phone } from 'lucide-react';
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

      {/* Hero Section — dark photographic backdrop with measured high-contrast scrim in both themes */}
      <section className="relative border-b border-[var(--border-hairline)] bg-[#0B0B0D]">
        <div className="relative min-h-[600px] lg:min-h-[680px] flex items-center">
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
                background: `linear-gradient(90deg, rgba(11,11,13,${Math.min(
                  0.96,
                  overlayAlpha + 0.18
                )}) 0%, rgba(11,11,13,${overlayAlpha}) 54%, rgba(11,11,13,${Math.max(
                  0.25,
                  overlayAlpha - 0.4
                )}) 100%)`,
              }}
              className="absolute inset-0"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-[#0B0B0D]/30"
            />
          </div>

          <div className="relative max-w-7xl mx-auto w-full px-5 sm:px-8 py-20 lg:py-28">
            <div className="max-w-2xl space-y-6">
              <p className="text-xs sm:text-sm text-[#DEC390] tracking-wide">
                {homePage.heroKicker}
              </p>

              <h1 className="text-[clamp(2.5rem,4.8vw,4.25rem)] font-semibold leading-[1.06] tracking-tight text-[#F4F3EF]">
                {homePage.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#D0CDC4] leading-relaxed max-w-xl">
                {homePage.heroSubtitle}
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Link
                  to={sanitizeSafeInternalRoute(homePage.heroPrimaryCtaPath || '/contact', '/contact')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#C9A96E] text-[#0B0B0D] font-medium text-sm hover:bg-[#DEC390] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{homePage.heroPrimaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to={sanitizeSafeInternalRoute(homePage.heroSecondaryCtaPath || '/services', '/services')}
                  className="inline-flex items-center justify-center px-5 py-3.5 border border-[#F4F3EF]/30 text-[#F4F3EF] hover:border-[#C9A96E] hover:text-[#DEC390] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  {homePage.heroSecondaryCtaLabel}
                </Link>
              </div>

              <div className="pt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#C7C4BB]">
                {publishedServices.map((svc, idx) => (
                  <span key={svc.id} className="inline-flex items-center gap-5">
                    {idx > 0 ? <span aria-hidden="true">·</span> : null}
                    <Link to={svc.path} className="hover:text-[#F4F3EF] transition-colors">
                      {svc.shortName}
                    </Link>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              Demonstration review preview — studio imagery and placeholder contact details remain
              clearly labelled until owner confirmation.
            </span>
            <Link
              to="/gallery"
              className="text-[var(--text-primary)] hover:text-[var(--accent)] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              View Gallery &amp; Transparency Policy
            </Link>
          </div>
        </div>
      </section>

      {/* Core Services Section */}
      <section id="services" className="py-20 lg:py-28 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                Core Disciplines
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--text-primary)] leading-tight">
                {homePage.servicesHeading}
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {homePage.servicesIntro}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Compare All Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {publishedServices.map((service) => (
              <article
                key={service.id}
                className="group bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col justify-between transition-colors hover:border-[var(--accent)]"
              >
                <div>
                  <Link to={service.path} className="block overflow-hidden">
                    <StudioImage
                      src={service.image}
                      alt={service.imageAlt}
                      aspectClass="aspect-[4/3]"
                      className="border-0"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="p-6 sm:p-8 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="tabular-nums text-[var(--accent)] font-medium">
                        {service.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Illustrative studio visual</span>
                    </div>

                    <h3 className="text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)] leading-snug">
                      <Link
                        to={service.path}
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        {service.name}
                      </Link>
                    </h3>

                    <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                      {service.cardSummary}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-8 pb-7 pt-2">
                  <Link
                    to={service.path}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
                  >
                    <span>Explore {service.shortName}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
                <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                  Visual Transformation Preview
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
                className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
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

      {/* Real Workshop Standards */}
      <section className="py-20 lg:py-28 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                Workshop Standards
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                {homePage.standardsHeading}
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {homePage.standardsIntro}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent)] underline underline-offset-8 decoration-[var(--accent)] transition-colors"
                >
                  <span>Read more about our approach</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
              {STUDIO_PRINCIPLES.map((item) => (
                <div key={item.number} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-2 text-xs text-[var(--accent)] font-medium tabular-nums pt-1">
                    {item.number}.
                  </div>
                  <div className="sm:col-span-10 space-y-1.5">
                    <h3 className="font-sans text-base font-medium text-[var(--text-primary)]">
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
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">How We Work</p>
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
                className="pt-6 border-t border-[var(--border-hairline)] space-y-3"
              >
                <span className="block text-xs text-[var(--accent)] font-medium tabular-nums">
                  Step {item.step}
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
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                Gallery &amp; Portfolio
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                Multi-Category Studio Showcase
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Explore categorized demonstration photography across detailing, paint correction,
                PPF, vinyl wraps, ceramic coating, and cabin &amp; wheel care.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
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
                    {img.isDemoAsset ? 'Demonstration image' : 'Studio project'} ·{' '}
                    {img.projectGroup}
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
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                Frequently Asked Questions
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                Practical Answers Before You Book
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Straightforward information on quoting, paint preparation, PPF versus ceramic
                coating, and studio location confirmation.
              </p>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={homePage.faqs} idPrefix="home-faq" />
            </div>
          </div>
        </div>
      </section>

      {/* Location & Direct Access */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-7 sm:p-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Service Area &amp; Hours</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                {contact.suburb}, {contact.city} &amp; Surrounding Areas
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {contact.addressConfirmed
                  ? `${contact.streetAddress} — ${contact.suburb}, ${contact.city}, ${contact.postalCode}, ${contact.country}.`
                  : `Public directory information places ${cms.siteSettings.businessName} in ${contact.suburb}, ${contact.city}, ${contact.country}.`}
              </p>
              {contact.hoursConfirmed ? (
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)] border-t border-[var(--border-hairline)]">
                  {contact.schedule
                    .filter((row) => row.opens || row.displayHours)
                    .map((row) => (
                      <div key={row.id} className="flex items-center justify-between sm:block gap-2">
                        <span className="text-[var(--text-muted)] block text-xs">{row.dayLabel}</span>
                        <span className="text-[var(--text-primary)] font-medium">
                          {row.displayHours}
                        </span>
                      </div>
                    ))}
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-5 space-y-4 lg:border-l lg:border-[var(--border-hairline)] lg:pl-8">
              <p className="text-xs text-[var(--text-muted)]">Direct Enquiry Channels</p>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Phone
                    className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs text-[var(--text-muted)]">Call Us</span>
                    {contact.phoneConfirmed && telHref ? (
                      <a
                        href={telHref}
                        className="text-[var(--text-primary)] font-medium hover:text-[var(--accent)]"
                      >
                        {contact.phoneDisplay}
                      </a>
                    ) : (
                      <span className="text-[var(--text-secondary)]">{contact.phoneDisplay}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageSquare
                    className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs text-[var(--text-muted)]">WhatsApp</span>
                    {contact.whatsappConfirmed && whatsappUrl ? (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--text-primary)] font-medium hover:text-[var(--accent)]"
                      >
                        {contact.whatsappDisplay || contact.whatsappNumber}
                      </a>
                    ) : (
                      <span className="text-[var(--text-secondary)]">
                        {contact.whatsappDisplay}
                      </span>
                    )}
                  </div>
                </div>

                {contact.emailConfirmed && contact.email ? (
                  <div className="pt-1 text-xs text-[var(--text-muted)]">
                    Email:{' '}
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-[var(--text-primary)] hover:text-[var(--accent)] break-all"
                    >
                      {contact.email}
                    </a>
                  </div>
                ) : null}
              </div>

              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                >
                  <span>Go to Contact &amp; Location Page</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <QuoteCtaBand
        heading="Ready to discuss protection or paintwork restoration?"
        description="Share your vehicle details and goals to prepare a direct WhatsApp or email quote enquiry for Royal Detail 100."
      />
    </>
  );
}
