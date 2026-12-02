import { ArrowUpRight, Bookmark, CalendarDays, Heart, Megaphone, MessageCircle, PenLine, Send, Users } from "lucide-react";
import type { ReactNode } from "react";
import { ClientLogo } from "@/components/clients/ClientLogo";
import { Photo } from "@/components/media/Photo";
import { getClient } from "@/content/clients";
import {
  type ColourPost,
  colourPosts,
  engagementActivities,
  paint2homeImages as img,
  paint2homeProfiles,
  postTypes,
  publishingWeek,
} from "@/content/paint2home";
import { cn } from "@/lib/utils";

/*
 * PAINT2home presentation, in PAINT2home's own identity (its logo, crimson
 * #D21E4A, navy #181D49, the four-colour bar from the logo, product imagery
 * from paint2home.com), not Mota Content Media's.
 *
 * All posts are reconstructed mockups: no likes, comments, follower numbers,
 * dates or discount amounts are shown. Swap in original screenshots via
 * `original` in content/paint2home.ts.
 */

const CRIMSON = "#d21e4a";
const NAVY = "#181d49";

/** The four-colour bar from the PAINT2home logo, as a brand device. */
function ColourBar({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-flex gap-[3px]", className)}>
      {["#f9a11d", "#f8ea02", "#2fb14c", "#4796d1"].map((c) => (
        <span key={c} className="h-3 w-1.5 rounded-[2px]" style={{ backgroundColor: c }} />
      ))}
    </span>
  );
}

function Caption({ children }: { children: string }) {
  return <figcaption className="mt-3 text-body-sm text-muted">{children}</figcaption>;
}

/** A platform-neutral social post frame: account row, media, action row. No counts. */
function PostFrame({ children, story = false }: { children: ReactNode; story?: boolean }) {
  const client = getClient("paint2home")!;
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-soft ring-1 ring-line/70">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <ClientLogo client={client} variant="inline" className="[&_img]:max-h-4" />
        <span className="ml-auto text-[0.6875rem] text-muted">@paint2home</span>
      </div>
      <div className={cn("relative overflow-hidden", story ? "flex-1" : "aspect-square")}>{children}</div>
      {!story && (
        <div className="flex items-center gap-3 px-3 py-2.5" style={{ color: NAVY }} aria-hidden="true">
          <Heart className="size-4" />
          <MessageCircle className="size-4" />
          <Send className="size-4" />
          <Bookmark className="ml-auto size-4" />
        </div>
      )}
    </div>
  );
}

