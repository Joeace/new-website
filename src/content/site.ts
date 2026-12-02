/**
 * Core brand facts, used for metadata and shared copy.
 * Only confirmed brand statements belong here: no invented statistics,
 * clients, awards or testimonials.
 */
export const site = {
  name: "Mota Content Media",
  tagline: "Ideas into influence. Content into growth.",
  positioning: "Creative Thinking. Intelligent Technology. Measurable Growth.",
  description:
    "Mota Content Media is a creative technology and digital marketing agency offering bespoke content creation, multimedia production, graphic design, social media management, advertising and digital marketing.",
  locale: "en_GB",
  /*
   * Official contact details (supplied by Mota Content Media, Prompt 15).
   * The single source for every email, telephone and location shown on the
   * site, in metadata and in structured data. No street address has been
   * provided, so none is shown.
   */
  contact: {
    email: "info@motacontentmedia.com",
    emailHref: "mailto:info@motacontentmedia.com",
    phone: { display: "+2348108072062", href: "tel:+2348108072062" },
    location: "Abuja, Nigeria",
    locality: "Abuja",
    country: "NG",
  },
} as const;
