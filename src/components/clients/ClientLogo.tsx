import type { Client } from "@/content/clients";
import { cn } from "@/lib/utils";

type ClientLogoProps = {
  client: Client;
  /** "tile": a consistent showcase area. "inline": just the mark, for headers and chips. */
  variant?: "tile" | "inline";
  /** Inline only: "light" for light backgrounds, "dark" for dark ones (wordmarks only). */
  tone?: "light" | "dark";
  className?: string;
};

/**
 * A client's official logo, unaltered (original colours and proportions,
 * contained, never stretched), or, where no logo is verified, a typographic
 * wordmark of the exact brand name in the site's serif.
 *
 * Logos the brand presents on a coloured ground (e.g. a white logo on brand
 * green) are shown on that colour, as on the brand's own site.
 */
export function ClientLogo({ client, variant = "tile", tone = "light", className }: ClientLogoProps) {
  const { logo, name } = client;
  const square = logo.kind === "image" && logo.shape === "square";

  const mark =
    logo.kind === "image" ? (
      // eslint-disable-next-line @next/next/no-img-element -- static export: original logo files
      <img
        src={logo.src}
        width={logo.width}
        height={logo.height}
        alt={`${name} logo`}
        loading="lazy"
        decoding="async"
        className={cn(
          "h-auto w-auto object-contain",
          square ? "max-w-full" : variant === "tile" ? "max-h-9 max-w-[72%] md:max-h-10" : "max-h-8 max-w-full",
        )}
        /* Square marks (round badges) need more height to read at the same weight as wordmarks. */
        style={square ? { height: variant === "tile" ? "4.75rem" : "2.75rem", maxHeight: "none" } : undefined}
      />
    ) : (
      <span
        className={cn(
          "font-display leading-none font-medium tracking-[-0.01em] text-balance",
          variant === "tile" ? "text-[clamp(1.05rem,0.9rem+0.6vw,1.35rem)] text-deep" : "text-h4",
          variant === "inline" && (tone === "dark" ? "text-white" : "text-deep"),
        )}
      >
        {name}
      </span>
    );

  if (variant === "inline") {
    const ground = logo.kind === "image" && logo.background;
    return (
      <span
        className={cn("inline-flex items-center", ground && "rounded-md px-3 py-2", className)}
        style={ground ? { backgroundColor: logo.background } : undefined}
      >
        {mark}
      </span>
    );
  }

  return (
    <div
      className={cn(
        "group/logo relative grid aspect-[5/3] place-items-center px-4 text-center transition-colors duration-(--duration-base)",
        logo.kind === "image" && logo.background ? "" : "bg-white hover:bg-ice",
        className,
      )}
      style={logo.kind === "image" && logo.background ? { backgroundColor: logo.background } : undefined}
    >
      <div className="grid place-items-center transition-transform duration-(--duration-slow) ease-out-expo group-hover/logo:scale-[1.04]">{mark}</div>
    </div>
  );
}
