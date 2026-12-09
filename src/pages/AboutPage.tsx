import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StudioImage } from '../components/StudioImage';
import { QuoteCtaBand } from '../components/QuoteCtaBand';

export function AboutPage() {
  const { cms } = useCms();
  const { aboutPage } = cms;
  const publishedServices = [...cms.services]
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.order - b.order);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ];

  return (
    <>
      <SeoHead path="/about" breadcrumbs={breadcrumbs} />

      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                {aboutPage.kicker}
              </p>
              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] text-[var(--text-primary)]">
                {aboutPage.heading}
              </h1>
              {aboutPage.introParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed'
                      : 'text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed'
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <StudioImage
                src={aboutPage.heroImage}
                alt="Demonstration studio photograph of a dark automotive detailing bay with linear inspection lights"
                aspectClass="aspect-[16/9]"
                priority
                caption={aboutPage.heroImageCaption}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Studio Approach */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              How We Approach Every Vehicle
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              Three Working Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {aboutPage.pillars.map((pillar) => (
              <div
                key={pillar.number}
                className="pt-6 border-t border-[var(--border-hairline)] space-y-3"
              >
                <span className="block text-xs text-[var(--accent)] font-medium tabular-nums">
                  {pillar.number}.
                </span>
                <h3 className="text-2xl font-semibold text-[var(--text-primary)]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Focus Areas */}
      <section className="py-20 lg:py-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Four Specialist Disciplines
            </p>
            <h2 className="text-3xl font-semibold text-[var(--text-primary)] leading-tight">
              Focused Expertise Without Unnecessary Distractions
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Keeping our scope strictly centred on paint restoration, physical film protection,
              vinyl styling, and ceramic coatings ensures each discipline receives dedicated
              attention.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {publishedServices.map((service) => (
              <div key={service.id} className="py-5 flex items-center justify-between gap-6">
                <div className="space-y-1">
                  <h3 className="font-sans text-base font-medium text-[var(--text-primary)]">
                    {service.number}. {service.name}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">{service.categoryLabel}</p>
                </div>
                <Link
                  to={service.path}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap shrink-0"
                >
                  <span>View</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Pre-Publication Verification Notice */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-7 sm:p-10 space-y-4 max-w-4xl">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Pre-Publication Verification Notice
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {aboutPage.verificationNoticeHeading}
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
              {aboutPage.verificationNoticeBody}
            </p>
          </div>
        </div>
      </section>

      <QuoteCtaBand
        heading="Speak directly with Royal Detail 100"
        description="Have a specific vehicle or protection question? Prepare an enquiry via our Contact page."
      />
    </>
  );
}
