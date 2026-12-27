import type { Metadata } from "next";
import { InsightsIndex } from "@/components/insights/InsightsIndex";
import { InsightTile } from "@/components/insights/InsightTile";
import { MediaTexture } from "@/components/media/MediaTexture";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { sortedInsights } from "@/content/insights";
import { textures } from "@/content/media";

const description = "Articles and perspectives on content, creativity and digital marketing.";

export const metadata: Metadata = { title: "Insights", description };

/** Insights: the lead article, then every article with topic filters. */
export default function InsightsPage() {
  const featured = sortedInsights.find((i) => i.featured) ?? sortedInsights[0];

  return (
    <>
      <Section tone="glow" spacing="none" aria-labelledby="insights-title" grid className="overflow-x-clip pt-section-sm pb-stack-lg">
        <MediaTexture src={textures.books} opacity={0.05} className="inset-y-0 right-0 w-full [mask-image:linear-gradient(90deg,transparent,#000_60%)] lg:w-1/2" />
        <Container>
          <Eyebrow rule>Insights</Eyebrow>
          <Heading as="h1" size="display" id="insights-title" className="mt-stack max-w-4xl">
            Ideas on Content, Creativity <Accent>&amp; Marketing.</Accent>
          </Heading>
          <p className="mt-stack max-w-2xl text-body-lg text-slate">
            {description} Practical guidance from Mota Content Media for businesses, brands and creators.
          </p>
        </Container>
      </Section>

      <Section spacing="none" aria-label="Featured article" className="pb-section-sm">
        <Container>
          <InsightTile insight={featured} variant="feature" headingLevel="h2" />
        </Container>
      </Section>

      <Section tone="ice" spacing="sm" aria-labelledby="all-articles">
        <Container>
          <h2 id="all-articles" className="mb-stack font-display text-h2 text-deep">
            All <span className="text-accent">articles</span>
          </h2>
          <InsightsIndex insights={sortedInsights} />
        </Container>
      </Section>
    </>
  );
}
