import type { Metadata } from "next";
import { ArrowLeft, Lightbulb } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatInsightDate, InsightTile } from "@/components/insights/InsightTile";
import { Photo } from "@/components/media/Photo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { type Block, getInsight, insightCategoryLabel, insights, readingTime, sortedInsights } from "@/content/insights";
import { getService, serviceHref } from "@/content/services";
import { site } from "@/content/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return insights.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const insight = getInsight(slug);
  return insight
    ? { title: insight.title, description: insight.excerpt, openGraph: { type: "article", title: insight.title, description: insight.excerpt, publishedTime: insight.date } }
    : {};
}

function renderBlock(block: Block, i: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={i} className="mt-stack-lg font-display text-h3 text-deep first:mt-0 md:mt-section-sm">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={i} className="mt-stack-lg font-display text-h4 text-deep">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p key={i} className="mt-stack text-body-lg leading-relaxed text-slate">
          {block.text}
        </p>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List key={i} className={`mt-stack flex flex-col gap-2.5 pl-6 text-body-lg text-slate marker:text-gold-ink ${block.ordered ? "list-decimal marker:font-semibold" : "list-disc"}`}>
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              {item}
            </li>
          ))}
        </List>
      );
    }
    case "quote":
      return (
        <blockquote key={i} className="my-section-sm border-l-[3px] border-gold pl-6 font-display text-h3 text-pretty text-deep italic md:pl-8">
          {block.text}
        </blockquote>
      );
    case "tip":
      return (
        <aside key={i} className="mt-stack-lg flex gap-4 rounded-xl bg-ice p-card ring-1 ring-gold/40">
          <Lightbulb aria-hidden="true" className="size-6 shrink-0 text-gold-ink" strokeWidth={1.75} />
          <div>
            <p className="font-display text-h4 text-deep">{block.title}</p>
            <p className="mt-1 text-body text-slate">{block.text}</p>
          </div>
        </aside>
      );
  }
}

/** Article template: header, cover, body, related service and further reading. */
export default async function InsightPage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const insight = getInsight(slug);
  if (!insight) notFound();

  const service = getService(insight.service);
  const others = sortedInsights.filter((i) => i.slug !== insight.slug);
  const more = [...others.filter((i) => i.category === insight.category), ...others.filter((i) => i.category !== insight.category)].slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: insight.title,
    description: insight.excerpt,
    datePublished: insight.date,
    author: { "@type": "Organization", name: site.name },
    publisher: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <article aria-labelledby="article-title">
        <Section tone="glow" spacing="none" grid className="pt-stack-lg pb-stack-lg">
          <Container width="narrow">
            <Link href="/insights/" className="inline-flex items-center gap-2 rounded-xs text-body-sm font-medium text-slate hover:text-deep">
              <ArrowLeft aria-hidden="true" className="size-4" /> All insights
            </Link>
            <p className="mt-stack-lg text-label tracking-[0.16em] text-gold-ink uppercase">{insightCategoryLabel(insight.category)}</p>
            <h1 id="article-title" className="mt-stack-sm font-display text-h1 text-balance text-deep">
              {insight.title}
            </h1>
            <p className="mt-stack text-body-lg text-slate">{insight.excerpt}</p>
            <p className="mt-stack flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-stack-sm text-body-sm text-muted">
              <span className="font-semibold text-deep">{site.name}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={insight.date}>{formatInsightDate(insight.date)}</time>
              <span aria-hidden="true">·</span>
              {readingTime(insight)}
            </p>
          </Container>
        </Section>

        <Container width="content" className="pb-stack-lg">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl shadow-lifted md:aspect-[21/9]">
            <Photo photo={insight.cover} sizes="100vw" priority className="absolute inset-0 size-full" />
          </div>
        </Container>

        <Container width="prose" className="pt-stack pb-section-sm">{insight.body.map(renderBlock)}</Container>
      </article>

      {service && (
        <Section tone="deep" spacing="sm" aria-labelledby="help-heading">
          <Container width="narrow" className="flex flex-col gap-stack md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-label tracking-[0.16em] text-gold uppercase">Need a hand?</p>
              <h2 id="help-heading" className="mt-2 font-display text-h3 text-white">
                Explore our {service.title} services
              </h2>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Button href={serviceHref(service.slug)} variant="gold" arrow className="max-sm:w-full">
                View Service
              </Button>
              <Button href="/contact/" variant="outline-inverse" className="max-sm:w-full">
                Start a Project
              </Button>
            </div>
          </Container>
        </Section>
      )}

      <Section tone="ice" spacing="sm" aria-labelledby="more-heading">
        <Container>
          <h2 id="more-heading" className="font-display text-h2 text-deep">
            Keep <span className="text-accent">reading</span>
          </h2>
          <ul className="mt-stack-lg grid gap-layout md:grid-cols-2 lg:grid-cols-3">
            {more.map((item) => (
              <li key={item.slug}>
                <InsightTile insight={item} />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
