import type { Photo } from "./media";
import { paint2homeImages } from "./paint2home";

/**
 * Portfolio: one presentation per client brand.
 *
 * Honesty rules (see README, "Content rules"):
 *   - `knownWork` lists only deliverables confirmed by Mota Content Media.
 *   - No original client files are held yet, so every visual is either a
 *     "reconstructed" presentation of known work or an "illustrative"
 *     presentation while details are confirmed. Both are labelled on the site.
 *   - No results, metrics, rankings, revenue, awards or endorsements.
 *   - Sample copy inside mockups is written for the presentation.
 */

export type PortfolioCategory =
  | "content-editorial"
  | "branding-design"
  | "video-production"
  | "social-media"
  | "digital-marketing"
  | "web-digital";

export const portfolioCategories: readonly { id: PortfolioCategory; label: string }[] = [
  { id: "content-editorial", label: "Content & Editorial" },
  { id: "branding-design", label: "Branding & Graphic Design" },
  { id: "video-production", label: "Video & Creative Production" },
  { id: "social-media", label: "Social Media Campaigns" },
  { id: "digital-marketing", label: "Digital Marketing" },
  { id: "web-digital", label: "Website & Digital Experiences" },
];

export const categoryLabel = (id: PortfolioCategory) => portfolioCategories.find((c) => c.id === id)?.label ?? id;

export type PresentationStatus = "reconstructed" | "illustrative";

export const statusCopy: Record<PresentationStatus, { label: string; note: string }> = {
  reconstructed: {
    label: "Reconstructed presentation",
    note: "Based on work Mota Content Media delivered for this brand. The visuals are reconstructed presentation mockups, not the original files.",
  },
  illustrative: {
    label: "Illustrative presentation",
    note: "Project details are being confirmed with the client. The visuals are illustrative and do not show delivered work.",
  },
};

export type Project = {
  slug: string;
  /** Client slug from content/clients.ts */
  client: string;
  title: string;
  /** One or two sentences for cards. */
  summary: string;
  categories: readonly PortfolioCategory[];
  status: PresentationStatus;
  background: string;
  /** Only where supported by the known work. */
  objective?: string;
  /** Deliverables confirmed by Mota Content Media. Empty while being confirmed. */
  knownWork: readonly string[];
  /** What the presentation on the page shows. */
  presentation: readonly string[];
  closing: string;
  /** "Campaign Focus & Contribution": qualitative focus areas, used where no analytics are held. */
  focus?: readonly { title: string; body: string }[];
  /** Cover image, or null for a designed typographic cover. */
  cover: Photo | null;
  /** Card and page accent, chosen to suit the industry. */
  theme: { background: string; accent: string; ink: "light" | "dark" };
  /** Feature on the homepage "Selected creative work" section. */
  featured?: boolean;
};

const img = (name: string, width: number, height: number, alt: string, id: string): Photo => ({
  src: `/media/portfolio/${name}`,
  widths: [640, 1280],
  width,
  height,
  alt,
  source: `https://images.unsplash.com/photo-${id}`,
});

