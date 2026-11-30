import Link from "next/link";
import { ClientLogo } from "@/components/clients/ClientLogo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Accent, Eyebrow, Heading } from "@/components/ui/Heading";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { clients } from "@/content/clients";
import { clientShowcase } from "@/content/home";
import { projects, workHref } from "@/content/portfolio";

/**
 * "Brands we've worked with": the twelve client brands in a calm,
 * hairline-ruled grid (4 x 3 on desktop, 3 x 4 on tablets, 2 x 6 on phones).
 * Official logos keep their own colours; brands without a verified logo show
 * a typographic wordmark. Each tile opens that brand's project presentation.
 * No endorsements are implied.
 */
export function HomeClients() {
  return (
    <Section id="clients" aria-labelledby="clients-heading" spacing="sm">
      <Container>
        <div className="grid gap-y-stack lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <div className="scroll-reveal lg:col-span-6">
            <Eyebrow rule>{clientShowcase.eyebrow}</Eyebrow>
            <Heading as="h2" size="h2" id="clients-heading" className="mt-stack-sm">
              {clientShowcase.heading.lead} <Accent>{clientShowcase.heading.accent}</Accent>
            </Heading>
          </div>
          <div className="scroll-reveal [--reveal-offset:48px] lg:col-span-6">
            <Text>{clientShowcase.body}</Text>
            <Button href={clientShowcase.link.href} variant="text" className="mt-stack-sm">
              {clientShowcase.link.label}
            </Button>
          </div>
        </div>

        <ul aria-label="Client brands" className="mt-stack-lg grid scroll-reveal grid-cols-2 gap-px overflow-clip rounded-xl bg-line ring-1 ring-line [--reveal-offset:32px] md:grid-cols-3 lg:grid-cols-4">
          {clients.map((client) => {
            const project = projects.find((p) => p.client === client.slug);
            return (
              <li key={client.slug}>
                {project ? (
                  <Link href={workHref(project.slug)} aria-label={`${client.name}: view the project presentation`} className="block outline-offset-[-3px]">
                    <ClientLogo client={client} />
                  </Link>
                ) : (
                  <ClientLogo client={client} />
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
