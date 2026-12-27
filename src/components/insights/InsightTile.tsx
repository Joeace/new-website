import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import { ArrowRightIcon } from "@/components/ui/Icon";
import { type Insight, insightCategoryLabel, insightHref, readingTime } from "@/content/insights";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const formatInsightDate = (iso: string) => dateFormat.format(new Date(`${iso}T12:00:00Z`));

/** An article preview. "feature" is the large lead story; the title is a stretched link. */
export function InsightTile({ insight, variant = "card", headingLevel: H = "h3" }: { insight: Insight; variant?: "card" | "feature"; headingLevel?: "h2" | "h3" }) {
  const feature = variant === "feature";
  return (
    <article
      className={cn(
        "group relative flex h-full overflow-hidden rounded-xl bg-white shadow-soft ring-1 ring-line/70 transition-[translate,box-shadow] duration-(--duration-slow) ease-out-expo hover:-translate-y-1 hover:shadow-lifted",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-electric",
        feature ? "flex-col lg:grid lg:grid-cols-12" : "flex-col",
      )}
    >
      <div className={cn("relative overflow-hidden", feature ? "aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[26rem]" : "aspect-[16/10]")}>
        <Photo
          photo={insight.cover}
          alt=""
          sizes={feature ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"}
          className="absolute inset-0 size-full transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]"
        />
        <span className="absolute top-4 left-4 inline-flex h-7 items-center rounded-pill bg-night/80 px-3 text-[0.75rem] font-medium text-champagne ring-1 ring-gold/50 backdrop-blur-md">
          {insightCategoryLabel(insight.category)}
        </span>
      </div>
      <div className={cn("flex flex-1 flex-col p-card", feature && "lg:col-span-5 lg:justify-center lg:p-card-lg")}>
        <p className="text-body-sm text-muted">
          <time dateTime={insight.date}>{formatInsightDate(insight.date)}</time>
          <span aria-hidden="true"> · </span>
          {readingTime(insight)}
        </p>
        <H className={cn("mt-2 font-display text-pretty text-deep transition-colors group-hover:text-interactive", feature ? "text-h2" : "text-h4")}>
          <Link href={insightHref(insight.slug)} className="outline-none after:absolute after:inset-0 after:content-['']">
            {insight.title}
          </Link>
        </H>
        <p className={cn("mt-stack-xs text-slate", feature ? "text-body-lg" : "line-clamp-3 text-body-sm")}>{insight.excerpt}</p>
        <span aria-hidden="true" className="mt-auto inline-flex items-center gap-2 pt-stack text-button text-interactive">
          Read article
          <ArrowRightIcon className="transition-transform duration-(--duration-base) ease-out-expo group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