/** Supporting photography used inside the project presentations. */
export const portfolioPhotos = {
  hurcannDesk: img("hurcann-desk", 1280, 853, "A laptop, notebook and coffee on a writer's desk", "1499750310107-5fef28a66643"),
  hurcannTypewriter: img("hurcann-typewriter", 1280, 853, "A typewriter, notebook and glasses on a wooden desk", "1432821596592-e2c18b78144f"),
  globeTradingDesk: img("globe-trading-desk", 1280, 604, "A laptop and phone showing trading charts on a dark desk", "1642790106117-e829e14a795f"),
  globeChart: img("globe-chart", 1280, 853, "A candlestick price chart on a dark screen", "1611974789855-9c2a0a7236a3"),
  willworkRing: img("willwork-ring", 1280, 853, "A diamond halo ring on a dark surface", "1605100804763-247f67b3557e"),
  willworkBracelet: img("willwork-bracelet", 1280, 853, "A rose gold bracelet on a blush background", "1611591437281-460bfbe1220a"),
  willworkNecklace: img("willwork-necklace", 1280, 1920, "Layered gold necklaces with a gemstone pendant", "1599643478518-a784e5dc4c8f"),
  christmasFamilyTree: img("christmas-family-tree", 1280, 856, "A family decorating a lit Christmas tree at home", "1545622783-b3e021430fee"),
  christmasFlatlay: img("christmas-flatlay", 1280, 853, "Festive decorations and candy canes on a pink background", "1576919228236-a097c32a5cd4"),
  christmasStockings: img("christmas-stockings", 1280, 854, "Christmas stockings and a bauble in warm light", "1482517967863-00e15c9b44be"),
  credit360Paperwork: img("credit360-paperwork", 1280, 735, "Hands reviewing documents with a calculator and phone", "1554224155-6726b3ff858f"),
  todoHomeDusk: img("todo-home-dusk", 1280, 853, "A family home lit up at dusk", "1568605114967-8130f3a36994"),
  todoHomeDay: img("todo-home-day", 1280, 853, "A white family home with a porch and lawn", "1570129477492-45c003edd2be"),
  trendsdressTeal: img("trendsdress-teal", 1280, 1916, "A fashion model in wide trousers against a teal backdrop", "1509631179647-0177331693ae"),
  trendsdressFloral: img("trendsdress-floral", 1280, 851, "A floral summer dress by the sea", "1496747611176-843222e1e57c"),
  trendsdressRail: img("trendsdress-rail", 1280, 853, "Neutral garments on a clothes rail", "1490481651871-ab68de25d43d"),
  didiwearStore: img("didiwear-store", 1280, 853, "Clothing rails in a boutique", "1445205170230-053b83016050"),
  didiwearFlatlay: img("didiwear-flatlay", 1280, 853, "A flat lay of a knit hat, sweater and jeans", "1556905055-8f358a7a47b2"),
  didiwearKnits: img("didiwear-knits", 1280, 960, "Knitwear hanging beside dried grasses", "1558769132-cb1aea458c5e"),
  gwadarMap: img("gwadar-map", 1280, 850, "A vintage world map", "1524661135-423995f22d0b"),
  habaneroKeyboard: img("habanero-keyboard", 1280, 769, "A gaming keyboard glowing with RGB light", "1538481199705-c710c4e965fc"),
  habaneroArcade: img("habanero-arcade", 1280, 853, "Arcade cabinets glowing in a dark room", "1511512578047-dfb367046420"),
} as const;

const p = portfolioPhotos;

