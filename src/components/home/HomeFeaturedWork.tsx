import { Info } from "lucide-react";
import type { CSSProperties } from "react";
import { ProjectTile } from "@/components/portfolio/ProjectTile";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { featuredWork } from "@/content/home";
import { projects } from "@/content/portfolio";

/*
 * Rhythm (12 columns on desktop):
 *   row 1  feature (8) | tall (4)
 *   row 2  three equal (4 + 4 + 4)
 * Tablet: features span both columns; phone: one column.
 */
const rhythm = [
  { span: "md:col-span-2 lg:col-span-8", media: "aspect-[4/3] md:aspect-[16/9] lg:aspect-[16/10]", sizes: "(min-width: 1024px) 64vw, 100vw" },
  { span: "md:col-span-2 lg:col-span-4", media: "aspect-[4/3] md:aspect-[16/9] lg:aspect-[4/5]", sizes: "(min-width: 1024px) 34vw, 100vw" },
  { span: "lg:col-span-4", media: "aspect-[4/3]", sizes: "(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw" },
  { span: "lg:col-span-4", media: "aspect-[4/3]", sizes: "(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw" },
  { span: "md:col-span-2 lg:col-span-4", media: "aspect-[4/3] md:aspect-[16/9] lg:aspect-[4/3]", sizes: "(min-width: 1024px) 34vw, 100vw" },
];

const featured = projects.filter((project) => project.featured).slice(0, rhythm.length);

/**
 * "Selected creative work": featured client projects from the portfolio, on
 * the night blue band. Each is labelled as a reconstructed or illustrative
 * presentation, with a disclosure above the grid.
 */
export function HomeFeaturedWork() {
  return (
    <Section id="work" aria-labelledby="work-heading" tone="night" spacing="none" className="overflow-x-clip pt-section-sm pb-section">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_35%_at_10%_0%,rgb(47_128_237/0.22),transparent_70%),radial-gradient(40%_30%_at_95%_40%,rgb(196_154_80/0.12),transparent_70%)]" />
      <Container>
        {/* Introduction */}
        <div className="grid gap-y-stack lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <div className="scroll-reveal lg:col-span-7">
            <Eyebrow rule tone="inverse">{featuredWork.eyebrow}</Eyebrow>
            <Heading as="h2" size="h1" id="work-heading" tone="inverse" className="mt-stack">
              <span className="block">{featuredWork.heading.lead}</span>
              <Accent variant="gold-inverse">{featuredWork.heading.accent}</Accent>
            </Heading>
          </div>
          <div className="flex scroll-reveal flex-col gap-stack-sm [--reveal-offset:48px] lg:col-span-5">
            {featuredWork.intro.map((paragraph) => (
              <p key={paragraph} className="text-body text-white/80">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Concept disclosure, visible to everyone */}
        <p className="mt-stack-lg flex scroll-reveal items-start gap-3 rounded-lg bg-white/5 px-4 py-3 text-body-sm text-white/80 ring-1 ring-gold/30 md:items-center">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold md:mt-0" strokeWidth={2} />
          {featuredWork.conceptNote}
        </p>

        {/* Projects */}
        <ul className="mt-stack-lg grid gap-x-layout gap-y-section-sm md:grid-cols-2 md:gap-y-stack-lg lg:grid-cols-12 lg:gap-y-section-sm">
          {featured.map((project, index) => {
            const slot = rhythm[index];
            return (
              <li
                key={project.slug}
                className={`scroll-reveal ${slot.span}`}
                style={{ "--reveal-offset": `${((index % 3) * 4) * 8}px` } as CSSProperties}
              >
                <ProjectTile project={project} tone="dark" mediaClassName={slot.media} sizes={slot.sizes} />
              </li>
            );
          })}
        </ul>

        <div className="mt-section-sm flex scroll-reveal justify-center">
          <Button href={featuredWork.cta.href} size="lg" variant="gold" arrow className="max-sm:w-full">
            {featuredWork.cta.label}
          </Button>
        </div>
      </Container>
    </Section>
  );
}
