import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { MediaTexture } from "@/components/media/MediaTexture";
import { Photo } from "@/components/media/Photo";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { enquiryCopy } from "@/content/enquiry";
import { photos, textures } from "@/content/media";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Tell ${site.name} about your project. Send a project enquiry online, email ${site.contact.email} or call ${site.contact.phone.display}. Based in ${site.contact.location}.`,
};

/**
 * Contact: a night-blue hero with the official contact details, then the
 * project enquiry form (components/contact/EnquiryForm) beside a short
 * "what happens next" panel.
 */
export default function ContactPage() {
  const { email, emailHref, phone, location } = site.contact;
  const details = [
    { icon: Mail, label: "Email", value: email, href: emailHref },
    { icon: Phone, label: "Telephone", value: phone.display, href: phone.href },
    { icon: MapPin, label: "Location", value: location },
  ];

  return (
    <>
      {/* Hero */}
      <Section tone="night" spacing="none" aria-labelledby="contact-title" className="overflow-clip pt-section-sm pb-section">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Photo photo={photos.aboutCollaboration} alt="" sizes="100vw" priority className="absolute inset-0 size-full opacity-25" />
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(10_23_48/0.97)_30%,rgb(10_23_48/0.75)_65%,rgb(18_59_112/0.6))]" />
          <div className="absolute inset-0 bg-[radial-gradient(40%_60%_at_100%_0%,rgb(196_154_80/0.2),transparent_70%)]" />
        </div>
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-7">
            <Eyebrow rule tone="inverse">
              {enquiryCopy.eyebrow}
            </Eyebrow>
            <Heading as="h1" size="display" id="contact-title" tone="inverse" className="mt-stack">
              <span className="block">{enquiryCopy.heading.lead}</span>
              <Accent variant="gold-inverse">{enquiryCopy.heading.accent}</Accent>
            </Heading>
            <p className="mt-stack max-w-xl text-body-lg text-white/85">{enquiryCopy.intro}</p>
          </div>
          <ul className="flex flex-col gap-3 lg:col-span-5">
            {details.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-center gap-4 rounded-lg bg-white/[0.06] p-4 ring-1 ring-white/12 backdrop-blur-sm">
                <span className="grid size-11 shrink-0 place-items-center rounded-pill bg-gold/15 text-gold ring-1 ring-gold/40">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="block text-label tracking-[0.14em] text-white/60 uppercase">{label}</span>
                  {href ? (
                    <a href={href} className="font-display text-h4 [overflow-wrap:anywhere] text-white underline decoration-white/30 underline-offset-4 hover:decoration-gold">
                      {value}
                    </a>
                  ) : (
                    <span className="font-display text-h4 text-white">{value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Form */}
      <Section tone="ice" spacing="none" aria-label="Project enquiry" className="overflow-x-clip pb-section">
        <MediaTexture src={textures.books} opacity={0.05} className="inset-x-0 bottom-0 h-[40rem] [mask-image:linear-gradient(0deg,#000,transparent)]" />
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-10">
          <div className="-mt-section-sm lg:col-span-8">
            <EnquiryForm />
          </div>
          <aside aria-labelledby="next-heading" className="lg:col-span-4 lg:pt-section-sm">
            <h2 id="next-heading" className="font-display text-h3 text-deep">
              What happens <span className="text-accent">next</span>
            </h2>
            <ol className="mt-stack flex flex-col gap-stack">
              {enquiryCopy.nextSteps.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-deep font-display text-body-lg text-gold">{i + 1}</span>
                  <span>
                    <span className="block font-display text-h4 text-deep">{step.title}</span>
                    <span className="mt-1 block text-body-sm text-slate">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-stack-lg border-t border-line pt-stack text-body-sm text-slate">
              Prefer to talk? Call{" "}
              <a href={phone.href} className="font-medium text-interactive underline underline-offset-4">
                {phone.display}
              </a>{" "}
              or email{" "}
              <a href={emailHref} className="font-medium text-interactive underline underline-offset-4 [overflow-wrap:anywhere]">
                {email}
              </a>
              .
            </p>
          </aside>
        </Container>
      </Section>
    </>
  );
}
