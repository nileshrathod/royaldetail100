import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageSquare } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { buildWhatsAppLink } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StudioImage } from '../components/StudioImage';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { FaqAccordion } from '../components/FaqAccordion';
import { QuoteCtaBand } from '../components/QuoteCtaBand';
import { NotFoundPage } from './NotFoundPage';

interface ServiceDetailPageProps {
  slug: string;
}

export function ServiceDetailPage({ slug }: ServiceDetailPageProps) {
  const { cms } = useCms();
  const service = cms.services.find((item) => item.slug === slug);

  if (!service || service.status === 'archived') {
    return <NotFoundPage />;
  }

  const otherServices = [...cms.services]
    .filter((item) => item.id !== service.id && item.status === 'published')
    .sort((a, b) => a.order - b.order);

  const matchingComparisons = [...cms.comparisons]
    .filter((c) => c.status === 'published' && c.serviceCategorySlug === service.slug)
    .sort((a, b) => a.order - b.order);

  const whatsappUrl = buildWhatsAppLink(cms.contact.whatsappNumber, service.whatsappPrefill);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: service.shortName, path: service.path },
  ];

  return (
    <>
      <SeoHead
        title={`${service.name} Cape Town | ${cms.siteSettings.businessName}`}
        description={service.cardSummary}
        path={service.path}
        ogImage={service.image}
        noIndex={service.status !== 'published'}
        breadcrumbs={breadcrumbs}
        serviceSchema={{
          name: service.name,
          description: service.cardSummary,
          path: service.path,
          serviceType: service.categoryLabel,
          image: service.image,
        }}
        faqs={service.faqs}
      />

      {service.status === 'draft' ? (
        <div className="bg-[var(--warn-bg)] border-b border-[var(--warn-border)] px-5 py-3 text-center text-xs text-[var(--warn-text)]">
          Draft Preview — this service is currently set to Draft in Admin CMS and excluded from the
          public sitemap.
        </div>
      ) : null}

      {/* Service Hero Split */}
      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
                <span className="tabular-nums">Service {service.number}</span>
                <span aria-hidden="true">·</span>
                <span>{service.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-muted)] font-normal">Cape Town</span>
              </div>

              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[var(--text-primary)]">
                {service.name}
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                {service.heroSummary}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  to={`/contact?service=${encodeURIComponent(service.name)}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                {cms.contact.whatsappConfirmed && whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent)] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                ) : (
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.name)}#direct-channels`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent)] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>WhatsApp &amp; Email Details</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <StudioImage
                src={service.image}
                alt={service.imageAlt}
                aspectClass="aspect-[4/3]"
                priority
                caption={service.imageCaption}
              />
            </div>
          </div>
        </div>
      </section>

      {/* What It Is & Who It Benefits */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Service Overview
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              What {service.shortName} Involves
            </h2>
            <div className="space-y-4 text-[15px] sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {service.whatItIs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Ideal Candidates
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              Who Benefits Most
            </h2>
            <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
              {service.whoItBenefits.map((benefit, idx) => (
                <div key={`${benefit.heading}-${idx}`} className="py-5 space-y-1.5">
                  <h3 className="font-sans text-base font-medium text-[var(--text-primary)]">
                    {benefit.heading}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {benefit.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Relevant Before & After Comparison(s) if linked to this service */}
      {matchingComparisons.length > 0 ? (
        <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                  Before &amp; After Preview
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
                  Visual Comparison for {service.shortName}
                </h2>
              </div>
              <Link
                to="/comparisons"
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap"
              >
                <span>All Comparisons</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div
              className={`grid grid-cols-1 ${
                matchingComparisons.length > 1 ? 'lg:grid-cols-2' : 'max-w-3xl'
              } gap-8`}
            >
              {matchingComparisons.map((cmp) => (
                <BeforeAfterSlider key={cmp.id} item={cmp} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Step-by-Step Studio Process */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Workshop Workflow
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              Our Studio Process
            </h2>
          </div>

          <ol className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {service.processSteps.map((step, idx) => (
              <li
                key={`${step.stepNumber}-${idx}`}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-2 text-xs text-[var(--accent)] font-medium tabular-nums pt-1">
                  Stage {step.stepNumber}
                </div>
                <div className="md:col-span-4">
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] leading-snug">
                    {step.title}
                  </h3>
                </div>
                <div className="md:col-span-6">
                  <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Maintenance & Quote Preparation */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">Aftercare</p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                Maintenance &amp; Ownership Considerations
              </h2>
            </div>
            <ul className="space-y-4">
              {service.maintenanceConsiderations.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed"
                >
                  <Check
                    className="w-4 h-4 text-[var(--accent)] mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-7 sm:p-9 space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                Quotation Guide
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                What Helps Prepare Your Quote
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Because pricing depends on vehicle size, panel geometry, and paint condition, we do
                not publish flat generic rates. Sharing the details below helps us advise accurately:
              </p>
            </div>

            <ul className="space-y-3 text-sm">
              {service.quoteChecklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-[var(--accent)]" aria-hidden="true">
                    —
                  </span>
                  <span className="text-[var(--text-secondary)]">{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                to={`/contact?service=${encodeURIComponent(service.name)}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
              >
                <span>Enquire About {service.shortName}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Service FAQs */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Common Questions
            </p>
            <h2 className="text-3xl font-semibold text-[var(--text-primary)] leading-tight">
              {service.shortName} FAQs
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={service.faqs} idPrefix={`faq-${service.id}`} />
          </div>
        </div>
      </section>

      {/* Related Services Internal Links */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-10 space-y-2">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Related Services
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              Complementary Vehicle Protection Disciplines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherServices.map((related) => (
              <Link
                key={related.id}
                to={related.path}
                className="group block p-6 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent)] transition-colors space-y-3"
              >
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="text-[var(--accent)] font-medium tabular-nums">
                    {related.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{related.categoryLabel}</span>
                </div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  {related.shortName}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {related.cardSummary}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] pt-1">
                  <span>View service details</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <QuoteCtaBand
        heading={`Plan your ${service.shortName.toLowerCase()} consultation`}
        description="Send your vehicle model, year, and finish goals to Royal Detail 100 for tailored advice and an inspection booking."
        servicePrefill={service.whatsappPrefill}
      />
    </>
  );
}