export const projects: readonly Project[] = [
  {
    slug: "hurcann-seo-blog-content",
    client: "hurcann",
    title: "SEO-Focused Blog Content & Editorial Writing",
    summary: "Blog articles and editorial content for Hurcann, written for readers and structured for search.",
    categories: ["content-editorial", "digital-marketing"],
    status: "reconstructed",
    background:
      "Hurcann is a B2B and direct-to-consumer eCommerce platform for hemp-derived products. Mota Content Media wrote blog content and editorial pieces for Hurcann, with search engine optimisation built into how each article was planned and structured.",
    objective: "Produce clear, useful articles that read well and are organised so search engines can understand them.",
    knownWork: ["Blog content writing", "SEO optimisation", "Editorial content"],
    presentation: [
      "An article layout showing headline, introduction and section structure",
      "A search-result preview showing how a title and meta description are written",
      "A content brief outline with heading hierarchy",
    ],
    closing:
      "A content engagement focused on the craft of writing: clear structure, purposeful headings and editorial quality, with search visibility considered from the first draft.",
    cover: p.hurcannDesk,
    theme: { background: "#f4efe6", accent: "#8a6a2f", ink: "dark" },
    featured: true,
  },
  {
    slug: "paint2home-social-media",
    client: "paint2home",
    title: "Social Media Marketing & Community Engagement Campaign",
    summary:
      "Supporting PAINT2home's digital presence through consistent social media content, promotional campaigns and audience engagement.",
    categories: ["social-media", "digital-marketing"],
    status: "reconstructed",
    background:
      "PAINT2home is an online paint store: customers pick a colour and premium paint is delivered to their door. Mota Content Media supported PAINT2home's digital presence through consistent social media content, promotional campaigns and audience engagement. The work focused on showcasing the brand's paint range, keeping its audience informed, encouraging interest in its products and maintaining an active social media presence.",
    objective:
      "Keep the brand visible, make the variety of colours and products easy to see, and give followers reasons to explore the range, through both content production and ongoing social media management.",
    knownWork: [
      "Social media content creation",
      "Regular scheduling and publishing of posts",
      "Promotional posts for paint colours and products",
      "Campaign content around selected colours",
      "Communicating the range of products and colours",
      "Engaging existing followers and new fans",
      "Encouraging product discovery",
      "Maintaining an active, consistent presence",
      "Social media marketing and audience development",
    ],
    presentation: [
      "A campaign overview",
      "Reconstructed colour posts for eight PAINT2home colours, using the brand's own product imagery",
      "Promotional examples using the codes BUTTEREDYAM2 and NOVSKY",
      "An illustration of the regular publishing rhythm",
      "The community management approach",
    ],
    closing:
      "Content production and community management working together: a steady stream of colour-led posts and promotions, published consistently and supported by ongoing conversation with followers, so that people kept discovering how many colours PAINT2home offers.",
    focus: [
      { title: "Consistent brand visibility", body: "Regular publishing kept PAINT2home present in followers' feeds." },
      { title: "Product and colour awareness", body: "Colour-by-colour content showed the breadth of the range." },
      { title: "Regular audience communication", body: "Followers were kept informed about colours, products and promotions." },
      { title: "Community engagement", body: "Existing followers and new fans were engaged in conversation." },
      { title: "Encouraging product discovery", body: "Posts invited people to explore colours and products on the store." },
      { title: "An active social media presence", body: "Ongoing management kept the brand's channels active and current." },
    ],
    cover: paint2homeImages.calienteRoom,
    theme: { background: "#fbf1f3", accent: "#d21e4a", ink: "dark" },
    featured: true,
  },

  {
    slug: "globe-exchange-brand-refresh",
    client: "globe-exchange",
    title: "Rebranding Support & Brand Refresh",
    summary: "Support for Globe's rebranding effort: a brand refresh for a cryptocurrency derivatives exchange.",
    categories: ["branding-design"],
    status: "reconstructed",
    background:
      "Globe is a cryptocurrency derivatives exchange. Mota Content Media supported the company through a substantial rebranding effort, which the client described as the brand facelift it needed.",
    objective: "Refresh how the brand looks and communicates across its digital touchpoints.",
    knownWork: ["Rebranding support", "Brand refresh"],
    presentation: [
      "The current Globe logo in a brand board",
      "Example brand applications across a trading interface and social banner",
    ],
    closing:
      "A rebranding engagement for a digital-first financial technology brand, where consistency across product screens and marketing matters as much as the mark itself.",
    cover: p.globeTradingDesk,
    theme: { background: "#0b0f17", accent: "#c49a50", ink: "light" },
    featured: true,
  },
  {
    slug: "willwork-jewelry-product-storytelling",
    client: "willwork-jewelry",
    title: "Jewellery Brand Content & Product Storytelling",
    summary: "Content writing for a handmade fine gemstone jewellery brand: product stories with craft at the centre.",
    categories: ["content-editorial"],
    status: "reconstructed",
    background:
      "Willwork Jewelry makes handmade fine gemstone jewellery. Mota Content Media provided content writing for the brand.",
    objective: "Write about each piece in a way that reflects the care that goes into making it.",
    knownWork: ["Content writing"],
    presentation: [
      "A product page with sample product storytelling",
      "An editorial spread for a jewellery journal",
      "The Willwork Jewelry logo on its brand green",
    ],
    closing:
      "Writing for fine jewellery is about restraint and detail: describing stones, settings and craftsmanship so that the copy feels as considered as the piece.",
    cover: p.willworkRing,
    theme: { background: "#e9efe9", accent: "#789e83", ink: "dark" },
    featured: true,
  },
  {
    slug: "christmas-everyday-club-publishing",
    client: "christmas-everyday-club",
    title: "Christmas Publishing, Creative Content & Promotional Campaigns",
    summary: "Christmas books, printables, colouring pages and promotional videos, wrapped in one festive brand.",
    categories: ["content-editorial", "video-production", "branding-design"],
    status: "reconstructed",
    background:
      "Mota Content Media produced Christmas publishing and promotional creative for Christmas Everyday Club, spanning books, printable products, colouring pages, book promotional videos and Christmas-themed marketing visuals.",
    objective: "Bring a family of festive products together under one warm, recognisable look.",
    knownWork: ["Christmas books", "Printable products", "Colouring pages", "Book promotional videos", "Christmas-themed marketing visuals"],
    presentation: [
      "Book cover and publishing mockups",
      "A printable colouring page",
      "A promotional video frame and marketing graphics",
    ],
    closing:
      "Publishing and promotion working together: products designed to be enjoyed at home and promoted with the same festive art direction.",
    cover: p.christmasFamilyTree,
    theme: { background: "#2a1416", accent: "#d9b36c", ink: "light" },
    featured: true,
  },
  {
    slug: "credit360",
    client: "credit360",
    title: "Brand & Content Presentation",
    summary: "Project details are being confirmed. An illustrative presentation of brand and content work.",
    categories: [],
    status: "illustrative",
    background:
      "Credit360 is one of the brands Mota Content Media has worked with. The specific deliverables are being confirmed before they are presented here.",
    knownWork: [],
    presentation: ["An illustrative content layout", "Supporting photography"],
    closing: "This presentation will be completed with the original deliverables once they are confirmed.",
    cover: p.credit360Paperwork,
    theme: { background: "#eef3f8", accent: "#123b70", ink: "dark" },
  },
  {
    slug: "todo-pest-control",
    client: "todo-pest-control",
    title: "Service Promotion & Educational Content",
    summary: "Illustrative service-promotion and educational content ideas for a pest control business.",
    categories: ["content-editorial", "social-media"],
    status: "illustrative",
    background:
      "ToDo Pest Control is one of the brands Mota Content Media has worked with. The deliverables are being confirmed; this presentation shows the kind of service-promotion and educational content suited to the industry.",
    knownWork: [],
    presentation: ["An educational social media carousel", "A service-promotion layout", "Home-setting photography"],
    closing: "Educational content helps homeowners understand prevention; service promotion makes it easy to get in touch. Original deliverables will be added once confirmed.",
    cover: p.todoHomeDusk,
    theme: { background: "#eaf1ea", accent: "#2f6b3a", ink: "dark" },
  },
  {
    slug: "trendsdress",
    client: "trendsdress",
    title: "Fashion Campaign Presentation",
    summary: "An illustrative fashion presentation: lookbook layouts and social creatives.",
    categories: ["social-media"],
    status: "illustrative",
    background:
      "TrendsDress is one of the brands Mota Content Media has worked with. The deliverables are being confirmed; this presentation shows fashion-oriented creative in the brand's spirit.",
    knownWork: [],
    presentation: ["A lookbook layout", "Social media story and post creatives"],
    closing: "Fashion creative lives on rhythm and imagery. Original deliverables will be added once confirmed.",
    cover: p.trendsdressTeal,
    theme: { background: "#e6f4f2", accent: "#0f766e", ink: "dark" },
    featured: false,
  },
  {
    slug: "didi-wear",
    client: "didi-wear",
    title: "Apparel Brand Presentation",
    summary: "An illustrative apparel presentation with product and promotional mockups.",
    categories: ["branding-design"],
    status: "illustrative",
    background:
      "Didi Wear is one of the brands Mota Content Media has worked with. The deliverables and product range are being confirmed; this presentation shows apparel-focused brand applications.",
    knownWork: [],
    presentation: ["A hang tag and label concept using the brand name", "Product and promotional mockups"],
    closing: "Original deliverables will be added once confirmed.",
    cover: p.didiwearStore,
    theme: { background: "#f6efe9", accent: "#9a5b3c", ink: "dark" },
  },
  {
    slug: "solar-klean",
    client: "solar-klean",
    title: "Brand & Content Presentation",
    summary: "Project details are being confirmed. Presented with a typographic cover until then.",
    categories: [],
    status: "illustrative",
    background:
      "Solar Klean is one of the brands Mota Content Media has worked with. The company's services and the work delivered are being confirmed before they are presented.",
    knownWork: [],
    presentation: ["A typographic brand presentation"],
    closing: "This presentation will be completed with the original deliverables once they are confirmed.",
    cover: null,
    theme: { background: "#123b70", accent: "#f2c14e", ink: "light" },
  },
  {
    slug: "wearegwadar",
    client: "wearegwadar",
    title: "Brand & Content Presentation",
    summary: "Project details are being confirmed. An illustrative editorial presentation.",
    categories: [],
    status: "illustrative",
    background:
      "WeAreGwadar is one of the brands Mota Content Media has worked with. The organisation's purpose and the work delivered are being confirmed before they are presented.",
    knownWork: [],
    presentation: ["An illustrative editorial layout"],
    closing: "This presentation will be completed with the original deliverables once they are confirmed.",
    cover: p.gwadarMap,
    theme: { background: "#efe8da", accent: "#1f5f7a", ink: "dark" },
  },
  {
    slug: "habanero-games",
    client: "habanero-games",
    title: "Gaming Promotional Design Concepts",
    summary: "Illustrative promotional design concepts for a gaming brand.",
    categories: ["branding-design", "social-media"],
    status: "illustrative",
    background:
      "Habanero Games is one of the brands Mota Content Media has worked with. The deliverables are being confirmed; this presentation shows gaming-related promotional design concepts. Mota Content Media does not claim to have developed any games or gaming products.",
    knownWork: [],
    presentation: ["Promotional banner concepts", "Social media creative concepts"],
    closing: "Original deliverables will be added once confirmed.",
    cover: p.habaneroKeyboard,
    theme: { background: "#120b1f", accent: "#ff5a3c", ink: "light" },
    featured: true,
  },
];

export const workHref = (slug: string) => `/work/${slug}/`;
export const getProject = (slug: string) => projects.find((project) => project.slug === slug);
