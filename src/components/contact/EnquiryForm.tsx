"use client";

import { AlertCircle, ArrowRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useId, useRef, useState } from "react";
import { budgetRanges, budgetUndecided, enquiryConfig, enquiryCopy, otherServiceOption } from "@/content/enquiry";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/*
 * Project enquiry form. Submits asynchronously to Web3Forms, so the visitor
 * never leaves the page. Success is shown only when Web3Forms confirms it
 * (HTTP 200 and success: true); on any failure the entered details stay put.
 */

type Status = "idle" | "submitting" | "success" | "error";
type Fields = { firstName: string; lastName: string; email: string; phone: string; message: string };
type Errors = Partial<Record<keyof Fields | "consent", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/* International numbers: optional +, digits, spaces, dots, dashes, brackets; 7–15 digits. */
const PHONE = /^\+?[\d\s().-]+$/;

const empty: Fields = { firstName: "", lastName: "", email: "", phone: "", message: "" };
const serviceOptions = [...services.map((s) => s.title), otherServiceOption];

function validate(fields: Fields, consent: boolean): Errors {
  const errors: Errors = {};
  if (!fields.firstName.trim()) errors.firstName = "Please enter your first name.";
  if (!fields.lastName.trim()) errors.lastName = "Please enter your last name.";
  if (!fields.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(fields.email.trim())) errors.email = "Please enter a valid email address, e.g. name@company.com.";
  if (fields.phone.trim()) {
    const digits = fields.phone.replace(/\D/g, "").length;
    if (!PHONE.test(fields.phone.trim()) || digits < 7 || digits > 15) errors.phone = "Please enter a valid phone number, including the country code if outside Nigeria.";
  }
  if (fields.message.trim().length < 10) errors.message = "Please tell us a little about your project (at least a sentence).";
  if (!consent) errors.consent = "Please confirm we may use your details to respond.";
  return errors;
}

const inputClass =
  "mt-2 block w-full rounded-md border border-line-strong/40 bg-white px-4 py-3.5 text-body text-ink shadow-[inset_0_1px_2px_rgb(23_36_58/0.04)] " +
  "placeholder:text-muted/70 transition-[border-color,box-shadow] duration-(--duration-base) " +
  "hover:border-line-strong focus:border-interactive focus:outline-none focus:ring-4 focus:ring-electric/15 " +
  "aria-[invalid=true]:border-[#c2410c] aria-[invalid=true]:ring-[#c2410c]/10";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-body-sm text-[#b42318]">
      <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
      {message}
    </p>
  );
}

function Legend({ step, children, hint }: { step: string; children: string; hint?: string }) {
  return (
    <legend className="flex w-full flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="font-ui text-label tracking-[0.16em] text-gold-ink">{step}</span>
      <span className="font-display text-h3 text-deep">{children}</span>
      {hint && <span className="text-body-sm text-muted">{hint}</span>}
    </legend>
  );
}

