import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StudioImage } from '../components/StudioImage';
import { QuoteCtaBand } from '../components/QuoteCtaBand';

const COMPARISON_MATRIX = [
  {
    service: 'Detailing & Paint Correction',
    primaryRole: 'Restores clarity, removes wash swirls and surface haze',
    stoneChipProtection: 'None (restores clear coat only)',
    uvAndChemical: 'Requires sealant, coating, or film after correction',
    idealPairing: 'Best completed prior to PPF or Ceramic Coating',
  },
  {
    service: 'Paint Protection Film (PPF)',
    primaryRole: 'Physical urethane shield against stone chips & road debris',
    stoneChipProtection: 'High (sacrificial impact-absorbing film)',
    uvAndChemical: 'Strong topcoat protection against bugs & road grime',
    idealPairing: 'Front-end or full-body, often paired with ceramic coating',
  },
  {
    service: 'Vinyl Wraps & Colour Changes',
    primaryRole: 'Reversible exterior colour transformation & de-chroming',
    stoneChipProtection: 'Light surface scuff barrier only (thinner than PPF)',
    uvAndChemical: 'Protects factory paint underneath; hand-wash care advised',
    idealPairing: 'Combine with trim blackouts or wrap-safe sealants',
  },
  {
    service: 'Ceramic Coating',
    primaryRole: 'Hydrophobic gloss, UV resistance & simpler routine washes',
    stoneChipProtection: 'None (liquid chemical layer, not impact film)',
    uvAndChemical: 'High chemical, coastal salt & UV resistance',
    idealPairing: 'Applied over corrected paintwork, wheels, glass, or PPF',
  },
];

export function ServicesOverviewPage() {
  const { cms } = useCms();
  const publishedServices = [...cms.services]
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.order - b.order);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
  ];

  return (
    <>
      <SeoHead path="/services" breadcrumbs={breadcrumbs} />

      <section className="py-12 lg:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="max-w-3xl space-y-5">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              All Services · Cape Town
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] text-[var(--text-primary)]">
              Automotive Detailing &amp; Vehicle Protection Services
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Every discipline addresses a distinct automotive surface requirement. Explore each
              dedicated service guide below or compare how correction, PPF, vinyl wraps, and ceramic
              coatings work together.
            </p>
          </div>
        </div>
      </section>

      {/* Detailed Service Directory */}
      <section className="py-16 lg:py-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          {publishedServices.map((service, index) => (
            <article
              key={service.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 sm:p-8"
            >
              <div className={`lg:col-span-5 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                <Link to={service.path} className="block h-full">
                  <StudioImage
                    src={service.image}
                    alt={service.imageAlt}
                    aspectClass="aspect-[4/3] lg:h-full"
                    caption={service.imageCaption}
                  />
                </Link>
              </div>

              <div
                className={`lg:col-span-7 flex flex-col justify-center space-y-4 ${
                  index % 2 === 1 ? 'lg:order-1' : ''
                }`}
              >
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="text-[var(--accent)] font-medium tabular-nums">
                    {service.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{service.categoryLabel}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                  <Link to={service.path} className="hover:text-[var(--accent)] transition-colors">
                    {service.name}
                  </Link>
                </h2>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {service.heroSummary}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    to={service.path}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                  >
                    <span>Read Full Service Guide</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.name)}`}
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-hairline)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap"
                  >
                    <span>Request Quote</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Honest Comparison Table */}
      <section className="py-16 lg:py-24 bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10 space-y-3">
            <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
              Choosing the Right Treatment
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              How Each Protection Discipline Compares
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              A plain-English summary of what each service is built to accomplish so you can plan an
              effective combination for your vehicle.
            </p>
          </div>

          <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
                  <th className="py-4 px-5 font-medium">Service</th>
                  <th className="py-4 px-5 font-medium">Primary Purpose</th>
                  <th className="py-4 px-5 font-medium">Stone-Chip Defence</th>
                  <th className="py-4 px-5 font-medium">UV &amp; Chemical Care</th>
                  <th className="py-4 px-5 font-medium">Common Pairing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                {COMPARISON_MATRIX.map((row) => (
                  <tr key={row.service} className="align-top">
                    <td className="py-4 px-5 font-medium text-[var(--text-primary)]">
                      {row.service}
                    </td>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{row.primaryRole}</td>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">
                      {row.stoneChipProtection}
                    </td>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{row.uvAndChemical}</td>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{row.idealPairing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <QuoteCtaBand
        heading="Unsure which combination fits your vehicle?"
        description="Tell us how you drive and park in Cape Town — Royal Detail 100 will recommend a practical scope after inspecting your paintwork."
      />
    </>
  );
}
