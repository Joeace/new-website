import type { ServicePage } from "@/content/service-pages";
import { cn } from "@/lib/utils";

/*
 * Each service page's signature visual: a decorative composition in the brand
 * palette that echoes the discipline (editorial page, waveform, film strip,
 * design grid, post feed, connected channels). Purely decorative and
 * aria-hidden; no platform logos are used.
 */

const lines = (widths: number[], cls = "bg-white/35") =>
  widths.map((w, i) => <span key={i} className={cn("block h-1.5 rounded-pill", cls)} style={{ width: `${w}%` }} />);

function Editorial() {
  return (
    <div className="w-56 rotate-[-3deg] rounded-lg bg-white p-5 shadow-lifted">
      <p className="text-[0.5625rem] tracking-[0.2em] text-gold-ink uppercase">Editorial</p>
      <p className="mt-2 font-display text-xl leading-tight text-deep">
        Words that <span className="text-accent">work</span>
      </p>
      <div className="mt-3 space-y-1.5">{lines([100, 94, 98, 70], "bg-silver")}</div>
      <div className="mt-3 border-l-2 border-gold pl-3 font-display text-[0.8125rem] text-deep italic">&ldquo;Clear is kind.&rdquo;</div>
      <div className="mt-3 space-y-1.5">{lines([96, 88], "bg-silver")}</div>
    </div>
  );
}

function Waveform() {
  const bars = [18, 34, 52, 30, 70, 44, 88, 62, 40, 76, 96, 58, 36, 66, 84, 50, 28, 60, 42, 72, 54, 32, 48, 22];
  return (
    <div className="w-72 rounded-xl bg-night/85 p-5 shadow-lifted ring-1 ring-white/15 backdrop-blur-sm">
      <div className="flex items-center justify-between text-[0.625rem] text-white/70">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-pill bg-gold" /> Mix
        </span>
        <span>L · R</span>
      </div>
      <div className="mt-3 flex h-20 items-center gap-[3px]">
        {bars.map((h, i) => (
          <span key={i} className={cn("flex-1 rounded-pill", i < 11 ? "bg-gold" : "bg-white/40")} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {[60, 82, 45, 70].map((v, i) => (
          <div key={i} className="h-12 rounded-sm bg-white/10 p-1">
            <span className="block w-full rounded-[2px] bg-electric" style={{ height: `${v}%`, marginTop: `${100 - v}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Cinema() {
  return (
    <div className="w-72 rounded-xl bg-night/85 p-3 shadow-lifted ring-1 ring-white/15 backdrop-blur-sm">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn("aspect-video flex-1 rounded-sm", i === 1 ? "bg-gold/80" : "bg-white/20")} />
        ))}
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="flex gap-1">
          <span className="h-3 w-[38%] rounded-[3px] bg-electric" />
          <span className="h-3 w-[24%] rounded-[3px] bg-electric/70" />
          <span className="h-3 w-[30%] rounded-[3px] bg-electric" />
        </div>
        <div className="flex gap-1">
          <span className="h-3 w-[56%] rounded-[3px] bg-gold/80" />
          <span className="h-3 w-[36%] rounded-[3px] bg-gold/60" />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-[0.625rem] text-white/70">
        <span className="grid size-6 place-items-center rounded-pill bg-white text-deep">▶</span>
        <span className="h-1 flex-1 rounded-pill bg-white/25">
          <span className="block h-full w-2/5 rounded-pill bg-gold" />
        </span>
        00:24
      </div>
    </div>
  );
}

function Composition() {
  return (
    <div className="grid w-64 grid-cols-3 grid-rows-3 gap-2 rotate-[2deg]">
      <span className="col-span-2 row-span-2 grid place-items-center rounded-lg bg-white font-display text-5xl text-deep shadow-lifted">Aa</span>
      <span className="rounded-lg bg-gold shadow-soft" />
      <span className="rounded-lg bg-electric shadow-soft" />
      <span className="rounded-lg bg-champagne shadow-soft" />
      <span className="rounded-lg bg-deep shadow-soft ring-1 ring-white/25" />
      <span className="grid place-items-center rounded-lg bg-white shadow-soft">
        <span className="size-6 rounded-pill border-4 border-electric" />
      </span>
    </div>
  );
}

function Feed() {
  return (
    <div className="grid w-64 grid-cols-2 gap-2">
      {["bg-gold", "bg-electric", "bg-white", "bg-champagne"].map((c, i) => (
        <div key={c} className="overflow-hidden rounded-lg bg-white shadow-lifted">
          <div className="flex items-center gap-1 px-2 py-1.5">
            <span className="size-3 rounded-pill bg-deep" />
            <span className="h-1 w-8 rounded-pill bg-silver" />
          </div>
          <div className={cn("aspect-square", c, c === "bg-white" && "bg-ice")}>
            {i === 2 && <span className="grid size-full place-items-center font-display text-lg text-deep italic">Hello!</span>}
          </div>
          <div className="flex gap-1.5 px-2 py-1.5">
            <span className="size-2 rounded-pill bg-deep/40" />
            <span className="size-2 rounded-pill bg-deep/40" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Network() {
  const nodes = [
    { x: 50, y: 50, label: "Strategy", main: true },
    { x: 16, y: 20, label: "Search" },
    { x: 84, y: 18, label: "Social" },
    { x: 12, y: 80, label: "Email" },
    { x: 86, y: 82, label: "Ads" },
  ];
  return (
    <div className="relative aspect-square w-72 rounded-xl bg-night/80 shadow-lifted ring-1 ring-white/15 backdrop-blur-sm">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        {nodes.slice(1).map((n) => (
          <line key={n.label} x1="50" y1="50" x2={n.x} y2={n.y} stroke="var(--color-gold)" strokeWidth="0.6" strokeDasharray="2 2" />
        ))}
      </svg>
      {nodes.map((n) => (
        <span
          key={n.label}
          className={cn(
            "absolute -translate-x-1/2 -translate-y-1/2 rounded-pill px-3 py-1.5 text-[0.6875rem] font-semibold whitespace-nowrap",
            n.main ? "bg-gold text-night" : "bg-white text-deep shadow-soft",
          )}
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
        >
          {n.label}
        </span>
      ))}
    </div>
  );
}

const motifs: Record<ServicePage["motif"], () => React.JSX.Element> = {
  editorial: Editorial,
  waveform: Waveform,
  cinema: Cinema,
  composition: Composition,
  feed: Feed,
  network: Network,
};

export function ServiceMotif({ motif, className }: { motif: ServicePage["motif"]; className?: string }) {
  const Motif = motifs[motif];
  return (
    <div aria-hidden="true" className={cn("pointer-events-none", className)}>
      <Motif />
    </div>
  );
}
