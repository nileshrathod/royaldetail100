import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Phone } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { buildWhatsAppLink, normalizePhoneToTelHref } from '../utils/formatters';

interface QuoteCtaBandProps {
  heading: string;
  description: string;
  servicePrefill?: string;
}

export function QuoteCtaBand({ heading, description, servicePrefill }: QuoteCtaBandProps) {
  const { cms } = useCms();
  const { contact } = cms;

  const message = servicePrefill || contact.defaultWhatsappMessage;
  const whatsappUrl = buildWhatsAppLink(contact.whatsappNumber, message);
  const telHref = normalizePhoneToTelHref(contact.phoneDisplay);

  return (
    <section className="py-20 lg:py-28 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs sm:text-sm text-[var(--accent)] font-medium tracking-wide">
              Tailored Vehicle Inspection &amp; Quotation
            </p>
            <h2 className="text-[clamp(2rem,3.8vw,3.25rem)] font-semibold text-[var(--text-primary)] leading-[1.08]">
              {heading}
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              {description}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3.5">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{contact.quoteCtaLabel || 'Request a Quote'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            {contact.whatsappConfirmed && whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            ) : contact.phoneConfirmed && telHref ? (
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Call Studio</span>
              </a>
            ) : (
              <Link
                to="/contact#direct-channels"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Direct Contact Options</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
