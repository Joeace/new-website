# Mota Content Media

Website for Mota Content Media, a creative technology and digital marketing agency.

> Ideas into influence. Content into growth.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, with design tokens in `src/app/globals.css` |
| Motion | Motion for React (`motion/react`) |
| Fonts | Playfair Display (headings), Manrope (interface) and Inter (body), self-hosted at build time via `next/font` |
| Hosting | Cloudflare, served as a static export from `out/` |

Libraries are added only when a feature needs them. GSAP, Three.js / React Three Fiber and Lucide are planned but not yet installed.

## Getting started

Requires Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Static production build into `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types plus TypeScript |
| `npm run check` | Lint, type-check and build: run before pushing |

## Deployment (Cloudflare)

`main` is the only branch. Every push to it triggers a Cloudflare Pages production build.

- **Build command:** `npm run build` (set in the Cloudflare dashboard under Settings → Build)
- **Build output directory:** `out` (set in `wrangler.toml`, which overrides the dashboard)
- **Node version:** 22 (read from `.nvmrc`; or set `NODE_VERSION=22`)
- **Production branch:** `main`

If a deploy finishes in seconds and the site is blank, the build command is missing: Cloudflare uploaded the repository instead of the built site.

Because the site is a static export, server-only Next.js features (Server Actions, route handlers, `next/image` optimisation, redirects and headers in `next.config.ts`) are unavailable. Optimise images before committing them, and use a Cloudflare Function for anything that needs a server, such as the contact form.

## Project structure

```
src/
  app/
    globals.css         Design tokens and visual utilities (single source of truth)
    layout.tsx          Fonts, metadata, MotionProvider
    design-system/      page.dev.tsx: internal preview, `npm run dev` only
  components/
    layout/             Footer and CopyrightYear (site-wide, rendered once in app/layout.tsx)
    navigation/         Header, DesktopNavigation, ServicesMegaMenu, MobileNavigation,
                        NavigationLink, Logo
    sections/           PageIntro (shared inner-page opening)
    home/               HomeHero, hero/HeroVideo, HomeAbout, HomeServices, HomeWhyChoose, HomeApproach, HomeFeaturedWork, HomeClients, HomeAudiences, HomeTrust, HomeFinale
    media/              Photo (responsive WebP), MediaTexture (background photography)
    clients/            ClientLogo (official logo or typographic wordmark)
    portfolio/          ProjectTile, ProjectCover, PortfolioGrid (filters), ProjectShowcase (per-project presentations)
    ui/                 Heading, Accent, Eyebrow, Text, Button, Card, Chip, Container,
                        Section, SectionHeading, Grid, Divider, MediaFrame, IconFrame
    cards/              Service, Feature, Portfolio, Testimonial, Industry, Article
    motion/             MotionProvider, Reveal
  content/              Typed site content: site.ts, navigation.ts, services.ts, home.ts, media.ts (photo, texture and video registry),
                        clients.ts (12 client brands with logo verification), portfolio.ts (projects, categories), work.ts
  lib/                  Fonts, motion tokens for JS, utilities
public/
  brand/                mcm-logo-source.png (original, unaltered) and mcm-logo.webp (web copy)
  media/                photos/, textures/, video/ and CREDITS.md (sources and licences)
