import { Photo } from "@/components/media/Photo";
import type { Client } from "@/content/clients";
import type { Project } from "@/content/portfolio";
import { cn } from "@/lib/utils";

type ProjectCoverProps = {
  project: Project;
  client: Client;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * A project's cover: its photograph under a soft grade in the project's
 * colour, or, for projects without confirmed imagery, a designed typographic
 * cover (brand name set large in the project colours).
 */
export function ProjectCover({ project, client, sizes, priority, className }: ProjectCoverProps) {
  const { theme } = project;

  if (!project.cover) {
    return (
      <div
        aria-hidden="true"
        className={cn("absolute inset-0 grid place-items-center overflow-hidden", className)}
        style={{ backgroundColor: theme.background }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_20%,rgb(255_255_255/0.14),transparent_70%)]" />
        <svg viewBox="0 0 200 200" className="absolute -right-[10%] -bottom-[30%] w-[70%] opacity-25" style={{ color: theme.accent }}>
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
        </svg>
        <span
          className="relative px-[8%] text-center font-display text-[clamp(2rem,1.2rem+4vw,4.5rem)] leading-none font-medium tracking-[-0.02em] italic"
          style={{ color: theme.ink === "light" ? "#ffffff" : "#123b70" }}
        >
          {client.name}
          <span className="mx-auto mt-4 block h-px w-16" style={{ backgroundColor: theme.accent }} />
        </span>
      </div>
    );
  }

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)} style={{ backgroundColor: theme.background }}>
      <Photo
        photo={project.cover}
        sizes={sizes}
        priority={priority}
        alt=""
        className="size-full transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(10_23_48/0.55))]" />
    </div>
  );
}
