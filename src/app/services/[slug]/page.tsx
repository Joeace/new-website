import type { Metadata } from "next";
import { ArrowLeft, Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaTexture } from "@/components/media/MediaTexture";
import { Photo } from "@/components/media/Photo";
import { ProjectTile } from "@/components/portfolio/ProjectTile";
import { ServiceMotif } from "@/components/services/ServiceMotif";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { ArrowRightIcon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { textures } from "@/content/media";
import { getProject } from "@/content/portfolio";
import { getServicePage } from "@/content/service-pages";
import { getService, serviceHref, services } from "@/content/services";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

// Only the six known services exist; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  return page ? { title: page.meta.title, description: page.meta.description } : {};
}

/**
 * Service page template:
 *   A hero · B the business challenge · C what we offer · D our approach ·
 *   E why Mota Content Media · F relevant work · G FAQs · H enquiry CTA
 * Copy lives in content/service-pages.ts; each page has its own signature
 * visual (components/services/ServiceMotif).
 */
export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  const page = getServicePage(slug);
  if (!service || !page) notFound();

  const Icon = service.icon;
  const work = page.work.map(getProject).filter((p) => p !== undefined);
  const related = page.related.map(getService).filter((s) => s !== undefined);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* A. Hero */}
      <Section tone="night" spacing="none" aria-labelledby="service-title" className="overflow-clip pt-stack-lg pb-section-sm">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45%_60%_at_100%_0%,rgb(196_154_80/0.16),transparent_70%),radial-gradient(50%_60%_at_0%_100%,rgb(47_128_237/0.2),transparent_70%)]" />
        <Container>
          <Link href="/services/" className="inline-flex items-center gap-2 rounded-xs text-body-sm font-medium text-white/75 hover:text-white">
            <ArrowLeft aria-hidden="true" className="size-4" /> All services
          </Link>

          <div className="mt-stack-lg grid items-center gap-y-section-sm lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-6">
              <Eyebrow rule tone="inverse">
                <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {page.hero.eyebrow}
              </Eyebrow>
              <Heading as="h1" size="display" id="service-title" tone="inverse" className="mt-stack text-[clamp(2.5rem,1.5rem+3.6vw,4.75rem)]">
                <span className="block">{page.hero.lead}</span>
                <Accent variant="gold-inverse">{page.hero.accent}</Accent>
              </Heading>
              <p className="mt-stack max-w-xl text-body-lg text-white/85">{page.hero.intro}</p>
              <div className="mt-stack-lg flex flex-col gap-3 sm:flex-row">
                <Button href="/contact/" size="lg" variant="gold" arrow className="max-sm:w-full">
                  Discuss Your Project
                </Button>
                <Button href={work.length > 0 ? "#work" : "/services/"} size="lg" variant="outline-inverse" className="max-sm:w-full">
                  {work.length > 0 ? "See Related Work" : "Explore All Services"}
                </Button>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-lifted ring-1 ring-gold/30 lg:aspect-[5/4]">
                <Photo photo={page.hero.photo} sizes="(min-width: 1024px) 46vw, 100vw" priority className="absolute inset-0 size-full" style={page.hero.photoPosition ? { objectPosition: page.hero.photoPosition } : undefined} />
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(200deg,transparent_40%,rgb(10_23_48/0.6))]" />
              </div>
              <ServiceMotif motif={page.motif} className="absolute -right-2 -bottom-10 hidden origin-bottom-right scale-[0.8] sm:block lg:-right-6 lg:-bottom-12 lg:scale-90 xl:scale-100" />
            </div>
          </div>
        </Container>
      </Section>

      {/* B. The business challenge */}
      <Section spacing="sm" aria-labelledby="challenge-heading" className="pt-section">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-5">
            <Eyebrow rule>The challenge</Eyebrow>
            <Heading as="h2" size="h2" id="challenge-heading" className="mt-stack-sm">
              {page.challenge.heading}
            </Heading>
            <p className="mt-stack text-body-lg text-slate">{page.challenge.intro}</p>
          </div>
          <ul className="grid gap-px overflow-clip rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:col-span-7">
            {page.challenge.points.map((point, i) => (
              <li key={point.title} className="bg-white p-card">
                <span className="font-display text-h3 text-gold-ink italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-display text-h4 text-deep">{point.title}</h3>
                <p className="mt-1.5 text-body-sm text-slate">{point.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* C. What we offer */}
      <Section tone="ice" spacing="sm" aria-labelledby="offer-heading" className="overflow-x-clip">
        <MediaTexture src={textures.wireframe} opacity={0.05} className="inset-x-0 top-0 h-96 [mask-image:linear-gradient(180deg,#000,transparent)]" />
        <Container>
          <div className="flex flex-col gap-stack lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow rule>What we offer</Eyebrow>
              <Heading as="h2" size="h2" id="offer-heading" className="mt-stack-sm">
                {service.title.split(" & ")[0]} <Accent>services</Accent>
              </Heading>
            </div>
            <p className="max-w-xl text-body text-slate">{page.offer.intro}</p>
          </div>
          <ul className="mt-stack-lg grid gap-layout md:grid-cols-2 lg:grid-cols-3">
            {page.offer.groups.map((group, i, all) => (
              <li
                key={group.title}
                className={cn(
                  "group flex flex-col rounded-xl bg-white p-card shadow-soft ring-1 ring-line/70 transition-[translate,box-shadow] duration-(--duration-slow) ease-out-expo hover:-translate-y-1 hover:shadow-lifted",
                  /* Fill the last row when the count leaves a gap */
                  all.length % 3 === 2 && i === all.length - 1 && "lg:col-span-2",
                  all.length % 2 === 1 && i === all.length - 1 && "md:max-lg:col-span-2",
                )}
              >
                
                <span aria-hidden="true" className="h-0.5 w-10 bg-gold transition-[width] duration-(--duration-slow) group-hover:w-16" />
                <h3 className="mt-stack-sm font-display text-h4 text-deep">{group.title}</h3>
                <p className="mt-1.5 text-body-sm text-slate">{group.body}</p>
                <ul className="mt-stack-sm flex flex-col gap-1.5 border-t border-line pt-stack-sm">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-body-sm text-ink">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={2.5} />
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* D. Our approach */}
      <Section tone="deep" spacing="sm" aria-labelledby="approach-heading" className="overflow-x-clip">
        <Container>
          <Eyebrow rule tone="inverse">Our approach</Eyebrow>
          <Heading as="h2" size="h2" id="approach-heading" tone="inverse" className="mt-stack-sm max-w-3xl">
            From brief to <Accent variant="gold-inverse">finished work.</Accent>
          </Heading>
          <ol className="relative mt-stack-lg grid gap-layout md:grid-cols-2 lg:grid-cols-4">
            <span aria-hidden="true" className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gold/40 lg:block" />
            {page.approach.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="relative grid size-12 place-items-center rounded-pill bg-gold font-display text-h4 text-night">{i + 1}</span>
                <h3 className="mt-stack-sm font-display text-h4 text-white">{step.title}</h3>
                <p className="mt-1.5 text-body-sm text-white/80">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* E. Why Mota Content Media */}
      <Section spacing="sm" aria-labelledby="why-heading">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-4">
            <Eyebrow rule>Why {site.name}</Eyebrow>
            <Heading as="h2" size="h2" id="why-heading" className="mt-stack-sm">
              {page.why.intro}
            </Heading>
          </div>
          <ul className="grid gap-x-8 gap-y-stack sm:grid-cols-2 lg:col-span-8">
            {page.why.pillars.map((pillar) => (
              <li key={pillar.title} className="border-t-2 border-gold pt-stack-sm">
                <h3 className="font-display text-h4 text-deep">{pillar.title}</h3>
                <p className="mt-1.5 text-body text-slate">{pillar.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* F. Relevant work */}
      <Section tone="night" spacing="sm" id="work" aria-labelledby="work-heading" className="scroll-mt-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-stack">
            <div>
              <Eyebrow rule tone="inverse">Relevant work</Eyebrow>
              <Heading as="h2" size="h2" id="work-heading" tone="inverse" className="mt-stack-sm">
                Related <Accent variant="gold-inverse">projects</Accent>
              </Heading>
            </div>
            <Button href="/work/" variant="outline-inverse" arrow>
              Explore Our Portfolio
            </Button>
          </div>
          {work.length > 0 ? (
            <ul className="mt-stack-lg grid gap-layout md:grid-cols-2 lg:grid-cols-3">
              {work.map((project) => (
                <li key={project.slug}>
                  <ProjectTile project={project} tone="dark" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-stack-lg flex flex-col items-start gap-stack overflow-hidden rounded-xl p-card ring-1 ring-white/15 md:flex-row md:items-center md:p-card-lg">
              <ServiceMotif motif={page.motif} className="shrink-0 scale-90" />
              <div>
                <p className="font-display text-h3 text-white">Project presentations coming soon</p>
                <p className="mt-2 max-w-xl text-body text-white/80">{page.workPlaceholder}</p>
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* G. FAQs */}
      <Section spacing="sm" aria-labelledby="faq-heading">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-4">
            <Eyebrow rule>Questions</Eyebrow>
            <Heading as="h2" size="h2" id="faq-heading" className="mt-stack-sm">
              Frequently asked <Accent>questions</Accent>
            </Heading>
          </div>
          <div className="divide-y divide-line border-y border-line lg:col-span-8">
            {page.faqs.map((faq) => (
              <details key={faq.q} className="group py-stack-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-h4 text-deep marker:hidden [&::-webkit-details-marker]:hidden">
                  <h3 className="text-pretty">{faq.q}</h3>
                  <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-gold-ink transition-transform duration-(--duration-base) group-open:rotate-180" />
                </summary>
                <p className="mt-stack-xs max-w-2xl pr-8 text-body text-slate">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      {/* H. Enquiry */}
      <Section tone="deep" spacing="sm" aria-labelledby="cta-heading" className="overflow-clip">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(40%_70%_at_100%_100%,rgb(196_154_80/0.22),transparent_70%)]" />
        <Container>
          <div className="flex flex-col gap-stack-lg lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-label tracking-[0.16em] text-gold uppercase">Have a project in mind?</p>
              <Heading as="h2" size="h1" id="cta-heading" tone="inverse" className="mt-stack-sm">
                {page.cta.heading}
              </Heading>
              <p className="mt-stack text-body-lg text-white/85">{page.cta.body}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Button href="/contact/" size="lg" variant="gold" arrow className="max-sm:w-full">
                Let&rsquo;s Work Together
              </Button>
              <Button href={site.contact.emailHref} size="lg" variant="outline-inverse" className="max-sm:w-full">
                Email Us
              </Button>
            </div>
          </div>

          {related.length > 0 && (
            <nav aria-label="Related services" className="mt-section-sm border-t border-white/15 pt-stack-lg">
              <p className="text-label text-white/60 uppercase">Related services</p>
              <ul className="mt-stack-sm grid gap-layout md:grid-cols-2">
                {related.map((r) => {
                  const RelatedIcon = r.icon;
                  return (
                    <li key={r.slug}>
                      <Link href={serviceHref(r.slug)} className="group flex items-center gap-4 rounded-lg bg-white/5 p-5 ring-1 ring-white/10 transition-colors hover:bg-white/10">
                        <span className="grid size-11 shrink-0 place-items-center rounded-pill text-gold ring-1 ring-gold/40">
                          <RelatedIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                        </span>
                        <span className="flex-1">
                          <span className="block font-display text-h4 text-white">{r.title}</span>
                          <span className="block text-body-sm text-white/70">{r.description}</span>
                        </span>
                        <ArrowRightIcon className="text-gold transition-transform group-hover:translate-x-1" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </Container>
      </Section>
    </>
  );
}