```

## Routes

| Route | Status |
| --- | --- |
| `/` | Homepage: hero, About, What We Do, Why Choose Mota Content Media, How We Work, Selected Creative Work, Who We Work With, Trust & Partnership and the closing finale |
| `/services/` | Six service cards |
| `/services/[slug]/` | One page per service, generated from `content/services.ts`: `content-writing`, `audio-production`, `video-production`, `graphic-design`, `social-media`, `digital-marketing` |
| `/contact/` | Email contact (address set in `src/content/site.ts`) |
| `/about/`, `/work/`, `/insights/`, `/create-your-service/` | Planned pages showing an "in development" notice |

Official contact details (email, telephone, location) are defined once in `contact` in `src/content/site.ts` and used by the footer, the Contact page, metadata and structured data. Navigation items and services are defined once in `src/content/` and shared by the header, mega menu, mobile menu and pages. Footer content (links, legal routes and social profiles) lives in `footer` in `src/content/navigation.ts`; the social profiles there are **placeholders** (marked `PLACEHOLDER` in the code) until the real details are supplied. The legal pages `/privacy-policy/`, `/terms-and-conditions/` and `/cookie-policy/` show an "in development" notice until the documents are written.

Run `npm run dev` and open `/design-system/` to see every token and component. Files ending in `.dev.tsx` are routes only in development and are never built into the live site.

## Design system

All tokens live in `src/app/globals.css` and become Tailwind utilities. Motion timings are mirrored in `src/lib/motion.ts` for Motion for React; change both together.

### Colour

| Token | Hex | Use | Contrast on white |
| --- | --- | --- | --- |
| `night` | `#0A1730` | Hero, portfolio and footer bands | |
| `gold` | `#C49A50` | Signature accent on dark: accent words, rules, gold buttons | 2.6 (4.3 on deep) |
| `champagne` | `#D8C6A4` | Accent text on dark | 10.9 on night |
| `gold-ink` | `#8A6A2F` | Gold for text on light backgrounds (eyebrows, accent words) | 5.0 |
| `charcoal` / `sand` | `#29251F` / `#B9A991` | Supporting warm neutrals (gold button text) | |
| `white` | `#FFFFFF` | Dominant background | |
| `ice` / `surface` | `#F4F7FB` | Alternate sections, card fills | |
| `silver` / `line` | `#DCE2EA` | Borders, dividers (decorative) | 1.3 |
| `mist` | `#EAF2FD` | Faint highlight fill | |
| `electric` | `#2F80ED` | Accents, icons, focus ring, glows, large text | 3.9 |
| `interactive` | `#1C6AD4` | Buttons and links | 5.2 |
| `deep` | `#123B70` | Emphasis and highlighted headings | 11.1 |
| `midnight` / `ink` | `#17243A` | Body text, rare dark bands | 15.6 |
| `slate` | `#4A5872` | Secondary text | 7.2 |
| `muted` | `#5F6C85` | Captions and meta | 5.3 |
| `line-strong` | `#8592A8` | Form-field borders | 3.2 |

**Accessibility rule:** brand electric blue is 3.9:1 on white, below the 4.5:1 needed for normal text, so white button labels and small links use `interactive` blue instead. Electric blue is for large text, icons, focus rings and glows.

### Typography

Headings use Playfair Display (`font-display`), with its italic in gold for accent words (`Accent`, `text-accent`). Manrope (`font-ui`) sets the logo wordmark, navigation and numerals; everything else uses Inter (`font-sans`). Sizes are fluid between 360px and 1440px viewports.

| Utility | Phone → desktop | Use |
| --- | --- | --- |
| `text-display` | 44 → 96px, 500 | Hero statements |
| `text-h1` | 36 → 68px, 500 | Page titles |
| `text-h2` | 30 → 52px, 500 | Section titles |
| `text-h3` | 22 → 30px, 600 | Sub-sections, large cards |
| `text-h4` | 19 → 22px, 600 | Cards and lists |
| `text-body-lg` | 18 → 21px | Introductions |
| `text-body` | 16 → 17px | Body copy |
| `text-body-sm` | 14px | Captions, meta, card text |
| `text-label` | 12px, 600, uppercase | Eyebrows and labels |
| `text-button` | 15px, 600 | Buttons |
| `text-nav` | 15px, 500 | Navigation |

### Layout and spacing

- **Breakpoints:** `sm` 640, `md` 768 (tablet), `lg` 1024 (desktop), `xl` 1280, `2xl` 1536.
- **Containers:** `max-w-prose` 672, `max-w-narrow` 832, `max-w-content` 1280, `max-w-wide` 1440, all with the fluid `px-gutter` (20 → 48px).
- **Section padding:** `py-section-sm`, `py-section`, `py-section-lg`.
- **Grid gaps:** `gap-layout-sm`, `gap-layout`, `gap-layout-lg`. The `Grid` component provides 2, 3, 4 and 12-column presets.
- **Card padding:** `p-card-sm`, `p-card`, `p-card-lg`.
- **Text rhythm:** `gap-stack-xs`, `gap-stack-sm`, `gap-stack`, `gap-stack-lg`.
- **Navigation:** `h-nav` (64 → 80px) and `gap-nav-gap`.
- **Icons:** `size-icon-sm` 16, `size-icon` 20, `size-icon-lg` 24, `size-icon-xl` 32.

