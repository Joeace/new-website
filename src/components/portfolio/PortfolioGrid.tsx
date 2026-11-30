"use client";

import { useState } from "react";
import { type PortfolioCategory, portfolioCategories, type Project } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { ProjectTile } from "./ProjectTile";

/*
 * Rhythm for the visible projects, repeating every five (12-column grid):
 *   wide (7) + tall (5), then three equal (4 + 4 + 4).
 */
const rhythm = [
  { span: "md:col-span-2 lg:col-span-7", media: "aspect-[4/3] md:aspect-[16/10]", sizes: "(min-width: 1024px) 58vw, 100vw" },
  { span: "md:col-span-2 lg:col-span-5", media: "aspect-[4/3] md:aspect-[16/10] lg:aspect-[4/5]", sizes: "(min-width: 1024px) 42vw, 100vw" },
  { span: "lg:col-span-4", media: "aspect-[4/3]", sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" },
  { span: "lg:col-span-4", media: "aspect-[4/3]", sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" },
  { span: "md:col-span-2 lg:col-span-4", media: "aspect-[4/3] md:aspect-[16/9] lg:aspect-[4/3]", sizes: "(min-width: 1024px) 33vw, 100vw" },
];

type Filter = "all" | PortfolioCategory;

/**
 * Category filters plus the project grid. Filters are toggle buttons
 * (aria-pressed) and only appear for categories that have projects; the
 * result count is announced politely. Without JavaScript every project shows.
 */
export function PortfolioGrid({ projects }: { projects: readonly Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const filters = [
    { id: "all" as const, label: "All Projects", count: projects.length },
    ...portfolioCategories
      .map((c) => ({ ...c, count: projects.filter((p) => p.categories.includes(c.id)).length }))
      .filter((c) => c.count > 0),
  ];
  const visible = filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter));
  const active = filters.find((f) => f.id === filter);

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="-mx-gutter flex gap-2 overflow-x-auto px-gutter pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {filters.map((f) => {
          const pressed = f.id === filter;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => setFilter(f.id)}
              className={cn(
                "inline-flex h-11 shrink-0 items-center gap-2 rounded-pill px-4 text-body-sm font-medium whitespace-nowrap transition-colors duration-(--duration-base)",
                pressed ? "bg-deep text-white" : "bg-white text-deep ring-1 ring-line hover:ring-gold",
              )}
            >
              {f.label}
              <span className={cn("rounded-pill px-1.5 text-[0.75rem] tabular-nums", pressed ? "bg-gold text-night" : "bg-ice text-muted")}>{f.count}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
        {filter !== "all" && active ? ` in ${active.label}` : ""}
      </p>

      <ul className="mt-stack-lg grid gap-x-layout gap-y-section-sm md:grid-cols-2 md:gap-y-stack-lg lg:grid-cols-12 lg:gap-y-section-sm">
        {visible.map((project, index) => {
          const slot = rhythm[index % rhythm.length];
          return (
            <li key={project.slug} className={slot.span}>
              <ProjectTile project={project} mediaClassName={slot.media} sizes={slot.sizes} headingLevel="h2" />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
