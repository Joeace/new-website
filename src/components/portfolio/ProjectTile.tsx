import Link from "next/link";
import type { CSSProperties } from "react";
import { ClientLogo } from "@/components/clients/ClientLogo";
import { ArrowRightIcon } from "@/components/ui/Icon";
import { getClient } from "@/content/clients";
import { categoryLabel, type Project, statusCopy, workHref } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { ProjectCover } from "./ProjectCover";

type ProjectTileProps = {
  project: Project;
  /** Aspect classes for the cover, to vary the grid rhythm. */
  mediaClassName?: string;
  sizes?: string;
  /** "light" on white and ice sections, "dark" on night sections. */
  tone?: "light" | "dark";
  headingLevel?: "h2" | "h3";
  className?: string;
  style?: CSSProperties;
};

/**
 * A portfolio entry: cover, client mark, status, brand, title, summary,
 * deliverables and a link to the full presentation. The title is a
 * stretched link, so the whole tile is one accessible link.
 */
export function ProjectTile({
  project,
  mediaClassName = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  tone = "light",
  headingLevel: Heading = "h3",
  className,
  style,
}: ProjectTileProps) {
  const client = getClient(project.client);
  if (!client) return null;
  const dark = tone === "dark";
  const deliverables = project.knownWork.length > 0 ? project.knownWork : ["Deliverables being confirmed"];

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col has-[.stretched-link:focus-visible]:outline-2 has-[.stretched-link:focus-visible]:outline-offset-4 has-[.stretched-link:focus-visible]:outline-electric",
        className,
      )}
      style={style}
    >
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-xl shadow-soft transition-[translate,box-shadow] duration-(--duration-slow) ease-out-expo group-hover:-translate-y-1 group-hover:shadow-lifted",
          dark ? "ring-1 ring-white/10" : "ring-1 ring-line/70",
          mediaClassName,
        )}
      >
        <ProjectCover project={project} client={client} sizes={sizes} />
        <span className="absolute top-4 left-4 inline-flex h-7 items-center rounded-pill bg-night/80 px-3 text-[0.75rem] font-medium text-champagne ring-1 ring-gold/50 backdrop-blur-md">
          {statusCopy[project.status].label}
        </span>
        <span className="absolute bottom-4 left-4 inline-flex max-w-[70%] items-center rounded-md bg-white/95 px-3 py-2 shadow-soft backdrop-blur-sm">
          <ClientLogo client={client} variant="inline" className="[&_img]:max-h-6 [&>span]:text-body [&_span]:text-body" />
        </span>
      </div>

      <div className="flex flex-1 flex-col pt-5">
        <p className={cn("text-label", dark ? "text-gold" : "text-gold-ink")}>
          {/* Brand names keep their own capitalisation (e.g. PAINT2home); only the category is uppercased. */}
          <span className="font-semibold tracking-[0.04em]">{client.name}</span>
          {project.categories.length > 0 && <span className={cn("uppercase", dark ? "text-white/50" : "text-muted")}> · {categoryLabel(project.categories[0])}</span>}
        </p>
        <Heading className={cn("mt-2 font-display text-h3 text-pretty transition-colors duration-(--duration-base)", dark ? "text-white group-hover:text-champagne" : "text-deep group-hover:text-interactive")}>
          <Link href={workHref(project.slug)} className="stretched-link outline-none">
            {project.title}
          </Link>
        </Heading>
        <p className={cn("mt-2 max-w-prose text-body-sm", dark ? "text-white/75" : "text-slate")}>{project.summary}</p>
        <ul aria-label="Deliverables" className="mt-3 flex flex-wrap gap-1.5">
          {deliverables.slice(0, 4).map((item) => (
            <li key={item} className={cn("rounded-pill px-2.5 py-0.5 text-[0.75rem] leading-5", dark ? "text-champagne ring-1 ring-gold/35" : "bg-ice text-deep")}>
              {item}
            </li>
          ))}
        </ul>
        <span aria-hidden="true" className={cn("mt-auto inline-flex items-center gap-2 pt-stack-sm text-button", dark ? "text-gold" : "text-interactive")}>
          View Project
          <ArrowRightIcon className="transition-transform duration-(--duration-base) ease-out-expo group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