### Components

- **Buttons:** `primary`, `secondary` and `text` variants; `sm`, `md` and `lg` sizes; optional sliding arrow; hover, focus, active and disabled states.
- **Cards:** a base `Card` with `raised`, `outline`, `ice`, `glass`, `inverse` and `plain` surfaces, plus the six card types. Linked cards use one stretched link, so the whole card is clickable and announced once.
- **Section backgrounds:** `white`, `ice`, `fade`, `glow` (optional `grid` overlay) and `midnight`. White should carry most of the site.
- **Media:** `MediaFrame` for consistent ratios, radius, cover cropping, hover zoom and text scrims.

### Motion

CSS transitions handle hover and focus: 150ms colour, 250ms buttons and links, 500ms cards and 800ms reveals, using `ease-standard` and `ease-out-expo`. `Reveal` handles entrance animation. `MotionProvider` and a global CSS rule both honour `prefers-reduced-motion`.

Scroll-linked effects that need no JavaScript use the `scroll-reveal`, `scroll-drift`, `scroll-grow-x`, `scroll-grow-y` and `scroll-spotlight` utilities (CSS scroll-driven animations). Browsers without support, and visitors who prefer reduced motion, see the content in its final position.

## Art direction: premium creative media studio

Blue leads, white balances, gold elevates. Deep and night blue carry the hero, Why Choose, portfolio, finale and footer; white and ice carry reading; champagne gold marks accent words, rules, numerals and the signature call to action. The logo is never altered.

The site is human-centred: a cinematic hero showreel of real production work (`HeroVideo`, poster first, skipped for reduced motion and Data Saver, paused off-screen), photography in every service card and in About, Why Choose and the finale, and large monochrome media photographs as section textures (`MediaTexture`, 6–12%). Concept projects pair real imagery with deliverable mockups and two click-to-play video previews.

All media is temporary, local and replaceable: see `src/content/media.ts` and `public/media/CREDITS.md`. The photographs are illustrative and must never be presented as Mota Content Media staff, clients or work.

## Content rules

Always use the full brand name, Mota Content Media; never shorten it to "Mota".

Client names are spelled exactly as the brand does, and never uppercased by CSS: **PAINT2home** (PAINT uppercase, 2, home lowercase, one word), Christmas Everyday Club, WeAreGwadar, TrendsDress, Credit360.

Testimonials (Trust & Partnership section) are supplied and approved by Mota Content Media: keep the clients' wording, attribute by organisation only unless a named person has agreed, and show no more than two on the homepage.

Client brands (`content/clients.ts`): show an official logo only when copied unaltered from the brand's own website, and record its source; otherwise show the exact name as a typographic wordmark. List a website or industry only when verified. Never imply endorsement.

Portfolio (`content/portfolio.ts`, `/work/`): every project is labelled either a "Reconstructed presentation" (known work, reconstructed visuals) or an "Illustrative presentation" (details being confirmed). `knownWork` lists only deliverables confirmed by Mota Content Media. Never add results, metrics, rankings, revenue, awards or endorsements. Replace mockups with original files as they are supplied.

Never add invented testimonials, statistics, clients, awards or credentials, and never ship UI that looks functional but does nothing.

## Project enquiry form (Contact page)

The form at `/contact/` (`src/components/contact/EnquiryForm.tsx`, copy and settings in `src/content/enquiry.ts`) submits from the visitor's browser to [Web3Forms](https://web3forms.com/) (`https://api.web3forms.com/submit`). Visitors stay on the page; a success message appears only when Web3Forms confirms delivery.

To connect it:

1. Go to https://web3forms.com/, choose **Create Access Key**, enter `info@motacontentmedia.com` and submit. The access key arrives in that inbox. Notifications are delivered to the email address the key was created with.
2. In Cloudflare Pages: **Workers & Pages → new-website → Settings → Environment variables**, add `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` with the key for **Production** (and Preview, if wanted), then redeploy (it is read at build time).
3. For local development, copy `.env.example` to `.env.local` and paste the key there.

Until a key is set, the form shows a notice with the email address and phone number and never reports a successful submission. Web3Forms access keys are public by design, but the key is kept out of the repository so it can be changed without a code edit. The free plan allows 250 submissions a month and only accepts browser (client-side) submissions.

