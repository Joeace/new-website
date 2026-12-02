import type { Photo } from "./media";

/**
 * PAINT2home social media work: the data behind the reconstructed posts on
 * /work/paint2home-social-media/.
 *
 * Every post here is a RECONSTRUCTED portfolio mockup in the style of the
 * content Mota Content Media produced. Images are PAINT2home's own product
 * imagery from paint2home.com; colour names, swatch colours and descriptions
 * follow the official product pages. No dates, discount amounts, conditions,
 * likes, comments or follower numbers are invented.
 *
 * To replace a mockup with the original post, add the screenshot to
 * /public/media/clients/paint2home/ and set `original` to its path.
 */

const official = (name: string, alt: string): Photo => ({
  src: `/media/clients/paint2home/${name}`,
  widths: [480, 960],
  width: 960,
  height: 960,
  alt,
  source: `https://paint2home.com/cdn/shop/files/${name}.png`,
});

export const paint2homeImages = {
  calienteRoom: official("caliente-living-room", "A living room with a feature wall in Caliente red"),
  calienteBrush: official("caliente-brush", "A brush applying Caliente red paint"),
  octoberMistBathroom: official("october-mist-bathroom", "A bathroom painted in October Mist"),
  octoberMistBrush: official("october-mist-brush", "A brush applying October Mist to a wall"),
  blacktopRoom: official("blacktop-living-room", "A living room painted in Blacktop"),
  blacktopBrush: official("blacktop-brush", "A brush loaded with Blacktop paint"),
  butteredYamHallway: official("buttered-yam-hallway", "A hallway with a bench against a Buttered Yam wall"),
  butteredYamBrush: official("buttered-yam-brush", "A brush applying Buttered Yam paint"),
  sageTintExterior: official("sage-tint-exterior", "A house exterior painted in Sage Tint"),
  sageTintBrush: official("sage-tint-brush", "A brush applying Sage Tint to a wall"),
  paleCherryBathroom: official("pale-cherry-blossom-bathroom", "A bathroom painted in Pale Cherry Blossom"),
  paleCherryBrush: official("pale-cherry-blossom-brush", "A gloved hand painting a wall in Pale Cherry Blossom"),
  amberWavesKitchen: official("amber-waves-kitchen", "A kitchen with cabinets in Amber Waves"),
  amberWavesBrush: official("amber-waves-brush", "A brush applying Amber Waves paint"),
  novemberSkiesHallway: official("november-skies-hallway", "A hallway painted in November Skies"),
  novemberSkiesBrush: official("november-skies-brush", "A brush applying November Skies paint"),
} as const;

export type ColourPost = {
  colour: string;
  /** Sampled from the official swatch image on the product page. */
  hex: string;
  /** Short descriptor drawn from the official product description. */
  line: string;
  image: Photo;
  /** Format the reconstruction shows. */
  format: "feed" | "story";
  /** Promo code used in a PAINT2home promotion (supplied by Mota Content Media). */
  promoCode?: string;
  /** Path to the original post screenshot, when supplied. */
  original?: string;
};

const i = paint2homeImages;

export const colourPosts: readonly ColourPost[] = [
  { colour: "Caliente", hex: "#8a2829", line: "A vibrant, bold red that adds a pop of energy to any room.", image: i.calienteRoom, format: "feed" },
  { colour: "October Mist", hex: "#b6b7a5", line: "A gentle hue for a serene backdrop to relax and reflect.", image: i.octoberMistBathroom, format: "feed" },
  { colour: "Blacktop", hex: "#393d3c", line: "A deep, dark hue that brings a sense of elegance.", image: i.blacktopRoom, format: "feed" },
  { colour: "Buttered Yam", hex: "#c2753f", line: "A sunny colour to brighten even the darkest spaces.", image: i.butteredYamHallway, format: "story", promoCode: "BUTTEREDYAM2" },
  { colour: "Sage Tint", hex: "#c0cdc3", line: "Between green and blue, with a soft grey cast: calm and airy.", image: i.sageTintExterior, format: "feed" },
  { colour: "Pale Cherry Blossom", hex: "#e0ccc5", line: "A light, faded pink with soft, sentimental warmth.", image: i.paleCherryBathroom, format: "feed" },
  { colour: "Amber Waves", hex: "#ecbf7e", line: "Transform dated walls into a haven of style.", image: i.amberWavesKitchen, format: "feed" },
  { colour: "November Skies", hex: "#acbac7", line: "A moody gray-blue, reminiscent of overcast autumn days.", image: i.novemberSkiesHallway, format: "story", promoCode: "NOVSKY" },
];

/** The kinds of post that made up the regular publishing rhythm. */
export const postTypes = [
  { id: "spotlight", label: "Colour spotlight", tone: "#d21e4a" },
  { id: "room", label: "Room inspiration", tone: "#181d49" },
  { id: "promo", label: "Promotion", tone: "#f9a11d" },
  { id: "tip", label: "Painting tip", tone: "#2fb14c" },
  { id: "community", label: "Community question", tone: "#4796d1" },
] as const;

/** An illustrative publishing rhythm: post types across a week. Not real dates or a real schedule. */
export const publishingWeek: readonly { day: string; posts: readonly (typeof postTypes)[number]["id"][] }[] = [
  { day: "Mon", posts: ["spotlight"] },
  { day: "Tue", posts: ["tip"] },
  { day: "Wed", posts: ["room", "community"] },
  { day: "Thu", posts: ["promo"] },
  { day: "Fri", posts: ["spotlight"] },
  { day: "Sat", posts: ["room"] },
  { day: "Sun", posts: ["community"] },
];

/** How the community was looked after (the confirmed areas of work; activities, not results). */
export const engagementActivities = [
  { title: "Engaging existing followers", body: "Keeping the conversation going with the people who already followed the brand." },
  { title: "Welcoming new fans", body: "Being responsive and friendly as new people discovered PAINT2home." },
  { title: "Communicating the range", body: "Helping the audience see how many colours and products were available." },
  { title: "Encouraging discovery", body: "Pointing followers towards colours and products worth exploring on the store." },
];

/** Official profiles linked from paint2home.com. */
export const paint2homeProfiles = [
  { label: "Facebook", href: "https://www.facebook.com/Paint2Home" },
  { label: "Instagram", href: "https://www.instagram.com/paint2home/" },
  { label: "YouTube", href: "https://www.youtube.com/@paint2home" },
];
