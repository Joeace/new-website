import { Bookmark, Heart, MessageCircle, Play, Search, Send, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { ClientLogo } from "@/components/clients/ClientLogo";
import { Photo } from "@/components/media/Photo";
import { getClient } from "@/content/clients";
import { portfolioPhotos as p } from "@/content/portfolio";
import { cn } from "@/lib/utils";

/*
 * The visual presentation for each project page: mockups of the kind of
 * deliverable, composed with industry photography. Every mockup is a
 * presentation device (sample copy written for the page), never the
 * original client file. Each piece carries a caption saying what it shows.
 */

function Piece({ caption, className, children }: { caption: string; className?: string; children: ReactNode }) {
  return (
    <figure className={cn("flex min-w-0 flex-col", className)}>
      <div className="relative flex-1 overflow-hidden rounded-xl shadow-soft ring-1 ring-line/70 [&>*]:h-full">{children}</div>
      <figcaption className="mt-3 text-body-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

function PhotoPiece({ photo, caption, className, ratio = "aspect-[4/3]", position }: { photo: (typeof p)[keyof typeof p]; caption: string; className?: string; ratio?: string; position?: string }) {
  return (
    <Piece caption={caption} className={className}>
      <div className={cn("relative h-full min-h-full", ratio)}>
        <Photo photo={photo} sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 size-full" style={position ? { objectPosition: position } : undefined} />
      </div>
    </Piece>
  );
}

const lines = (widths: number[], tone = "bg-silver") =>
  widths.map((w, i) => <span key={i} className={cn("block h-1.5 rounded-pill", tone)} style={{ width: `${w}%` }} />);

/* ------------------------------------------------------------------ */

function Hurcann() {
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <Piece caption="Article layout: headline, standfirst and section hierarchy (sample copy)" className="lg:col-span-7">
        <div className="bg-white">
          <div className="flex items-center gap-1.5 border-b border-line bg-ice px-4 py-2.5">
            {["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"].map((c) => (
              <span key={c} className={`size-2.5 rounded-pill ${c}`} />
            ))}
            <span className="ml-3 h-5 flex-1 rounded-pill bg-white ring-1 ring-line" />
          </div>
          <div className="relative aspect-[21/9]">
            <Photo photo={p.hurcannTypewriter} sizes="(min-width: 1024px) 55vw, 100vw" className="absolute inset-0 size-full" />
          </div>
          <div className="p-card">
            <p className="text-label text-gold-ink uppercase">Guide · 8 min read</p>
            <p className="mt-2 font-display text-h3 text-deep">A practical guide written around one clear question</p>
            <p className="mt-2 text-body-sm text-slate">Every article opens by answering the reader’s question, then builds depth section by section.</p>
            <div className="mt-4 space-y-2">{lines([100, 96, 88, 60])}</div>
            <p className="mt-5 font-display text-h4 text-deep">Section heading (H2)</p>
            <div className="mt-2 space-y-2">{lines([100, 92, 74])}</div>
          </div>
        </div>
      </Piece>
      <div className="grid gap-layout lg:col-span-5">
        <Piece caption="Search result preview: title and meta description written to length (illustrative)">
          <div className="bg-white p-card">
            <div className="flex items-center gap-2 rounded-pill px-4 py-2.5 ring-1 ring-line">
              <Search className="size-4 text-muted" />
              <span className="text-body-sm text-slate">how to plan a content calendar</span>
            </div>
            <div className="mt-5">
              <p className="text-[0.75rem] text-muted">example.com › blog</p>
              <p className="mt-1 text-body-lg text-[#1a0dab]">How to Plan a Content Calendar That Lasts</p>
              <p className="mt-1 text-body-sm text-slate">A step-by-step approach to planning topics, formats and publishing dates, with a template to get started.</p>
            </div>
            <div className="mt-4 flex gap-4 text-[0.6875rem] text-muted">
              <span>Title: 41 / 60</span>
              <span>Description: 112 / 155</span>
            </div>
          </div>
        </Piece>
        <Piece caption="Content brief: heading hierarchy planned before writing">
          <div className="bg-[#f4efe6] p-card font-ui text-body-sm text-deep">
            <p className="font-bold">H1 · Primary topic</p>
            <ul className="mt-2 space-y-1.5 border-l-2 border-gold pl-4">
              <li>H2 · What it is and why it matters</li>
              <li>H2 · Step-by-step approach</li>
              <li className="pl-4 text-slate">H3 · Supporting detail</li>
              <li>H2 · Common questions</li>
              <li>H2 · Summary and next step</li>
            </ul>
          </div>
        </Piece>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const paintColours = [
  { name: "Caliente", hex: "#b5321e", mood: "Warm, bold and full of energy." },
  { name: "Blacktop", hex: "#2b2b2c", mood: "Deep, dramatic and grounded." },
  { name: "Buttered Yam", hex: "#e0a04a", mood: "Soft, golden and welcoming." },
  { name: "October Mist", hex: "#b7b6a1", mood: "Calm, muted and earthy." },
  { name: "November Skies", hex: "#8e9aa6", mood: "Cool, quiet and airy." },
];

function PaintHome() {
  return (
    <div className="grid gap-layout">
      <Piece caption="Campaign colour system: one creative per named colour (swatches are approximations for presentation)">
        <div className="grid grid-cols-2 bg-white sm:grid-cols-5">
          {paintColours.map((c) => {
            const light = c.name === "Buttered Yam" || c.name === "October Mist";
            return (
              <div key={c.name} className={cn("flex aspect-[3/4] flex-col justify-end p-4", c.name === "November Skies" && "max-sm:col-span-2 max-sm:aspect-[3/2]")} style={{ backgroundColor: c.hex, color: light ? "#29251f" : "#ffffff" }}>
                <span className="text-[0.625rem] tracking-[0.2em] uppercase opacity-80">PAINTHome</span>
                <span className="mt-1 font-display text-h4 italic">{c.name}</span>
                <span className="mt-1 text-[0.75rem] leading-snug opacity-85">{c.mood}</span>
              </div>
            );
          })}
        </div>
      </Piece>
      <div className="grid gap-layout md:grid-cols-3">
        <Piece caption="Social creative: Caliente (sample copy)">
          <div className="bg-white">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <span className="size-6 rounded-pill bg-[#b5321e]" />
              <span className="text-[0.75rem] font-semibold text-ink">PAINTHome</span>
            </div>
            <div className="relative grid aspect-square place-items-center overflow-hidden bg-[#b5321e]">
              <Photo photo={p.painthomeInterior} sizes="33vw" className="absolute inset-0 size-full opacity-35 mix-blend-multiply" />
              <p className="relative px-6 text-center font-display text-h2 text-white italic">Turn up the heat.</p>
              <span className="absolute bottom-3 left-3 rounded-pill bg-white px-2.5 py-1 text-[0.6875rem] font-semibold text-[#b5321e]">Caliente</span>
            </div>
            <div className="flex items-center gap-3 px-3 py-2.5 text-ink">
              <Heart className="size-4" />
              <MessageCircle className="size-4" />
              <Send className="size-4" />
              <Bookmark className="ml-auto size-4" />
            </div>
          </div>
        </Piece>
        <Piece caption="Social creative: November Skies (sample copy)">
          <div className="relative flex aspect-[4/5] h-full flex-col justify-between bg-[#8e9aa6] p-5 text-white">
            <span className="text-[0.625rem] tracking-[0.2em] uppercase">New season colour</span>
            <div>
              <p className="font-display text-h2 leading-tight italic">November Skies</p>
              <p className="mt-2 text-body-sm text-white/90">A quiet blue-grey for calm, airy rooms.</p>
            </div>
            <span className="self-start rounded-pill bg-white/90 px-3 py-1 text-[0.75rem] font-semibold text-[#4d5966]">Discover the colour</span>
          </div>
        </Piece>
        <PhotoPiece photo={p.painthomeRollerWall} caption="Product presentation: colour in application" ratio="aspect-[4/5] md:aspect-auto" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Globe() {
  const client = getClient("globe-exchange")!;
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <Piece caption="Brand board: the current Globe logo (official file) with colour and type" className="lg:col-span-5">
        <div className="flex h-full flex-col bg-white p-card">
          <div className="grid flex-1 place-items-center py-10">
            <ClientLogo client={client} variant="inline" className="[&_img]:max-h-14" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {["#03060d", "#ffffff", "#c49a50", "#2f80ed"].map((c) => (
              <span key={c} className="h-12 rounded-md ring-1 ring-line" style={{ backgroundColor: c }} />
            ))}
          </div>
          <p className="mt-3 text-[0.75rem] text-muted">Presentation palette. Brand guidelines to be supplied by the client.</p>
        </div>
      </Piece>
      <div className="grid gap-layout lg:col-span-7">
        <Piece caption="Brand application: trading interface header (illustrative)">
          <div className="bg-[#0b0f17] p-5 text-white">
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-white px-2 py-1">
                <ClientLogo client={client} variant="inline" className="[&_img]:max-h-5" />
              </span>
              <span className="flex gap-2 text-[0.6875rem] text-white/70">
                <span className="rounded-pill bg-white/10 px-2.5 py-1">Perpetuals</span>
                <span className="rounded-pill bg-white/10 px-2.5 py-1">Futures</span>
              </span>
            </div>
            <div className="relative mt-4 aspect-[16/7] overflow-hidden rounded-md">
              <Photo photo={p.globeChart} sizes="(min-width: 1024px) 55vw, 100vw" className="absolute inset-0 size-full opacity-80" />
            </div>
          </div>
        </Piece>
        <Piece caption="Brand application: social banner (illustrative, sample copy)">
          <div className="flex aspect-[3/1] items-center justify-between bg-[linear-gradient(120deg,#0b0f17,#1b2433)] px-6 text-white">
            <p className="font-display text-h3 leading-tight">
              Built <span className="text-gold italic">different.</span>
            </p>
            <span className="rounded-md bg-white px-2 py-1.5">
              <ClientLogo client={client} variant="inline" className="[&_img]:max-h-6" />
            </span>
          </div>
        </Piece>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Willwork() {
  const client = getClient("willwork-jewelry")!;
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <Piece caption="Product page with product storytelling (sample copy written for this presentation)" className="lg:col-span-7">
        <div className="grid h-full bg-white sm:grid-cols-2">
          <div className="relative aspect-square sm:aspect-auto">
            <Photo photo={p.willworkBracelet} sizes="(min-width: 1024px) 30vw, 100vw" className="absolute inset-0 size-full" />
          </div>
          <div className="p-card">
            <p className="text-label text-[#5f7f68] uppercase">Handmade · Made to order</p>
            <p className="mt-2 font-display text-h3 text-ink">The Rose Bracelet</p>
            <p className="mt-3 text-body-sm leading-relaxed text-slate">
              A delicate chain of hand-finished links that sits softly on the wrist and catches the light as you move. Made to order, so it can be sized for you.
            </p>
            <ul className="mt-4 space-y-1.5 text-[0.8125rem] text-slate">
              <li>• Hand-finished links</li>
              <li>• Choice of metal</li>
              <li>• Made to order</li>
            </ul>
            <span className="mt-5 inline-flex rounded-pill bg-[#789e83] px-4 py-2 text-[0.75rem] font-semibold text-white">Choose your size</span>
          </div>
        </div>
      </Piece>
      <div className="grid content-start gap-layout lg:col-span-5">
        <Piece caption="The official Willwork Jewelry logo on its brand green">
          <div className="grid aspect-[16/7] place-items-center bg-[#789e83]">
            <ClientLogo client={client} variant="inline" className="!bg-transparent [&_img]:max-h-12" />
          </div>
        </Piece>
        <Piece caption="Journal spread: editorial storytelling (sample copy)">
          <div className="grid grid-cols-2 bg-[#faf8f4]">
            <div className="relative aspect-[3/4]">
              <Photo photo={p.willworkNecklace} sizes="20vw" className="absolute inset-0 size-full" />
            </div>
            <div className="flex flex-col justify-center p-5">
              <p className="text-[0.625rem] tracking-[0.2em] text-[#5f7f68] uppercase">The Journal</p>
              <p className="mt-2 font-display text-h4 leading-snug text-ink italic">Layering, the gentle way</p>
              <div className="mt-3 space-y-1.5">{lines([100, 90, 95, 70], "bg-[#e3dccf]")}</div>
            </div>
          </div>
        </Piece>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ColouringPage() {
  return (
    <svg viewBox="0 0 200 240" className="h-full w-full" fill="none" stroke="#29251f" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M100 30 L106 46 L123 46 L109 56 L114 72 L100 62 L86 72 L91 56 L77 46 L94 46 Z" />
      <path d="M100 70 L60 130 H80 L45 180 H72 L35 215 H165 L128 180 H155 L120 130 H140 Z" />
      <rect x="90" y="215" width="20" height="16" />
      <circle cx="80" cy="150" r="5" />
      <circle cx="118" cy="165" r="5" />
      <circle cx="95" cy="195" r="5" />
      <circle cx="132" cy="200" r="5" />
      <circle cx="70" cy="200" r="5" />
      <path d="M85 118 Q100 128 115 118" />
      <path d="M70 168 Q100 182 130 168" />
    </svg>
  );
}

function ChristmasClub() {
  const books = [
    { bg: "#7f1d1d", accent: "#d9b36c", label: "Christmas book", sub: "Publishing" },
    { bg: "#14532d", accent: "#f3e2b3", label: "Colouring pages", sub: "Printable collection" },
    { bg: "#1e3a5f", accent: "#e9d5a1", label: "Activity pack", sub: "Printable products" },
  ];
  return (
    <div className="grid gap-layout">
      <Piece caption="Publishing mockups: book and printable product covers (reconstructed presentation; titles not shown)">
        <div className="relative overflow-hidden bg-[#2a1416] px-6 py-10 md:px-12">
          <Photo photo={p.christmasFlatlay} sizes="100vw" className="absolute inset-0 size-full opacity-20 mix-blend-luminosity" />
          <div className="relative mx-auto grid max-w-3xl grid-cols-3 items-end gap-4 md:gap-8">
            {books.map((b, i) => (
              <div
                key={b.label}
                className={cn("relative flex aspect-[3/4] flex-col justify-between rounded-r-md p-3 shadow-[8px_12px_24px_rgb(0_0_0/0.45)] md:p-5", i === 1 && "md:-translate-y-4")}
                style={{ backgroundColor: b.bg }}
              >
                <span className="absolute inset-y-0 left-0 w-2 bg-black/25" />
                <span className="text-[0.5625rem] tracking-[0.2em] uppercase md:text-[0.6875rem]" style={{ color: b.accent }}>
                  Everyday Christmas Club
                </span>
                <span className="font-display text-body leading-tight text-white italic md:text-h3">{b.label}</span>
                <span className="text-[0.5625rem] text-white/70 md:text-[0.75rem]">{b.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </Piece>
      <div className="grid gap-layout md:grid-cols-3">
        <Piece caption="Colouring page: line-art printable (illustrative design)">
          <div className="grid aspect-[4/5] place-items-center bg-white p-6">
            <ColouringPage />
          </div>
        </Piece>
        <Piece caption="Book promotional video: frame from a reconstructed storyboard (no video file)">
          <div className="relative aspect-[4/5] h-full overflow-hidden bg-[#2a1416]">
            <Photo photo={p.christmasStockings} sizes="33vw" className="absolute inset-0 size-full opacity-80" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgb(42_20_22/0.9))]" />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-pill bg-black/55 px-2.5 py-1 text-[0.6875rem] text-white">
              <Play className="size-3 fill-current" aria-hidden="true" /> Storyboard frame 03
            </span>
            <p className="absolute inset-x-4 bottom-10 font-display text-h3 leading-tight text-white italic">Stories to share this Christmas</p>
            <div className="absolute inset-x-4 bottom-4 h-1 rounded-pill bg-white/25">
              <span className="block h-full w-2/5 rounded-pill bg-[#d9b36c]" />
            </div>
          </div>
        </Piece>
        <Piece caption="Christmas marketing visual (sample copy)">
          <div className="relative grid aspect-[4/5] h-full place-items-center overflow-hidden">
            <Photo photo={p.christmasFlatlay} sizes="33vw" className="absolute inset-0 size-full" />
            <div className="relative mx-6 rounded-lg bg-white/92 p-5 text-center shadow-lifted">
              <p className="text-[0.625rem] tracking-[0.2em] text-[#7f1d1d] uppercase">New for the season</p>
              <p className="mt-1 font-display text-h3 text-[#2a1416] italic">Printables for every day of December</p>
            </div>
          </div>
        </Piece>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Credit360() {
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <PhotoPiece photo={p.credit360Paperwork} caption="Supporting photography (illustrative)" className="lg:col-span-7" ratio="aspect-[16/10]" />
      <Piece caption="Content layout (illustrative; no services or claims are shown)" className="lg:col-span-5">
        <div className="flex h-full flex-col justify-center bg-white p-card">
          <p className="text-label text-gold-ink uppercase">Credit360</p>
          <div className="mt-3 h-6 w-4/5 rounded-md bg-deep/90" />
          <div className="mt-4 space-y-2">{lines([100, 94, 86, 60])}</div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-16 rounded-md bg-ice ring-1 ring-line" />
            ))}
          </div>
          <span className="mt-5 h-9 w-36 rounded-pill bg-interactive" />
        </div>
      </Piece>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ToDo() {
  const slides = [
    { n: "01", title: "Know the early signs", body: "Small changes around the home are worth a closer look." },
    { n: "02", title: "Keep entry points sealed", body: "Gaps around doors, windows and pipes are common ways in." },
    { n: "03", title: "Store food securely", body: "Sealed containers keep kitchens less inviting." },
  ];
  return (
    <div className="grid gap-layout">
      <Piece caption="Educational social carousel: general prevention tips (illustrative concept, not client copy)">
        <div className="grid grid-cols-1 gap-3 bg-[#eaf1ea] p-4 sm:grid-cols-3 md:p-6">
          {slides.map((s) => (
            <div key={s.n} className="flex min-w-0 flex-col justify-between gap-4 rounded-lg bg-white p-5 shadow-soft sm:aspect-square">
              <span className="font-display text-h2 text-[#2f6b3a] italic">{s.n}</span>
              <div>
                <p className="font-display text-h4 text-ink">{s.title}</p>
                <p className="mt-1.5 text-body-sm text-slate">{s.body}</p>
              </div>
              <span className="text-[0.6875rem] tracking-[0.16em] text-[#2f6b3a] uppercase">ToDo Pest Control</span>
            </div>
          ))}
        </div>
      </Piece>
      <div className="grid gap-layout md:grid-cols-2">
        <Piece caption="Service-promotion layout (illustrative; no service claims shown)">
          <div className="relative aspect-[4/3] h-full">
            <Photo photo={p.todoHomeDusk} sizes="50vw" className="absolute inset-0 size-full" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(20_40_24/0.85),transparent_75%)]" />
            <div className="absolute inset-y-0 left-0 flex max-w-[75%] flex-col justify-center p-5 text-white sm:max-w-[60%] sm:p-6">
              <ShieldCheck className="size-7 text-[#a7d7a0]" aria-hidden="true" />
              <p className="mt-3 font-display text-h4 leading-tight sm:text-h3">A home you can relax in</p>
              <span className="mt-4 self-start rounded-pill bg-white px-3 py-1.5 text-[0.75rem] font-semibold text-[#2f6b3a]">Get in touch</span>
            </div>
          </div>
        </Piece>
        <PhotoPiece photo={p.todoHomeDay} caption="Home-setting photography (illustrative)" ratio="aspect-[4/3]" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function TrendsDress() {
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <Piece caption="Lookbook layout (illustrative)" className="lg:col-span-8">
        <div className="grid grid-cols-5 bg-white">
          <div className="relative col-span-2 aspect-[3/4]">
            <Photo photo={p.trendsdressTeal} sizes="30vw" className="absolute inset-0 size-full" style={{ objectPosition: "50% 30%" }} />
          </div>
          <div className="col-span-3 flex flex-col">
            <div className="relative flex-1">
              <Photo photo={p.trendsdressFloral} sizes="40vw" className="absolute inset-0 size-full" />
            </div>
            <div className="flex items-end justify-between p-5">
              <p className="font-display text-h3 leading-none text-ink italic">The edit</p>
              <span className="text-[0.6875rem] tracking-[0.2em] text-[#0f766e] uppercase">TrendsDress</span>
            </div>
          </div>
        </div>
      </Piece>
      <Piece caption="Social story creative (illustrative, sample copy)" className="lg:col-span-4">
        <div className="mx-auto max-w-[16rem] p-6">
          <div className="overflow-hidden rounded-[1.75rem] bg-night p-2 shadow-lifted">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[1.35rem]">
              <Photo photo={p.trendsdressRail} sizes="16rem" className="absolute inset-0 size-full" />
              <div className="absolute inset-x-3 top-3 flex gap-1">
                <span className="h-0.5 flex-1 rounded-pill bg-white" />
                <span className="h-0.5 flex-1 rounded-pill bg-white/40" />
                <span className="h-0.5 flex-1 rounded-pill bg-white/40" />
              </div>
              <div className="absolute inset-x-4 bottom-6 rounded-lg bg-white/90 p-3 text-center">
                <p className="font-display text-body-lg text-ink italic">New arrivals</p>
                <p className="text-[0.6875rem] text-[#0f766e]">Swipe up to explore</p>
              </div>
            </div>
          </div>
        </div>
      </Piece>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function DidiWear() {
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <Piece caption="Hang tag and label concept using the brand name (typographic, not an official logo)" className="lg:col-span-5">
        <div className="grid h-full place-items-center bg-[#f6efe9] p-10">
          <div className="relative w-40 rotate-[-6deg] rounded-md bg-[#9a5b3c] px-5 pt-10 pb-8 text-center text-white shadow-lifted">
            <span className="absolute top-3 left-1/2 size-3 -translate-x-1/2 rounded-pill bg-[#f6efe9] ring-2 ring-[#7d4630]" />
            <p className="font-display text-h3 italic">Didi Wear</p>
            <span className="mx-auto mt-3 block h-px w-10 bg-white/60" />
            <p className="mt-3 text-[0.625rem] tracking-[0.2em] uppercase">Apparel</p>
          </div>
        </div>
      </Piece>
      <div className="grid gap-layout sm:grid-cols-2 lg:col-span-7">
        <PhotoPiece photo={p.didiwearFlatlay} caption="Product flat lay (illustrative)" ratio="aspect-[4/5]" />
        <Piece caption="Promotional post (illustrative, sample copy)">
          <div className="relative aspect-[4/5] h-full">
            <Photo photo={p.didiwearKnits} sizes="30vw" className="absolute inset-0 size-full" />
            <div className="absolute inset-x-4 bottom-4 rounded-lg bg-white/92 p-4">
              <p className="text-[0.625rem] tracking-[0.2em] text-[#9a5b3c] uppercase">Didi Wear</p>
              <p className="mt-1 font-display text-h4 text-ink italic">Everyday pieces, made to layer</p>
            </div>
          </div>
        </Piece>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SolarKlean() {
  return (
    <Piece caption="Typographic brand presentation (no services assumed; original materials to be added)">
      <div className="grid gap-px bg-white/10 md:grid-cols-3" style={{ backgroundColor: "#123b70" }}>
        <div className="flex aspect-[4/3] flex-col justify-end bg-[#123b70] p-6 md:col-span-2">
          <p className="font-display text-[clamp(2.5rem,1.5rem+4vw,5rem)] leading-none text-white italic">Solar Klean</p>
          <span className="mt-4 block h-px w-20 bg-[#f2c14e]" />
        </div>
        <div className="grid grid-rows-3">
          {["#f2c14e", "#2f80ed", "#f4f7fb"].map((c, i) => (
            <span key={c} className="flex items-end p-4 text-[0.6875rem] font-medium" style={{ backgroundColor: c, color: i === 2 ? "#123b70" : "#0a1730" }}>
              Presentation colour
            </span>
          ))}
        </div>
      </div>
    </Piece>
  );
}

/* ------------------------------------------------------------------ */

function WeAreGwadar() {
  return (
    <div className="grid gap-layout lg:grid-cols-12">
      <PhotoPiece photo={p.gwadarMap} caption="Supporting imagery (illustrative)" className="lg:col-span-7" ratio="aspect-[16/10]" />
      <Piece caption="Editorial layout (illustrative; no organisational claims shown)" className="lg:col-span-5">
        <div className="flex h-full flex-col justify-center bg-[#efe8da] p-card">
          <p className="text-label text-[#1f5f7a] uppercase">WeAreGwadar</p>
          <p className="mt-3 font-display text-h2 leading-tight text-ink italic">Stories, told with care</p>
          <div className="mt-4 space-y-2">{lines([100, 92, 96, 64], "bg-[#d9ceb7]")}</div>
        </div>
      </Piece>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Habanero() {
  return (
    <div className="grid gap-layout">
      <Piece caption="Promotional banner concept (illustrative design; no games are shown or claimed)">
        <div className="relative aspect-[21/9] overflow-hidden bg-[#120b1f]">
          <Photo photo={p.habaneroArcade} sizes="100vw" className="absolute inset-0 size-full opacity-60" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#120b1f_10%,rgb(18_11_31/0.3))]" />
          <div className="absolute inset-y-0 left-0 flex max-w-[60%] flex-col justify-center p-6 md:p-12">
            <p className="text-[0.6875rem] tracking-[0.24em] text-[#ff5a3c] uppercase">Habanero Games</p>
            <p className="mt-2 font-display text-[clamp(1.75rem,1rem+3vw,3.5rem)] leading-none text-white italic">Bring the heat</p>
            <span className="mt-5 self-start rounded-pill bg-[#ff5a3c] px-4 py-2 text-[0.75rem] font-bold text-white">Discover more</span>
          </div>
        </div>
      </Piece>
      <div className="grid gap-layout sm:grid-cols-3">
        {[
          { t: "Spice it up", c: "#ff5a3c" },
          { t: "Play it bold", c: "#f59e0b" },
          { t: "Feel the heat", c: "#e11d48" },
        ].map((s, i) => (
          <Piece key={s.t} caption={`Social creative concept ${i + 1} (illustrative, sample copy)`}>
            <div className="relative grid aspect-square place-items-center overflow-hidden bg-[#120b1f]">
              {i === 1 && <Photo photo={p.habaneroKeyboard} sizes="33vw" className="absolute inset-0 size-full opacity-50" />}
              <div className="absolute inset-0" style={{ background: `radial-gradient(60% 60% at 50% 40%, ${s.c}55, transparent 70%)` }} />
              <p className="relative px-6 text-center font-display text-h2 leading-tight text-white italic">{s.t}</p>
              <span className="absolute bottom-4 text-[0.625rem] tracking-[0.24em] uppercase" style={{ color: s.c }}>
                Habanero Games
              </span>
            </div>
          </Piece>
        ))}
      </div>
    </div>
  );
}

const showcases: Record<string, () => ReactNode> = {
  "hurcann-seo-blog-content": Hurcann,
  "painthome-colour-campaigns": PaintHome,
  "globe-exchange-brand-refresh": Globe,
  "willwork-jewelry-product-storytelling": Willwork,
  "everyday-christmas-club-publishing": ChristmasClub,
  credit360: Credit360,
  "todo-pest-control": ToDo,
  trendsdress: TrendsDress,
  "didi-wear": DidiWear,
  "solar-klean": SolarKlean,
  wearegwadar: WeAreGwadar,
  "habanero-games": Habanero,
};

export function ProjectShowcase({ slug }: { slug: string }) {
  const Showcase = showcases[slug];
  return Showcase ? <Showcase /> : null;
}
