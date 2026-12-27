"use client";

import { useState } from "react";
import { type Insight, type InsightCategory, insightCategories } from "@/content/insights";
import { cn } from "@/lib/utils";
import { InsightTile } from "./InsightTile";

/** Category filters and the article grid. Without JavaScript every article shows. */
export function InsightsIndex({ insights }: { insights: readonly Insight[] }) {
  const [filter, setFilter] = useState<"all" | InsightCategory>("all");
  const visible = filter === "all" ? insights : insights.filter((i) => i.category === filter);
  const filters = [{ id: "all" as const, label: "All Articles", count: insights.length }, ...insightCategories.map((c) => ({ ...c, count: insights.filter((i) => i.category === c.id).length }))];

  return (
    <div>
      <div role="group" aria-label="Filter articles by topic" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "inline-flex h-11 items-center gap-2 rounded-pill px-4 text-body-sm font-medium transition-colors",
              filter === f.id ? "bg-deep text-white" : "bg-white text-deep ring-1 ring-line hover:ring-gold",
            )}
          >
            {f.label}
            <span className={cn("rounded-pill px-1.5 text-[0.75rem] tabular-nums", filter === f.id ? "bg-gold text-night" : "bg-ice text-muted")}>{f.count}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        Showing {visible.length} articles
      </p>
      <ul className="mt-stack-lg grid gap-layout md:grid-cols-2 lg:grid-cols-3">
        {visible.map((insight) => (
          <li key={insight.slug}>
            <InsightTile insight={insight} />
          </li>
        ))}
      </ul>
    </div>
  );
}
