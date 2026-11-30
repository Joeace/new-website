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
    logo: { kind: "wordmark" },
    identity: "unverified",
    note: "No public record found under this exact name (similar names such as Hypercann and Ayurcann are unrelated). Confirm website and logo with the client.",
  },
  {
    slug: "painthome",
    name: "PAINTHome",
    logo: { kind: "wordmark" },
    identity: "unverified",
    industry: "Paint and home décor",
    industrySource: "Mota Content Media",
    note: "No public website found. The paint colours (Caliente, Blacktop, Buttered Yam, October Mist, November Skies) were supplied by Mota Content Media. The approved testimonial is attributed to 'paint2home': confirm whether this is the same brand before linking them.",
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
    slug: "everyday-christmas-club",
    name: "Everyday Christmas Club",
    logo: { kind: "wordmark" },
    identity: "unverified",
    industry: "Christmas publishing and printables",
    industrySource: "Mota Content Media",
    note: "No public listing found. Deliverables supplied by Mota Content Media.",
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
