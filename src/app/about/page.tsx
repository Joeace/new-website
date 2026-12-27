import type { Metadata } from "next";
import { BrainCircuit, Check, MapPin, Palette, Target } from "lucide-react";
import Link from "next/link";
import { HomeClients } from "@/components/home/HomeClients";
import { HomeFinale } from "@/components/home/HomeFinale";
import { MediaTexture } from "@/components/media/MediaTexture";
import { Photo } from "@/components/media/Photo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { ArrowRightIcon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { about, approach, audiences, whyChoose } from "@/content/home";
import { photos, textures } from "@/content/media";
import { serviceHref, services } from "@/content/services";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} is a creative technology and digital marketing agency in ${site.contact.location}, combining creative expertise, intelligent technology and strategic thinking.`,
};

/* The three disciplines the agency brings together (pillars from the approved copy). */
const pillars = [
  { icon: Palette, title: whyChoose.pillars[0], body: "Writing, design, audio and video made with care, so every piece looks, sounds and reads like it belongs to your brand." },
  { icon: BrainCircuit, title: whyChoose.pillars[1], body: "Modern tools and AI-assisted workflows that widen creative possibilities and keep work efficient, always under human direction." },
  { icon: Target, title: whyChoose.pillars[2], body: "Plans tied to business objectives, so content, campaigns and digital experiences each have a clear purpose." },
];

/**
 * About: who Mota Content Media is, what it believes, how it works and who
 * it works with. Built from the approved homepage copy; no invented history,
 * team, figures or awards.
 */
export default function AboutPage() {
  const [closingLead, closingRest] = about.closing.split("\u2014");
  const closingAccent = closingRest ? `\u2014${closingRest}` : "";
  return (
    <>
      {/* 1. Hero */}
      <Section tone="night" spacing="none" aria-labelledby="about-title" className="overflow-clip pt-section-sm pb-section">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Photo photo={photos.aboutCollaboration} alt="" sizes="100vw" priority className="absolute inset-0 size-full opacity-35" />
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(10_23_48/0.96)_25%,rgb(10_23_48/0.7)_60%,rgb(18_59_112/0.45))]" />
          <div className="absolute inset-0 bg-[radial-gradient(40%_60%_at_100%_100%,rgb(196_154_80/0.22),transparent_70%)]" />
        </div>
        <Container>
          <Eyebrow rule tone="inverse">
            {about.eyebrow}
          </Eyebrow>
          <Heading as="h1" size="display" id="about-title" tone="inverse" className="mt-stack max-w-5xl">
            <span className="block">{about.heading.lead}</span>
            <Accent variant="gold-inverse">{about.heading.accent}</Accent>
          </Heading>
          <p className="mt-stack max-w-2xl font-display text-h3 font-normal text-white/90 italic">{about.lead}</p>
          <div className="mt-stack-lg flex flex-col gap-3 sm:flex-row">
            <Button href="/contact/" size="lg" variant="gold" arrow className="max-sm:w-full">
              Start a Project
            </Button>
            <Button href="/work/" size="lg" variant="outline-inverse" className="max-sm:w-full">
              See Our Work
            </Button>
          </div>
          <p className="mt-section-sm inline-flex items-center gap-2 text-body-sm text-champagne">
            <MapPin aria-hidden="true" className="size-4 text-gold" /> Based in {site.contact.location}
          </p>
        </Container>
      </Section>

      {/* 2. Who we are */}
      <Section spacing="md" aria-labelledby="who-heading" className="overflow-x-clip">
        <MediaTexture src={textures.books} opacity={0.05} className="right-0 bottom-0 h-2/3 w-full [mask-image:linear-gradient(0deg,#000,transparent)] lg:w-1/2" />
        <Container className="grid gap-y-section-sm lg:grid-cols-12 lg:items-center lg:gap-x-12">
          <div className="lg:col-span-6">
            <Eyebrow rule>Who we are</Eyebrow>
            <Heading as="h2" size="h2" id="who-heading" className="mt-stack-sm">
              Ideas into influence. <Accent>Content into growth.</Accent>
            </Heading>
            <p className="mt-stack text-body-lg text-slate">{about.intro}</p>
            <div className="mt-stack-lg flex items-center gap-4">
              <h3 className="shrink-0 text-label text-gold-ink uppercase">{about.approachLabel}</h3>
              <span aria-hidden="true" className="h-px flex-1 bg-gold/40" />
            </div>
            {about.approach.map((p) => (
              <p key={p} className="mt-stack-sm text-body text-slate">
                {p}
              </p>
            ))}
          </div>
          <div className="relative mx-auto w-full max-w-xl pb-[14%] lg:col-span-6">
            <div aria-hidden="true" className="absolute top-6 -right-3 bottom-[8%] left-10 rounded-xl ring-1 ring-gold" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-lifted">
              <Photo photo={photos.aboutPodcastSession} sizes="(min-width: 1024px) 45vw, 90vw" className="size-full" />
            </div>
            <div className="absolute bottom-0 -left-2 aspect-[4/3] w-[48%] overflow-hidden rounded-lg shadow-lifted ring-[6px] ring-white md:-left-8">
              <Photo photo={photos.aboutEditingDesk} sizes="(min-width: 1024px) 22vw, 45vw" className="size-full" style={{ objectPosition: "35% 50%" }} />
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Closing statement */}
      <Section tone="deep" spacing="sm" aria-label="Our purpose">
        <Container width="narrow" className="text-center">
          <span aria-hidden="true" className="mx-auto block h-px w-16 bg-gold" />
          <p className="mt-stack font-display text-h2 text-pretty text-white">
            {closingLead}
            <span className="text-accent-inverse">{closingAccent}</span>
          </p>
        </Container>
      </Section>

      {/* 4. Three pillars */}
      <Section tone="ice" spacing="md" aria-labelledby="pillars-heading">
        <Container>
          <div className="grid gap-y-stack lg:grid-cols-12 lg:items-end lg:gap-x-8">
            <div className="lg:col-span-6">
              <Eyebrow rule>What we bring together</Eyebrow>
              <Heading as="h2" size="h2" id="pillars-heading" className="mt-stack-sm">
                {whyChoose.statement.lead} <Accent>{whyChoose.statement.accent}</Accent>
              </Heading>
            </div>
            <p className="text-body-lg text-slate lg:col-span-6">{whyChoose.intro[1]}</p>
          </div>
          <ul className="mt-stack-lg grid gap-layout md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative overflow-hidden rounded-xl bg-white p-card shadow-soft ring-1 ring-line/70 md:p-card-lg">
                <span aria-hidden="true" className="absolute -top-4 right-4 font-display text-[6rem] leading-none text-gold/15 italic">
                  {i + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-pill bg-deep text-gold">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                <h3 className="mt-stack font-display text-h3 text-deep">{title}</h3>
                <p className="mt-2 text-body text-slate">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 5. What we do */}
      <Section spacing="md" aria-labelledby="do-heading">
        <Container>
          <div className="flex flex-col gap-stack lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow rule>What we do</Eyebrow>
              <Heading as="h2" size="h2" id="do-heading" className="mt-stack-sm">
                Six disciplines. <Accent>One connected agency.</Accent>
              </Heading>
            </div>
            <Button href="/services/" variant="text">
              All services
            </Button>
          </div>
          <ul className="mt-stack-lg grid gap-px overflow-clip rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ slug, title, description, icon: Icon }) => (
              <li key={slug} className="bg-white">
                <Link href={serviceHref(slug)} className="group flex h-full flex-col p-card transition-colors hover:bg-ice">
                  <Icon aria-hidden="true" className="size-7 text-gold-ink" strokeWidth={1.5} />
                  <span className="mt-stack-sm font-display text-h4 text-deep group-hover:text-interactive">{title}</span>
                  <span className="mt-1.5 text-body-sm text-slate">{description}</span>
                  <span aria-hidden="true" className="mt-auto inline-flex items-center gap-2 pt-stack-sm text-button text-interactive">
                    Explore <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 6. How we work */}
      <Section tone="night" spacing="md" aria-labelledby="how-heading" className="overflow-x-clip">
        <MediaTexture src={textures.mixingConsole} tone="dark" opacity={0.08} className="inset-0 [mask-image:linear-gradient(180deg,#000,transparent)]" />
        <Container>
          <Eyebrow rule tone="inverse">
            {approach.eyebrow}
          </Eyebrow>
          <Heading as="h2" size="h2" id="how-heading" tone="inverse" className="mt-stack-sm max-w-3xl">
            {approach.heading.lead} <Accent variant="gold-inverse">{approach.heading.accent}</Accent>
          </Heading>
          <ol className="relative mt-stack-lg grid gap-layout sm:grid-cols-2 lg:grid-cols-5">
            <span aria-hidden="true" className="absolute top-6 right-[10%] left-[10%] hidden h-px bg-gold/40 lg:block" />
            {approach.stages.map((stage, i) => (
              <li key={stage.id} className="relative">
                <span className="relative grid size-12 place-items-center rounded-pill bg-gold font-display text-h4 text-night">{i + 1}</span>
                <h3 className="mt-stack-sm font-display text-h4 text-white">{stage.name}</h3>
                <p className="mt-1 font-display text-body text-champagne italic">{stage.tagline}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* 7. What we value */}
      <Section spacing="md" aria-labelledby="values-heading">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-4">
            <Eyebrow rule>What we value</Eyebrow>
            <Heading as="h2" size="h2" id="values-heading" className="mt-stack-sm">
              How we <Accent>work with you</Accent>
            </Heading>
            <p className="mt-stack text-body text-slate">{whyChoose.intro[0]}</p>
          </div>
          <ul className="grid gap-x-8 gap-y-stack sm:grid-cols-2 lg:col-span-8">
            {whyChoose.advantages.map((a) => (
              <li key={a.title} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-gold" strokeWidth={2.5} />
                <span>
                  <span className="block font-display text-h4 text-deep">{a.title}</span>
                  <span className="mt-1 block text-body-sm text-slate">{a.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 8. Who we work with */}
      <Section tone="ice" spacing="sm" aria-labelledby="audiences-heading">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:items-center lg:gap-x-8">
          <div className="lg:col-span-5">
            <Eyebrow rule>{audiences.eyebrow}</Eyebrow>
            <Heading as="h2" size="h2" id="audiences-heading" className="mt-stack-sm">
              <span className="block">{audiences.heading.lead}</span>
              <Accent>{audiences.heading.accent}</Accent>
            </Heading>
            <p className="mt-stack-sm text-body text-slate">{audiences.body}</p>
          </div>
          <ul aria-label="Types of clients we work with" className="flex flex-wrap gap-2 lg:col-span-7">
            {audiences.labels.map((label) => (
              <li key={label} className="rounded-pill bg-white px-4 py-2.5 text-body-sm font-medium text-deep shadow-soft ring-1 ring-gold/30">
                {label}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 9. Brands we've worked with */}
      <HomeClients />

      {/* 10. Call to action */}
      <HomeFinale />
    </>
  );
}
