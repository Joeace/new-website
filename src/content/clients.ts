/**
 * Brands Mota Content Media has worked with.
 *
 * Every logo, website and industry here is recorded with how it was
 * verified. Rules (see README, "Content rules"):
 *   - Only official logos, copied unaltered from the brand's own website.
 *   - Where a logo cannot be verified, a typographic placeholder shows the
 *     brand's exact name (`logo: { kind: "wordmark" }`). Replace it by adding
 *     the official file to /public/media/clients and switching to "image".
 *   - Websites and industries are listed only when verified. Never guess a
 *     domain or social account.
 *   - Appearing here is not an endorsement by the brand.
 *
 * Research log: November 2026 (web search plus the brands' own sites).
 */

export type Verification =
  /** Identity confirmed against the brand's official website. */
  | "verified"
  /** A plausible public match exists, but it is not confirmed to be this client. */
  | "probable"
  /** No reliable public record found. Name as supplied by Mota Content Media. */
  | "unverified";

export type ClientLogo =
  | {
      kind: "image";
      src: string;
      width: number;
      height: number;
      /** Background the brand itself presents the logo on (keeps original colours). */
      background?: string;
      /** Square or circular marks are shown taller than wordmark logos. */
      shape?: "wide" | "square";
      /** Where the file was copied from. */
      source: string;
    }
  | { kind: "wordmark" };

export type Client = {
  slug: string;
  /** Exact name as supplied by Mota Content Media. */
  name: string;
  logo: ClientLogo;
  identity: Verification;
  /** Official website, only when verified. */
  website?: string;
  /** Industry, only when verified (or stated by Mota Content Media; see industrySource). */
  industry?: string;
  industrySource?: "official website" | "public profiles" | "Mota Content Media";
  /** Research notes for whoever confirms the remaining details. Not shown on the site. */
  note: string;
};

export const clients: readonly Client[] = [
  {
    slug: "hurcann",
    name: "Hurcann",
    logo: {
      kind: "image",
      src: "/media/clients/hurcann-logo.png",
      width: 900,
      height: 128,
      source: "https://hurcann.com/ (Hurcann_Finals-03.png from the site header; transparent margin trimmed only)",
    },
    identity: "verified",
    website: "https://hurcann.com/",
    industry: "Hemp and cannabis products marketplace (B2B and direct to consumer)",
    industrySource: "official website",
    note: "Official site describes a B2B and direct-to-consumer eCommerce platform for hemp-derived products. Its blog ('OMG Herb', hurcann.com/blogs/omgherb) matches the blog content work.",
  },

  {
    slug: "paint2home",
    /* Mandatory spelling: PAINT (uppercase) + 2 + home (lowercase), one word. */
    name: "PAINT2home",
    logo: {
      kind: "image",
      src: "/media/clients/paint2home-logo.png",
      width: 1431,
      height: 310,
      source: "https://paint2home.com/ (Paint2home-Logo.png from the site header, unaltered)",
    },
    identity: "verified",
    website: "https://paint2home.com/",
    industry: "Online paint store: interior and exterior paint delivered to the door",
    industrySource: "official website",
    note: "Official profiles linked from paint2home.com: facebook.com/Paint2Home, instagram.com/paint2home, youtube.com/@paint2home (Facebook and Instagram content could not be reviewed from this environment). The approved testimonial ('paint2home') is from this brand.",
  },

  {
    slug: "globe-exchange",
    name: "Globe Exchange",
    logo: {
      kind: "image",
      src: "/media/clients/globe-logo.svg",
      width: 252,
      height: 74,
      source: "https://globe.exchange/ (header logo SVG, unaltered)",
    },
    identity: "verified",
    website: "https://globe.exchange/",
    industry: "Cryptocurrency derivatives exchange",
    industrySource: "official website",
    note: "globedx.com redirects to globe.exchange. Matches the approved testimonial from 'Globe Derivatives Exchange'.",
  },
  {
    slug: "willwork-jewelry",
    name: "Willwork Jewelry",
    logo: {
      kind: "image",
      src: "/media/clients/willwork-jewelry-logo-white.png",
      width: 900,
      height: 213,
      background: "#789e83",
      source: "https://willworkjewelry.com/ (logo_white_1.png from the site header; sage green taken from the brand's own share image)",
    },
    identity: "verified",
    website: "https://willworkjewelry.com/",
    industry: "Handmade fine gemstone jewellery",
    industrySource: "official website",
    note: "Official site describes handmade fine gemstone jewellery. The site header also carries a seasonal Santa logo variant; the standard logo is used here.",
  },
  {
    slug: "christmas-everyday-club",
    /* Official name. Supplied to us as "Everyday Christmas Club"; the brand's own
       YouTube channel, Facebook page and Amazon author page use "Christmas Everyday Club". */
    name: "Christmas Everyday Club",
    logo: {
      kind: "image",
      src: "/media/clients/christmas-everyday-club-logo.jpg",
      width: 480,
      height: 480,
      shape: "square",
      source: "Profile image of the brand's YouTube channel, youtube.com/channel/UCoZAcmdDGBgd-T6kIMBJvTg (resized only)",
    },
    identity: "verified",
    industry: "Christmas books, colouring pages, printables and podcast",
    industrySource: "public profiles",
    note: "Christmas brand run by Jay Roberts across YouTube, a podcast, Facebook (@Christmaseveryday.club) and an Amazon author page; also a paid Christmas Everyday Colouring Club. No standalone website found, so none is linked.",
  },

  {
    slug: "credit360",
    name: "Credit360",
    logo: { kind: "wordmark" },
    identity: "probable",
    note: "Public profiles describe a Miami credit repair company at credit360.biz; a separate credit360.ca also exists. Not confirmed which (if either) is the client, so no website, industry or logo is shown.",
  },
  {
    slug: "todo-pest-control",
    name: "ToDo Pest Control",
    logo: { kind: "wordmark" },
    identity: "unverified",
    industry: "Pest control services",
    industrySource: "Mota Content Media",
    note: "No public website or listing found under this name. Confirm location, website and logo.",
  },
  {
    slug: "trendsdress",
    name: "TrendsDress",
    logo: { kind: "wordmark" },
    identity: "unverified",
    industry: "Fashion",
    industrySource: "Mota Content Media",
    note: "No brand found under this exact name. Confirm website and logo.",
  },
  {
    slug: "didi-wear",
    name: "Didi Wear",
    logo: { kind: "wordmark" },
    identity: "unverified",
    industry: "Fashion and apparel",
    industrySource: "Mota Content Media",
    note: "Several unrelated 'Didi' fashion labels exist (Netherlands, Belarus, Malta); none confirmed as Didi Wear. Product range not assumed.",
  },
  {
    slug: "solar-klean",
    name: "Solar Klean",
    logo: { kind: "wordmark" },
    identity: "probable",
    note: "Possible match: Solar-Klean, LLC, a San Francisco Bay Area solar panel cleaning company (directory listings only, no official site found). Not confirmed as the client, so its services are not assumed.",
  },
  {
    slug: "wearegwadar",
    name: "WeAreGwadar",
    logo: { kind: "wordmark" },
    identity: "unverified",
    note: "No organisation or account found under this name. The name refers to Gwadar, Pakistan; the organisation's purpose is not assumed.",
  },
  {
    slug: "habanero-games",
    name: "Habanero Games",
    logo: { kind: "wordmark" },
    identity: "probable",
    note: "Possible match: Habanero (Habanero Systems), an online casino slot and table game developer. Not confirmed as the client. No claim that Mota Content Media developed games.",
  },
];

export const getClient = (slug: string) => clients.find((client) => client.slug === slug);
