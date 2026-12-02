import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageIntro } from "@/components/sections/PageIntro";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IconFrame } from "@/components/ui/Icon";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${site.name} in ${site.contact.location}: email ${site.contact.email} or call ${site.contact.phone.display}.`,
};

const valueClass =
  "font-display text-h4 [overflow-wrap:anywhere] text-deep underline decoration-line-strong/50 underline-offset-4 transition-colors duration-(--duration-fast) hover:text-interactive hover:decoration-interactive";

/**
 * Contact: the official email, telephone and location from content/site.ts.
 * There is no contact form; visitors write or call directly.
 */
export default function ContactPage() {
  const { email, emailHref, phone, location } = site.contact;

  return (
    <PageIntro
      eyebrow="Contact"
      title="Let’s talk"
      description="Tell us about your business and what you want to achieve. Email or call us, and we’ll get back to you."
    >
      <div className="mt-stack grid max-w-3xl gap-layout">
        {/* Email: primary */}
        <Card surface="raised" padding="lg" className="gap-stack sm:flex-row sm:items-center">
          <IconFrame size="lg" tone="mist">
            <Mail strokeWidth={1.75} />
          </IconFrame>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-label text-muted uppercase">Email</p>
            <a href={emailHref} className={valueClass}>
              {email}
            </a>
          </div>
          <Button href={emailHref} arrow className="shrink-0 self-start sm:self-auto">
            Send an email
          </Button>
        </Card>

        {/* Telephone */}
        <Card surface="raised" padding="lg" className="gap-stack sm:flex-row sm:items-center">
          <IconFrame size="lg" tone="mist">
            <Phone strokeWidth={1.75} />
          </IconFrame>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-label text-muted uppercase">Telephone</p>
            <a href={phone.href} className={valueClass}>
              {phone.display}
            </a>
          </div>
          <Button href={phone.href} variant="secondary" arrow className="shrink-0 self-start sm:self-auto">
            Call us
          </Button>
        </Card>

        {/* Location (city only: no street address has been provided) */}
        <Card surface="raised" padding="lg" className="gap-stack sm:flex-row sm:items-center">
          <IconFrame size="lg" tone="mist">
            <MapPin strokeWidth={1.75} />
          </IconFrame>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-label text-muted uppercase">Location</p>
            <p className="font-display text-h4 text-deep">{location}</p>
          </div>
        </Card>
      </div>
    </PageIntro>
  );
}
