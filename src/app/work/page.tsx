import type { Metadata } from "next";
import { Info } from "lucide-react";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { MediaTexture } from "@/components/media/MediaTexture";
import { textures } from "@/content/media";
import { portfolioPage } from "@/content/work";
import { projects, statusCopy } from "@/content/portfolio";

export const metadata: Metadata = {
  title: "Our Work",
  description: portfolioPage.intro,
};

/** The portfolio: every client project, filterable by discipline. */
export default function WorkPage() {
  return (
    <>
      <Section tone="night" spacing="none" aria-labelledby="work-title" className="overflow-clip pt-section-sm pb-section-sm">
        <MediaTexture src={textures.camera} tone="dark" opacity={0.1} className="inset-y-0 right-0 w-full [mask-image:linear-gradient(90deg,transparent,#000_65%)] lg:w-2/3" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_100%_0%,rgb(196_154_80/0.16),transparent_70%),radial-gradient(50%_60%_at_0%_100%,rgb(47_128_237/0.18),transparent_70%)]" />
        <Container>
          <Eyebrow rule tone="inverse">{portfolioPage.eyebrow}</Eyebrow>
          <Heading as="h1" size="display" id="work-title" tone="inverse" className="mt-stack max-w-5xl">
            {portfolioPage.heading.lead} <Accent variant="gold-inverse">{portfolioPage.heading.accent}</Accent>
          </Heading>
          <p className="mt-stack max-w-2xl text-body-lg text-white/85">{portfolioPage.intro}</p>
        </Container>
      </Section>

      <Section tone="ice" spacing="none" aria-label="Projects" className="pt-stack-lg pb-section">
        <Container>
          <p className="mb-stack-lg flex items-start gap-3 rounded-lg bg-white px-4 py-3 text-body-sm text-slate ring-1 ring-gold/40 md:items-center">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-ink md:mt-0" strokeWidth={2} />
            <span>
              <strong className="font-semibold text-deep">{statusCopy.reconstructed.label}s</strong> are based on work we delivered;{" "}
              <strong className="font-semibold text-deep">{statusCopy.illustrative.label.toLowerCase()}s</strong> show illustrative visuals while details are confirmed. Brand names do not imply endorsement.
            </span>
          </p>
          <PortfolioGrid projects={projects} />
        </Container>
      </Section>

      <Section tone="deep" spacing="sm" aria-labelledby="work-cta">
        <Container className="flex flex-col gap-stack lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Heading as="h2" size="h2" id="work-cta" tone="inverse">
              {portfolioPage.cta.lead} <Accent variant="gold-inverse">{portfolioPage.cta.accent}</Accent>
            </Heading>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button href="/contact/" size="lg" variant="gold" arrow className="max-sm:w-full">
              Start a Project
            </Button>
            <Button href="/services/" size="lg" variant="outline-inverse" className="max-sm:w-full">
              Explore Our Services
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
