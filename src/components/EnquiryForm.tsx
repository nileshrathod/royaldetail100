import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, Copy, Mail, MessageSquare } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { buildMailtoLink, buildWhatsAppLink } from '../utils/formatters';

interface FormValues {
  fullName: string;
  contactMethod: 'whatsapp' | 'email';
  phone: string;
  email: string;
  vehicle: string;
  service: string;
  notes: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface PreparedEnquiry {
  summaryText: string;
  whatsappUrl: string;
  mailtoUrl: string;
  preferredChannel: 'whatsapp' | 'email';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{7,18}$/;

const UNDERLINE_FIELD_CLASS =
  'w-full bg-transparent border-0 border-b border-[var(--border-strong)] py-4 px-0 text-base sm:text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors';

export function EnquiryForm({ defaultService }: { defaultService?: string }) {
  const { cms } = useCms();
  const { contact, siteSettings } = cms;
  const publishedServices = cms.services.filter((s) => s.status === 'published');
  const fallbackService = publishedServices[0]?.name ?? 'Automotive Detailing & Paint Correction';

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    contactMethod: 'whatsapp',
    phone: '',
    email: '',
    vehicle: '',
    service: defaultService || fallbackService,
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [prepared, setPrepared] = useState<PreparedEnquiry | null>(null);
  const [copied, setCopied] = useState(false);

  function validate(current: FormValues): FormErrors {
    const nextErrors: FormErrors = {};
    if (!current.fullName.trim() || current.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const hasPhone = current.phone.trim().length > 0;
    const hasEmail = current.email.trim().length > 0;

    if (!hasPhone && !hasEmail) {
      nextErrors.phone = 'Please provide a phone/WhatsApp number or an email address.';
      nextErrors.email = 'Please provide an email address or a phone/WhatsApp number.';
    } else {
      if (hasPhone && !PHONE_REGEX.test(current.phone.trim())) {
        nextErrors.phone = 'Please enter a valid telephone or WhatsApp number.';
      }
      if (hasEmail && !EMAIL_REGEX.test(current.email.trim())) {
        nextErrors.email = 'Please enter a valid email address.';
      }
    }

    if (!current.vehicle.trim() || current.vehicle.trim().length < 3) {
      nextErrors.vehicle = 'Please include your vehicle make, model, and year.';
    }

    if (!current.notes.trim() || current.notes.trim().length < 10) {
      nextErrors.notes =
        'Please share a brief note on your paint condition or what you would like done (at least 10 characters).';
    }

    return nextErrors;
  }

  function handleChange<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setPrepared(null);
      return;
    }

    setErrors({});
    const lines = [
      `Quote Enquiry — ${siteSettings.businessName}`,
      `Name: ${values.fullName.trim()}`,
      values.phone.trim() ? `Phone / WhatsApp: ${values.phone.trim()}` : null,
      values.email.trim() ? `Email: ${values.email.trim()}` : null,
      `Vehicle: ${values.vehicle.trim()}`,
      `Service of Interest: ${values.service}`,
      `Preferred Reply Channel: ${values.contactMethod === 'whatsapp' ? 'WhatsApp' : 'Email'}`,
      `Details: ${values.notes.trim()}`,
    ].filter(Boolean) as string[];

    const summaryText = lines.join('\n');
    const whatsappUrl = contact.whatsappNumber
      ? buildWhatsAppLink(contact.whatsappNumber, summaryText)
      : '';
    const mailtoUrl = buildMailtoLink(
      contact.email,
      `Quote Enquiry: ${values.service} (${values.vehicle.trim()})`,
      summaryText
    );

    setPrepared({
      summaryText,
      whatsappUrl,
      mailtoUrl,
      preferredChannel: values.contactMethod,
    });
    setCopied(false);
  }

  async function handleCopySummary() {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(prepared.summaryText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const errorCount = Object.keys(errors).length;

  return (
    <div>
      {errorCount > 0 ? (
        <div
          role="alert"
          className="mb-10 p-4 border border-[var(--danger-border)] bg-[var(--danger-bg)] text-sm text-[var(--danger-text)] flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-medium">
            Please review {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
          </p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
        {/* 01 — Full Name */}
        <div className="py-8 sm:py-10 space-y-3">
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="text-xs sm:text-sm font-medium text-[var(--accent)] tabular-nums shrink-0">
              01
            </span>
            <label
              htmlFor="enquiry-name"
              className="font-display text-xl sm:text-2xl font-medium text-[var(--text-primary)] leading-snug"
            >
              What’s your name?
            </label>
          </div>
          <div className="sm:pl-11">
            <input
              id="enquiry-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={values.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'enquiry-name-error' : undefined}
              placeholder="Type your full name"
              className={UNDERLINE_FIELD_CLASS}
            />
            {errors.fullName ? (
              <p id="enquiry-name-error" className="mt-2 text-xs text-[var(--danger-text)]">
                {errors.fullName}
              </p>
            ) : null}
          </div>
        </div>

        {/* 02 — Email Address */}
        <div className="py-8 sm:py-10 space-y-3">
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="text-xs sm:text-sm font-medium text-[var(--accent)] tabular-nums shrink-0">
              02
            </span>
            <label
              htmlFor="enquiry-email"
              className="font-display text-xl sm:text-2xl font-medium text-[var(--text-primary)] leading-snug"
            >
              What’s your email address?
            </label>
          </div>
          <div className="sm:pl-11">
            <input
              id="enquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => handleChange('email', e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
              placeholder="example@email.com"
              className={UNDERLINE_FIELD_CLASS}
            />
            {errors.email ? (
              <p id="enquiry-email-error" className="mt-2 text-xs text-[var(--danger-text)]">
                {errors.email}
              </p>
            ) : null}
          </div>
        </div>

        {/* 03 — Phone / WhatsApp Number */}
        <div className="py-8 sm:py-10 space-y-3">
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="text-xs sm:text-sm font-medium text-[var(--accent)] tabular-nums shrink-0">
              03
            </span>
            <label
              htmlFor="enquiry-phone"
              className="font-display text-xl sm:text-2xl font-medium text-[var(--text-primary)] leading-snug"
            >
              What’s your phone or WhatsApp number?
            </label>
          </div>
          <div className="sm:pl-11">
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
              placeholder="+27 00 000 0000"
              className={UNDERLINE_FIELD_CLASS}
            />
            {errors.phone ? (
              <p id="enquiry-phone-error" className="mt-2 text-xs text-[var(--danger-text)]">
                {errors.phone}
              </p>
            ) : null}
          </div>
        </div>

        {/* 04 — Service of Interest */}
        <div className="py-8 sm:py-10 space-y-3">
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="text-xs sm:text-sm font-medium text-[var(--accent)] tabular-nums shrink-0">
              04
            </span>
            <label
              htmlFor="enquiry-service"
              className="font-display text-xl sm:text-2xl font-medium text-[var(--text-primary)] leading-snug"
            >
              What service are you interested in?
            </label>
          </div>
          <div className="sm:pl-11">
            <select
              id="enquiry-service"
              name="service"
              value={values.service}
              onChange={(e) => handleChange('service', e.target.value)}
              className={`${UNDERLINE_FIELD_CLASS} cursor-pointer`}
            >
              {publishedServices.map((service) => (
                <option
                  key={service.id}
                  value={service.name}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {service.name}
                </option>
              ))}
              <option
                value="Combined Protection Package (PPF + Ceramic / Detailing)"
                className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                Combined Protection Package (PPF + Ceramic / Detailing)
              </option>
              <option
                value="General Inspection & Advice"
                className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                General Inspection &amp; Advice
              </option>
            </select>
          </div>
        </div>

        {/* 05 — Vehicle & Project Description */}
        <div className="py-8 sm:py-10 space-y-5">
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="text-xs sm:text-sm font-medium text-[var(--accent)] tabular-nums shrink-0">
              05
            </span>
            <label
              htmlFor="enquiry-vehicle"
              className="font-display text-xl sm:text-2xl font-medium text-[var(--text-primary)] leading-snug"
            >
              Tell us about your vehicle &amp; what you want done
            </label>
          </div>

          <div className="sm:pl-11 space-y-6">
            <div>
              <input
                id="enquiry-vehicle"
                name="vehicle"
                type="text"
                required
                value={values.vehicle}
                onChange={(e) => handleChange('vehicle', e.target.value)}
                aria-invalid={Boolean(errors.vehicle)}
                aria-describedby={errors.vehicle ? 'enquiry-vehicle-error' : undefined}
                placeholder="Vehicle make, model & year (e.g. 2024 BMW M340i — Obsidian Black)"
                className={UNDERLINE_FIELD_CLASS}
              />
              {errors.vehicle ? (
                <p id="enquiry-vehicle-error" className="mt-2 text-xs text-[var(--danger-text)]">
                  {errors.vehicle}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="enquiry-notes" className="sr-only">
                Brief description of what you want done
              </label>
              <textarea
                id="enquiry-notes"
                name="notes"
                rows={3}
                required
                value={values.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={errors.notes ? 'enquiry-notes-error' : undefined}
                placeholder="Type here — paint condition, coverage or finish goals, and preferred timeframe"
                className={`${UNDERLINE_FIELD_CLASS} resize-y`}
              />
              {errors.notes ? (
                <p id="enquiry-notes-error" className="mt-2 text-xs text-[var(--danger-text)]">
                  {errors.notes}
                </p>
              ) : null}
            </div>

            <fieldset className="pt-2 flex flex-wrap items-center gap-4">
              <legend className="text-xs text-[var(--text-muted)] mr-2">
                Preferred send channel:
              </legend>
              <div className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
                <button
                  type="button"
                  onClick={() => handleChange('contactMethod', 'whatsapp')}
                  aria-pressed={values.contactMethod === 'whatsapp'}
                  className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    values.contactMethod === 'whatsapp'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('contactMethod', 'email')}
                  aria-pressed={values.contactMethod === 'email'}
                  className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    values.contactMethod === 'email'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Email
                </button>
              </div>
            </fieldset>
          </div>
        </div>

        {/* Submit Row */}
        <div className="pt-10 sm:pl-11 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Send Vehicle Enquiry</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="text-xs text-[var(--text-muted)] max-w-xs">
            Direct WhatsApp or email dispatch — you review your formatted message before sending.
          </p>
        </div>
      </form>

      {prepared ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-12 p-6 sm:p-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-5"
        >
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-[var(--accent)]">
              Enquiry Ready — Choose How to Send
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Your message has been formatted below. Select a direct channel or copy the summary.
            </p>
          </div>

          {!contact.whatsappConfirmed || !contact.emailConfirmed ? (
            <div className="p-4 bg-[var(--warn-bg)] border border-[var(--warn-border)] text-xs text-[var(--warn-text)] leading-relaxed">
              <strong>Pre-launch owner notice:</strong> Live WhatsApp and/or email contact details
              have not been confirmed yet. Update them under <strong>Admin CMS → Contact</strong> to
              activate live direct links.
            </div>
          ) : null}

          <pre className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] whitespace-pre-wrap font-sans leading-relaxed">
            {prepared.summaryText}
          </pre>

          <div className="flex flex-wrap items-center gap-3">
            {contact.whatsappConfirmed && prepared.whatsappUrl ? (
              <a
                href={prepared.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  prepared.preferredChannel === 'whatsapp'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                    : 'border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Send via WhatsApp</span>
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-3 border border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp number pending owner confirmation</span>
              </span>
            )}

            {contact.emailConfirmed && prepared.mailtoUrl ? (
              <a
                href={prepared.mailtoUrl}
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  prepared.preferredChannel === 'email'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                    : 'border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Send via Email App</span>
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-3 border border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Email pending owner confirmation</span>
              </span>
            )}

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 px-4 py-3 border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Copied Summary</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