export function EnquiryForm() {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);

  const [fields, setFields] = useState<Fields>(empty);
  const [selected, setSelected] = useState<string[]>([]);
  /* null = no budget given (optional); 0–4 = range; 5 = not sure yet */
  const [budget, setBudget] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [botcheck, setBotcheck] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");

  const configured = enquiryConfig.accessKey.length > 0;
  const budgetLabel = budget === null ? "No budget selected" : budget === budgetRanges.length ? budgetUndecided : budgetRanges[budget];

  const update = (name: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const toggleService = (title: string) =>
    setSelected((s) => (s.includes(title) ? s.filter((t) => t !== title) : [...s, title]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current || status === "submitting") return; // duplicate-submission guard

    const found = validate(fields, consent);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    if (!configured) {
      setStatus("error");
      setServerError(`Online enquiries are not connected yet. Please email ${site.contact.email} or call ${site.contact.phone.display}. Your details are still here.`);
      return;
    }

    inFlight.current = true;
    setStatus("submitting");
    setServerError("");

    const name = `${fields.firstName.trim()} ${fields.lastName.trim()}`;
    const payload = {
      access_key: enquiryConfig.accessKey,
      subject: enquiryConfig.subject,
      from_name: enquiryConfig.fromName,
      /* Web3Forms uses "email" as the reply-to address; replyto makes it explicit. */
      email: fields.email.trim(),
      replyto: fields.email.trim(),
      botcheck,
      Name: name,
      "First name": fields.firstName.trim(),
      "Last name": fields.lastName.trim(),
      "Email address": fields.email.trim(),
      "Phone number": fields.phone.trim() || "Not provided",
      "Services of interest": selected.length > 0 ? selected.join(", ") : "None selected",
      "Project budget": budget === null ? "Not provided" : budgetLabel,
      "Project details": fields.message.trim(),
      Consent: "Agreed to Mota Content Media using the information to respond to the enquiry",
    };

    try {
      const response = await fetch(enquiryConfig.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as { success?: boolean; message?: string; body?: { message?: string } } | null;
      if (response.ok && result?.success === true) {
        setStatus("success");
        setFields(empty);
        setSelected([]);
        setBudget(null);
        setConsent(false);
        setErrors({});
      } else {
        setStatus("error");
        setServerError(
          response.status === 429
            ? "Too many attempts in a short time. Please wait a minute and try again."
            : "Sorry, your enquiry could not be sent. Your details are still here, so please try again, or email us directly.",
        );
      }
    } catch {
      setStatus("error");
      setServerError("We couldn’t reach our enquiry service. Please check your connection and try again; your details are still here.");
    } finally {
      inFlight.current = false;
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-start rounded-xl bg-white p-card-lg shadow-lifted ring-1 ring-line/70">
        <span className="grid size-14 place-items-center rounded-pill bg-gold/15 text-gold-ink ring-1 ring-gold/40">
          <CheckCircle2 aria-hidden="true" className="size-7" strokeWidth={1.75} />
        </span>
        <h2 className="mt-stack font-display text-h2 text-deep">
          {enquiryCopy.success.heading} <span className="text-accent">Enquiry received.</span>
        </h2>
        <p className="mt-stack-sm max-w-xl text-body-lg text-slate">{enquiryCopy.success.body}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-stack-lg inline-flex items-center gap-2 text-button text-interactive underline-offset-4 hover:underline"
        >
          Send another enquiry <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby={id("heading")}
      aria-busy={submitting}
      className="rounded-xl bg-white p-card shadow-lifted ring-1 ring-line/70 md:p-card-lg"
    >
      <div className="flex flex-col gap-1 border-b border-line pb-stack">
        <h2 id={id("heading")} className="font-display text-h2 text-deep">
          {enquiryCopy.formHeading}
        </h2>
        <p className="text-body-sm text-muted">{enquiryCopy.formIntro}</p>
      </div>

      {/* Honeypot for Web3Forms: hidden from people and assistive technology */}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        style={{ display: "none" }}
        checked={botcheck}
        onChange={(e) => setBotcheck(e.target.checked)}
      />

      <fieldset disabled={submitting} className="min-w-0">
        {/* A. Personal information */}
        <fieldset className="mt-stack-lg min-w-0">
          <Legend step="01">Your details</Legend>
          <div className="mt-stack grid gap-x-layout gap-y-stack sm:grid-cols-2">
            {(
              [
                ["firstName", "First name", "text", "given-name", true],
                ["lastName", "Last name", "text", "family-name", true],
                ["email", "Email address", "email", "email", true],
                ["phone", "Phone number", "tel", "tel", false],
              ] as const
            ).map(([name, label, type, autoComplete, required]) => (
              <div key={name}>
                <label htmlFor={id(name)} className="text-body-sm font-semibold text-deep">
                  {label} {required ? <span aria-hidden="true" className="text-gold-ink">*</span> : <span className="font-normal text-muted">(optional)</span>}
                </label>
                <input
                  id={id(name)}
                  data-field={name}
                  name={name}
                  type={type}
                  inputMode={type === "tel" ? "tel" : undefined}
                  autoComplete={autoComplete}
                  required={required}
                  aria-required={required}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? id(`${name}-error`) : undefined}
                  placeholder={name === "phone" ? "+234 ..." : name === "email" ? "name@company.com" : undefined}
                  value={fields[name]}
                  onChange={update(name)}
                  className={inputClass}
                />
                <FieldError id={id(`${name}-error`)} message={errors[name]} />
              </div>
            ))}
          </div>
        </fieldset>

        {/* B. Services */}
        <fieldset className="mt-section-sm min-w-0">
          <Legend step="02" hint="Choose as many as you like">How can we help you?</Legend>
          <div className="mt-stack grid gap-3 sm:grid-cols-2">
            {serviceOptions.map((title) => {
              const checked = selected.includes(title);
              const Icon = services.find((s) => s.title === title)?.icon;
              return (
                <label
                  key={title}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3.5 transition-[border-color,background-color,box-shadow] duration-(--duration-base)",
                    "has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-electric/20",
                    checked ? "border-interactive bg-mist shadow-soft" : "border-line bg-white hover:border-gold hover:bg-ice",
                  )}
                >
                  <input type="checkbox" name="services" value={title} checked={checked} onChange={() => toggleService(title)} className="peer sr-only" />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-[6px] border-2 transition-colors",
                      checked ? "border-interactive bg-interactive text-white" : "border-line-strong bg-white",
                    )}
                  >
                    {checked && <Check className="size-3.5" strokeWidth={3} />}
                  </span>
                  {Icon && <Icon aria-hidden="true" className={cn("size-5 shrink-0", checked ? "text-interactive" : "text-gold-ink")} strokeWidth={1.75} />}
                  <span className={cn("text-body-sm font-medium", checked ? "text-deep" : "text-ink")}>{title}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* C. Budget */}
        <fieldset className="mt-section-sm min-w-0">
          <Legend step="03" hint="Optional">Project budget</Legend>
          <div className="mt-stack rounded-lg bg-ice p-5 ring-1 ring-line md:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor={id("budget")} className="text-body-sm font-semibold text-deep">
                Estimated budget (₦)
              </label>
              <output htmlFor={id("budget")} aria-live="polite" className={cn("font-display text-h4", budget === null ? "text-muted" : "text-deep")}>
                {budgetLabel}
              </output>
            </div>
            <input
              id={id("budget")}
              type="range"
              min={0}
              max={budgetRanges.length - 1}
              step={1}
              value={budget !== null && budget < budgetRanges.length ? budget : 0}
              aria-valuetext={budget !== null && budget < budgetRanges.length ? budgetRanges[budget] : "No range selected"}
              onChange={(e) => setBudget(Number(e.target.value))}
              onPointerDown={() => budget === null && setBudget(0)}
              onKeyDown={() => budget === null && setBudget(0)}
              className={cn(
                "mt-5 h-2 w-full cursor-pointer appearance-none rounded-pill bg-transparent",
                "[&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-pill",
                "[&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-interactive [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgb(18_59_112/0.35)]",
                "[&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-pill [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-interactive",
                "focus-visible:outline-none focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-electric/30",
                budget === null || budget === budgetRanges.length ? "opacity-60" : "",
              )}
              style={{
                background:
                  budget !== null && budget < budgetRanges.length
                    ? `linear-gradient(90deg, var(--color-gold) 0%, var(--color-interactive) ${(budget / (budgetRanges.length - 1)) * 100}%, var(--color-silver) ${(budget / (budgetRanges.length - 1)) * 100}%)`
                    : "var(--color-silver)",
              }}
            />
            <ol aria-hidden="true" className="mt-2 grid grid-cols-5 text-[0.6875rem] leading-tight text-muted">
              {budgetRanges.map((r, i) => (
                <li key={r} className={cn("px-0.5", i === 0 ? "text-left" : i === budgetRanges.length - 1 ? "text-right" : "text-center", budget === i && "font-semibold text-deep")}>
                  <span className="sm:hidden">{["<₦100k", "₦100–250k", "₦250–500k", "₦500k–1m", "₦1m+"][i]}</span>
                  <span className="max-sm:hidden">{r.replace("Below ", "< ").replace(" and above", "+")}</span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={budget === budgetRanges.length}
                onClick={() => setBudget(budget === budgetRanges.length ? null : budgetRanges.length)}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-pill px-4 text-body-sm font-medium transition-colors",
                  budget === budgetRanges.length ? "bg-deep text-white" : "bg-white text-deep ring-1 ring-line hover:ring-gold",
                )}
              >
                {budget === budgetRanges.length && <Check aria-hidden="true" className="size-4" />}
                {budgetUndecided}
              </button>
              {budget !== null && (
                <button type="button" onClick={() => setBudget(null)} className="h-10 rounded-pill px-3 text-body-sm text-muted underline-offset-4 hover:text-deep hover:underline">
                  Clear budget
                </button>
              )}
            </div>
          </div>
        </fieldset>

        {/* D. Project details */}
        <fieldset className="mt-section-sm min-w-0">
          <Legend step="04">Project details</Legend>
          <div className="mt-stack">
            <label htmlFor={id("message")} className="text-body-sm font-semibold text-deep">
              Tell Us About Your Project <span aria-hidden="true" className="text-gold-ink">*</span>
            </label>
            <textarea
              id={id("message")}
              data-field="message"
              name="message"
              rows={7}
              required
              aria-required
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? id("message-error") : undefined}
              placeholder={enquiryCopy.messagePlaceholder}
              value={fields.message}
              onChange={update("message")}
              className={cn(inputClass, "min-h-44 resize-y leading-relaxed")}
            />
            <FieldError id={id("message-error")} message={errors.message} />
          </div>
        </fieldset>

        {/* E. Consent */}
        <div className="mt-stack-lg">
          <label className="flex cursor-pointer items-start gap-3 text-body-sm text-slate">
            <input
              type="checkbox"
              data-field="consent"
              required
              aria-required
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? id("consent-error") : undefined}
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (errors.consent) setErrors((er) => ({ ...er, consent: undefined }));
              }}
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--color-interactive)]"
            />
            <span>
              {enquiryCopy.consent} <span aria-hidden="true" className="text-gold-ink">*</span>{" "}
              <Link href="/privacy-policy/" className="font-medium text-interactive underline underline-offset-4">
                Privacy Policy
              </Link>
            </span>
          </label>
          <FieldError id={id("consent-error")} message={errors.consent} />
        </div>

        {/* Status */}
        <div aria-live="assertive" className="mt-stack-lg empty:hidden">
          {status === "error" && serverError && (
            <p role="alert" className="flex items-start gap-3 rounded-lg bg-[#fef3f2] px-4 py-3 text-body-sm text-[#b42318] ring-1 ring-[#fecdca]">
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {serverError}
            </p>
          )}
        </div>
        {!configured && status !== "error" && (
          <p className="mt-stack-lg rounded-lg bg-ice px-4 py-3 text-body-sm text-slate ring-1 ring-gold/40">
            Online enquiries are being connected. Until then, please email{" "}
            <a href={site.contact.emailHref} className="font-medium text-interactive underline underline-offset-4">
              {site.contact.email}
            </a>{" "}
            or call{" "}
            <a href={site.contact.phone.href} className="font-medium text-interactive underline underline-offset-4">
              {site.contact.phone.display}
            </a>
            .
          </p>
        )}

        {/* F. Submit */}
        <div className="mt-stack-lg flex flex-col gap-3 border-t border-line pt-stack-lg sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-sm text-muted">We&rsquo;ll reply to the email address you provide.</p>
          <button
            type="submit"
            disabled={submitting}
            className="group/submit inline-flex h-14 items-center justify-center gap-3 rounded-pill bg-interactive px-8 font-ui text-body font-bold tracking-[0.08em] whitespace-nowrap text-white uppercase shadow-soft transition-[background-color,box-shadow,translate] duration-(--duration-base) hover:-translate-y-px hover:bg-interactive-hover hover:shadow-glow disabled:translate-y-0 disabled:cursor-wait disabled:opacity-80 max-sm:w-full max-sm:whitespace-normal md:h-16 md:px-10"
          >
            {submitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                {enquiryCopy.submit}
                <span className="grid size-8 place-items-center rounded-pill bg-gold text-night transition-transform duration-(--duration-base) group-hover/submit:translate-x-1">
                  <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.5} />
                </span>
              </>
            )}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