function ColourPostMockup({ post }: { post: ColourPost }) {
  const story = post.format === "story";

  if (post.original) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- original post screenshot
      <img src={post.original} alt={`Original PAINT2home post: ${post.colour}`} className="h-full w-full rounded-xl object-cover shadow-soft" loading="lazy" />
    );
  }

  return (
    <PostFrame story={story}>
      <Photo photo={post.image} sizes={story ? "(min-width: 1024px) 25vw, 50vw" : "(min-width: 1024px) 25vw, 50vw"} className="absolute inset-0 size-full" />
      {story ? (
        <>
          <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden="true">
            <span className="h-0.5 flex-1 rounded-pill bg-white" />
            <span className="h-0.5 flex-1 rounded-pill bg-white/45" />
          </div>
          <div className="absolute inset-x-3 bottom-3 rounded-lg bg-white p-4 text-center shadow-lifted">
            <ColourBar />
            <p className="mt-2 font-ui text-[0.6875rem] font-bold tracking-[0.16em] uppercase" style={{ color: CRIMSON }}>
              Colour promotion
            </p>
            <p className="mt-1 font-ui text-h4 font-extrabold" style={{ color: NAVY }}>
              {post.colour}
            </p>
            {post.promoCode && (
              <p className="mt-3 rounded-md border-2 border-dashed px-1.5 py-1.5 font-ui text-[0.6875rem] leading-tight font-bold break-all sm:text-[0.75rem]" style={{ borderColor: CRIMSON, color: CRIMSON }}>
                Use code {post.promoCode}
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 bg-[linear-gradient(180deg,transparent,rgb(0_0_0/0.55))] p-3 pt-10">
          <span className="size-10 shrink-0 rounded-md shadow-soft ring-2 ring-white" style={{ backgroundColor: post.hex }} />
          <div className="min-w-0">
            <p className="font-ui text-body font-extrabold leading-tight text-white">{post.colour}</p>
            <p className="line-clamp-2 text-[0.6875rem] leading-snug text-white/90">{post.line}</p>
          </div>
        </div>
      )}
    </PostFrame>
  );
}

export function Paint2homeShowcase() {
  const client = getClient("paint2home")!;
  const pillars = [
    { icon: PenLine, title: "Content creation", body: "Colour spotlights, room inspiration and product posts." },
    { icon: CalendarDays, title: "Scheduling & publishing", body: "A regular rhythm that kept the channels active." },
    { icon: Megaphone, title: "Promotions", body: "Campaign content around selected colours, with promo codes." },
    { icon: Users, title: "Community management", body: "Engaging existing followers and welcoming new fans." },
  ];
  const brushes = [img.calienteBrush, img.sageTintBrush, img.novemberSkiesBrush, img.amberWavesBrush];

  return (
    <div className="grid gap-section-sm">
      {/* A. Campaign overview */}
      <figure>
        <div className="overflow-hidden rounded-xl bg-white shadow-soft ring-1 ring-line/70">
          <div className="flex flex-col gap-stack border-b border-line p-card md:flex-row md:items-center md:justify-between">
            <ClientLogo client={client} variant="inline" className="[&_img]:max-h-10" />
            <div className="flex flex-wrap items-center gap-2 text-body-sm">
              <span className="text-muted">Official channels:</span>
              {paint2homeProfiles.map((profile) => (
                <a
                  key={profile.label}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-pill px-3 py-1 font-medium ring-1 ring-line hover:ring-[#d21e4a]"
                  style={{ color: NAVY }}
                >
                  {profile.label}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
          <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ icon: Icon, title, body }) => (
              <li key={title} className="bg-white p-card">
                <Icon aria-hidden="true" className="size-6" style={{ color: CRIMSON }} strokeWidth={1.75} />
                <p className="mt-3 font-ui text-body font-bold" style={{ color: NAVY }}>
                  {title}
                </p>
                <p className="mt-1 text-body-sm text-slate">{body}</p>
              </li>
            ))}
          </ul>
        </div>
        <Caption>Campaign overview: the four strands of the work. Official channels as linked from paint2home.com.</Caption>
      </figure>

      {/* B. Colour posts */}
      <div>
        <h3 className="font-display text-h3 text-deep">Colour campaign posts</h3>
        <p className="mt-2 max-w-2xl text-body text-slate">
          Reconstructed examples of the colour-led posts and promotions, built from PAINT2home&rsquo;s own product imagery and colour descriptions. Original post screenshots will replace these mockups.
        </p>
        <div className="mt-stack-lg grid gap-layout lg:grid-cols-12">
          <ul className="grid grid-cols-2 gap-layout sm:grid-cols-3 lg:col-span-8">
            {colourPosts
              .filter((post) => post.format === "feed")
              .map((post) => (
                <li key={post.colour}>
                  <figure>
                    <ColourPostMockup post={post} />
                    <Caption>{`${post.colour}: reconstructed colour post`}</Caption>
                  </figure>
                </li>
              ))}
          </ul>
          <ul className="grid grid-cols-2 gap-layout lg:col-span-4">
            {colourPosts
              .filter((post) => post.format === "story")
              .map((post) => (
                <li key={post.colour}>
                  <figure className="flex h-full flex-col">
                    <div className="aspect-[9/16] lg:aspect-auto lg:flex-1">
                      <ColourPostMockup post={post} />
                    </div>
                    <Caption>{`${post.colour}: reconstructed promotional story${post.promoCode ? ` (code ${post.promoCode})` : ""}`}</Caption>
                  </figure>
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* C. Carousel post + publishing rhythm */}
      <div className="grid gap-layout lg:grid-cols-12">
        <figure className="lg:col-span-5">
          <PostFrame>
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-0.5 bg-white">
              {brushes.map((b) => (
                <div key={b.src} className="relative">
                  <Photo photo={b} sizes="(min-width: 1024px) 20vw, 45vw" className="absolute inset-0 size-full" />
                </div>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-white/95 px-4 py-3 text-center">
              <ColourBar />
              <p className="mt-1 font-ui text-body font-extrabold" style={{ color: NAVY }}>
                Pick a colour. Get it delivered.
              </p>
            </div>
          </PostFrame>
          <Caption>Range post: four colours in one post, using the brand&rsquo;s own tagline (reconstructed).</Caption>
        </figure>

        <figure className="lg:col-span-7">
          <div className="flex h-full flex-col justify-center rounded-xl bg-white p-card shadow-soft ring-1 ring-line/70">
            <p className="font-ui text-body font-bold" style={{ color: NAVY }}>
              A regular publishing rhythm
            </p>
            <ol className="mt-stack grid grid-cols-7 gap-1.5 sm:gap-2">
              {publishingWeek.map((day) => (
                <li key={day.day} className="flex min-h-36 flex-col gap-1.5 rounded-lg bg-ice p-1.5 sm:min-h-44 sm:p-2">
                  <span className="text-center text-[0.6875rem] font-semibold text-muted">{day.day}</span>
                  {day.posts.map((id) => {
                    const type = postTypes.find((t) => t.id === id)!;
                    return (
                      <span key={id} title={type.label} className="block h-12 rounded-md sm:h-16" style={{ backgroundColor: type.tone }}>
                        <span className="sr-only">{type.label}</span>
                      </span>
                    );
                  })}
                </li>
              ))}
            </ol>
            <ul className="mt-stack flex flex-wrap gap-x-4 gap-y-2" aria-label="Post types">
              {postTypes.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-body-sm text-slate">
                  <span aria-hidden="true" className="size-3 rounded-[3px]" style={{ backgroundColor: t.tone }} />
                  {t.label}
                </li>
              ))}
            </ul>
          </div>
          <Caption>Illustrative week showing the mix of post types. Not actual dates or a record of the real schedule.</Caption>
        </figure>
      </div>

      {/* D. Community management */}
      <figure>
        <div className="rounded-xl p-card shadow-soft md:p-card-lg" style={{ backgroundColor: NAVY }}>
          <p className="font-ui text-h4 font-extrabold text-white">Community management</p>
          <ul className="mt-stack grid gap-layout sm:grid-cols-2 lg:grid-cols-4">
            {engagementActivities.map((a) => (
              <li key={a.title} className="rounded-lg bg-white/8 p-5 ring-1 ring-white/15">
                <MessageCircle aria-hidden="true" className="size-5" style={{ color: "#f9a11d" }} />
                <p className="mt-3 font-ui text-body font-bold text-white">{a.title}</p>
                <p className="mt-1 text-body-sm text-white/80">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <Caption>Ongoing engagement activities. No comments, likes or follower figures are reproduced.</Caption>
      </figure>
    </div>
  );
}
