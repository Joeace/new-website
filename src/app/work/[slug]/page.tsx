import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TestimonialCard } from "@/components/cards/TestimonialCard";
import { ClientLogo } from "@/components/clients/ClientLogo";
import { ProjectCover } from "@/components/portfolio/ProjectCover";
import { ProjectShowcase } from "@/components/portfolio/ProjectShowcase";
import { ProjectTile } from "@/components/portfolio/ProjectTile";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { getClient } from "@/content/clients";
import { trust } from "@/content/home";
import { categoryLabel, getProject, projects, statusCopy } from "@/content/portfolio";
import { cn } from "@/lib/utils";

// Only the known projects exist; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  const client = project && getClient(project.client);
  return project && client ? { title: `${client.name}: ${project.title}`, description: project.summary } : {};
}

/* Approved client testimonials, matched to projects where the organisation is confirmed. */
const testimonials: Record<string, (typeof trust.testimonials)[number]> = {
  "paint2home-social-media": trust.testimonials[0],
  "globe-exchange-brand-refresh": trust.testimonials[1],
};

/**
 * Project presentation template:
 *   1. Introduction: brand, title, summary and facts (verified only), cover
 *   2. Background, objective (where supported), known work, presentation contents
 *   3. Visual presentation (industry-specific mockups)
 *   4. Summary, approved testimonial where one exists
 *   5. More projects and a call to action
 */
export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  const client = project && getClient(project.client);
  if (!project || !client) notFound();

  const light = project.theme.ink === "light";
  const status = statusCopy[project.status];
  const index = projects.indexOf(project);
  const more = [1, 2, 3].map((n) => projects[(index + n) % projects.length]);
  const testimonial = testimonials[project.slug];

  const facts = [
    { term: "Client", value: client.name },
    client.industry && { term: "Industry", value: client.industry },
    project.categories.length > 0 && { term: "Disciplines", value: project.categories.map(categoryLabel).join(", ") },
    { term: "Presentation", value: status.label },
  ].filter(Boolean) as { term: string; value: string }[];

  return (
    <>
      {/* 1. Introduction */}
      <section aria-labelledby="project-title" className={cn("relative isolate overflow-clip pt-stack-lg pb-section-sm", light ? "text-white" : "text-ink")} style={{ backgroundColor: project.theme.background }}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-60" style={{ background: `radial-gradient(45% 60% at 100% 0%, ${project.theme.accent}33, transparent 70%)` }} />
        <Container>
          <Link href="/work/" className={cn("inline-flex items-center gap-2 rounded-xs text-body-sm font-medium", light ? "text-white/80 hover:text-white" : "text-slate hover:text-deep")}>
            <ArrowLeft aria-hidden="true" className="size-4" /> All projects
          </Link>

          <div className="mt-stack-lg grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-8">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex rounded-md bg-white px-3 py-2 shadow-soft">
                  <ClientLogo client={client} variant="inline" className="[&_img]:max-h-7 [&_span]:text-h4" />
                </span>
                <span className="inline-flex h-7 items-center rounded-pill bg-night/85 px-3 text-[0.75rem] font-medium text-champagne ring-1 ring-gold/50">{status.label}</span>
              </div>
              <h1 id="project-title" className={cn("mt-stack font-display text-h1 text-balance", light ? "text-white" : "text-deep")}>
                {project.title}
              </h1>
              <p className={cn("mt-stack max-w-2xl text-body-lg", light ? "text-white/85" : "text-slate")}>{project.summary}</p>
            </div>

            <dl className={cn("grid content-start gap-4 rounded-xl p-card lg:col-span-4 lg:col-start-9", light ? "bg-white/8 ring-1 ring-white/15" : "bg-white/70 ring-1 ring-line")}>
              {facts.map((f) => (
                <div key={f.term}>
                  <dt className={cn("text-label uppercase", light ? "text-gold" : "text-gold-ink")}>{f.term}</dt>
                  <dd className="mt-1 text-body-sm font-medium">{f.value}</dd>
                </div>
              ))}
              {client.website && (
                <div>
                  <dt className={cn("text-label uppercase", light ? "text-gold" : "text-gold-ink")}>Website</dt>
                  <dd className="mt-1 text-body-sm font-medium">
                    <a href={client.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">
                      {client.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      <ArrowUpRight aria-hidden="true" className="size-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="relative mt-stack-lg aspect-[4/3] overflow-hidden rounded-xl shadow-lifted md:aspect-[21/9]">
            <ProjectCover project={project} client={client} sizes="100vw" priority />
          </div>
        </Container>
      </section>

      {/* 2. The project */}
      <Section spacing="sm" aria-label="About the project">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:gap-x-8">
          <div className="flex flex-col gap-stack lg:col-span-7">
            <div>
              <h2 className="font-display text-h3 text-deep">Background</h2>
              <p className="mt-stack-sm text-body-lg text-slate">{project.background}</p>
            </div>
            {project.objective && (
              <div>
                <h2 className="font-display text-h3 text-deep">Communication objective</h2>
                <p className="mt-stack-sm text-body-lg text-slate">{project.objective}</p>
              </div>
            )}
            <p className="flex items-start gap-3 rounded-lg bg-ice px-4 py-3 text-body-sm text-slate ring-1 ring-gold/40">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={2} />
              {status.note}
            </p>
          </div>

          <div className="grid content-start gap-stack lg:col-span-4 lg:col-start-9">
            <div>
              <h2 className="text-label text-gold-ink uppercase">Work &amp; deliverables</h2>
              {project.knownWork.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-2">
                  {project.knownWork.map((item) => (
                    <li key={item} className="flex items-center gap-3 border-b border-line pb-2 font-display text-body-lg text-deep">
                      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-pill bg-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-body text-slate">Being confirmed with the client.</p>
              )}
            </div>
            <div>
              <h2 className="text-label text-gold-ink uppercase">This presentation shows</h2>
              <ul className="mt-3 flex flex-col gap-1.5 text-body-sm text-slate">
                {project.presentation.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Visual presentation */}
      <Section tone="ice" spacing="sm" aria-labelledby="presentation-heading">
        <Container>
          <h2 id="presentation-heading" className="font-display text-h2 text-deep">
            The <span className="text-accent">presentation</span>
          </h2>
          <div className="mt-stack-lg">
            <ProjectShowcase slug={project.slug} />
          </div>
        </Container>
      </Section>

      {/* 3b. Campaign focus and contribution (qualitative; shown where no analytics are held) */}
      {project.focus && (
        <Section spacing="sm" aria-labelledby="focus-heading" className="pb-0">
          <Container>
            <h2 id="focus-heading" className="font-display text-h2 text-deep">
              Campaign Focus &amp; <span className="text-accent">Contribution</span>
            </h2>
            <ul className="mt-stack-lg grid gap-px overflow-clip rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-3">
              {project.focus.map((item, n) => (
                <li key={item.title} className="bg-white p-card">
                  <span className="font-display text-h3 text-gold-ink italic">{String(n + 1).padStart(2, "0")}</span>
                  <p className="mt-2 font-display text-h4 text-deep">{item.title}</p>
                  <p className="mt-1 text-body-sm text-slate">{item.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-stack-sm text-body-sm text-muted">Qualitative focus of the work. No analytics are published here.</p>
          </Container>
        </Section>
      )}

      {/* 4. Summary */}
      <Section spacing="sm" aria-labelledby="summary-heading">
        <Container className="grid gap-y-stack-lg lg:grid-cols-12 lg:items-center lg:gap-x-8">
          <div className="lg:col-span-7">
            <h2 id="summary-heading" className="text-label text-gold-ink uppercase">Project summary</h2>
            <p className="mt-stack-sm border-l-[3px] border-gold pl-6 font-display text-h3 text-pretty text-deep">{project.closing}</p>
          </div>
          {testimonial && (
            <div className="lg:col-span-5">
              <TestimonialCard size="compact" quote={testimonial.quote} name={testimonial.organisation} role={testimonial.context} />
            </div>
          )}
        </Container>
      </Section>

      {/* 5. More work */}
      <Section tone="night" spacing="sm" aria-labelledby="more-heading">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-stack">
            <h2 id="more-heading" className="font-display text-h2 text-white">
              More <span className="text-accent-inverse">work</span>
            </h2>
            <Button href="/work/" variant="outline-inverse" arrow>
              All projects
            </Button>
          </div>
          <ul className="mt-stack-lg grid gap-layout md:grid-cols-3">
            {more.map((item) => (
              <li key={item.slug}>
                <ProjectTile project={item} tone="dark" />
              </li>
            ))}
          </ul>
          <div className="mt-section-sm flex flex-col items-start gap-stack border-t border-white/10 pt-stack-lg md:flex-row md:items-center md:justify-between">
            <p className="font-display text-h3 text-white">
              Your Next Big Idea Deserves <span className="text-accent-inverse">the Right Creative Partner.</span>
            </p>
            <Button href="/contact/" size="lg" variant="gold" arrow className="max-sm:w-full">
              Start a Project
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
