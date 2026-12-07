import type { Photo } from "./media";
import { photos } from "./media";

/**
 * Full copy for the six service pages (/services/<slug>/).
 *
 * Rules: offerings come only from the established capabilities in
 * content/services.ts. No prices, turnaround promises, guaranteed results,
 * awards, certifications, studio facilities or client claims. Relevant work
 * links only to portfolio projects labelled "reconstructed" (known work).
 */

export type ServicePage = {
  slug: string;
  meta: { title: string; description: string };
  hero: { eyebrow: string; lead: string; accent: string; intro: string; photo: Photo; photoPosition?: string };
  /** Signature visual treatment for the page. */
  motif: "editorial" | "waveform" | "cinema" | "composition" | "feed" | "network";
  challenge: { heading: string; intro: string; points: readonly { title: string; body: string }[] };
  offer: { intro: string; groups: readonly { title: string; body: string; items: readonly string[] }[] };
  approach: readonly { title: string; body: string }[];
  why: { intro: string; pillars: readonly { title: string; body: string }[] };
  /** Portfolio project slugs (reconstructed presentations only). */
  work: readonly string[];
  /** Shown when there is no relevant portfolio project yet. */
  workPlaceholder?: string;
  faqs: readonly { q: string; a: string }[];
  related: readonly string[];
  cta: { heading: string; body: string };
};

export const servicePages: readonly ServicePage[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "content-writing",
    meta: {
      title: "Content Writing & Editorial Strategy",
      description:
        "Website copy, blog articles, SEO content, email, whitepapers, editorial planning and book writing support from Mota Content Media in Abuja, Nigeria.",
    },
    hero: {
      eyebrow: "Content Writing & Editorial Strategy",
      lead: "Words That Earn Attention",
      accent: "and Build Trust.",
      intro:
        "Clear, purposeful writing that explains what you do, why it matters and why your audience should choose you, from a single web page to a complete editorial programme.",
      photo: photos.serviceContentWriting,
      photoPosition: "50% 40%",
    },
    motif: "editorial",
    challenge: {
      heading: "Good businesses are often hard to explain.",
      intro:
        "Most organisations know their value but struggle to put it into words that land with the people they want to reach. Content gets written in a hurry, in different voices, without a plan behind it.",
      points: [
        { title: "Unclear messaging", body: "Visitors cannot tell quickly what you offer, who it is for or why it is different." },
        { title: "Inconsistent voice", body: "Website, emails and articles sound as if they come from different companies." },
        { title: "Content without direction", body: "Articles are published occasionally, with no plan connecting them to business goals." },
        { title: "No time to write well", body: "Teams know their subject but rarely have the hours to research, draft and polish." },
      ],
    },
    offer: {
      intro: "Writing and editorial support for businesses, organisations and individual authors.",
      groups: [
        {
          title: "Business & Website Writing",
          body: "Copy that explains your offer clearly and moves readers to act.",
          items: ["B2B and B2C content writing", "Website copywriting", "Service and product descriptions"],
        },
        {
          title: "Articles & SEO Content",
          body: "Useful articles, written for readers and structured so search engines understand them.",
          items: ["Blog posts and articles", "Search-focused content structure", "Thought-leadership pieces"],
        },
        {
          title: "Email & Newsletters",
          body: "Messages that keep your audience informed and give them a reason to open the next one.",
          items: ["Email marketing copy", "Newsletter writing", "Announcement and campaign emails"],
        },
        {
          title: "Long-Form & Business Content",
          body: "Considered documents that demonstrate expertise and support decisions.",
          items: ["Whitepapers", "Business and corporate content", "Reports and guides"],
        },
        {
          title: "Editorial Strategy",
          body: "A plan for what to publish, for whom and why, so content works as a system.",
          items: ["Editorial strategy", "Content planning and calendars", "Tone of voice guidance"],
        },
        {
          title: "Books & Publishing",
          body: "Support for authors and organisations taking a manuscript from idea to print.",
          items: ["Book writing", "Editing", "Publishing support"],
        },
      ],
    },
    approach: [
      { title: "Discover", body: "We learn about your business, audience, goals and the voice you want to be known for." },
      { title: "Plan", body: "We agree the message, structure, keywords where relevant and the outline before writing begins." },
      { title: "Write", body: "We research and draft, keeping every section tied to what the reader needs to know." },
      { title: "Refine & deliver", body: "We revise with your feedback, proofread carefully and deliver ready-to-publish copy." },
    ],
    why: {
      intro: "Writing is where strategy becomes something your audience can actually read.",
      pillars: [
        { title: "Creative thinking", body: "Fresh angles and memorable phrasing, not filler." },
        { title: "Strategic communication", body: "Every piece starts with who it is for and what it should achieve." },
        { title: "Intelligent technology", body: "Research and SEO tools inform the work; human judgement writes it." },
        { title: "Audience awareness", body: "We write in the language your customers use." },
        { title: "Quality-focused execution", body: "Careful editing, accuracy and consistency across every page." },
      ],
    },
    work: ["hurcann-seo-blog-content", "willwork-jewelry-product-storytelling", "christmas-everyday-club-publishing"],
    faqs: [
      { q: "Can you write in our brand’s voice?", a: "Yes. We start by understanding how you want to sound, review existing material and, where helpful, agree simple tone-of-voice guidance before writing." },
      { q: "Do you write SEO content?", a: "We write articles and web pages with search in mind: clear structure, relevant topics and well-written titles and descriptions. We do not promise specific rankings." },
      { q: "Can you work from our notes or a recorded conversation?", a: "Yes. Many projects begin with a brief call, existing documents or rough notes, which we turn into structured, polished copy." },
      { q: "How do revisions work?", a: "Revision rounds are agreed at the start of each project, so you know how feedback will be handled before any writing begins." },
      { q: "Do you help with books?", a: "We offer book writing, editing and publishing support. The scope depends on where your manuscript is today, so we discuss it with you first." },
    ],
    related: ["social-media", "digital-marketing"],
    cta: { heading: "Have a Message Worth Sharing?", body: "Tell us what you need to say and who you need to reach. We’ll help you put it into words." },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "audio-production",
    meta: {
      title: "Audio Production & Sound Engineering",
      description:
        "Podcast production, voiceovers, audio editing and mixing, sound design, music production and audio branding from Mota Content Media.",
    },
    hero: {
      eyebrow: "Audio Production & Sound Engineering",
      lead: "Sound That Carries",
      accent: "Your Message Clearly.",
      intro:
        "From podcasts and voiceovers to sound design and audio branding, we shape recordings into clear, balanced, engaging audio that sounds as professional as the business behind it.",
      photo: photos.serviceAudioProduction,
    },
    motif: "waveform",
    challenge: {
      heading: "Listeners forgive a lot, but not poor sound.",
      intro:
        "Audio is an intimate medium. People listen in their cars, at work and through headphones, and they leave quickly when sound is muddy, uneven or distracting.",
      points: [
        { title: "Uneven levels", body: "Voices that are too quiet, too loud or inconsistent from one segment to the next." },
        { title: "Background noise", body: "Room echo, hum and interruptions that pull attention away from the message." },
        { title: "No sonic identity", body: "Audio that could belong to anyone, with nothing that signals your brand." },
        { title: "Time-consuming editing", body: "Hours of raw recording that need structure before they can be published." },
      ],
    },
    offer: {
      intro: "Audio services for brands, organisations, creators and productions.",
      groups: [
        { title: "Podcast Production", body: "Shaping episodes from raw recordings into polished, consistent shows.", items: ["Podcast production", "Episode editing", "Intros and outros"] },
        { title: "Voice & Narration", body: "Clear spoken audio for marketing, training and storytelling.", items: ["Voiceovers", "Narration", "Voice editing"] },
        { title: "Editing & Mixing", body: "Balanced, clean audio, ready for the platform it is going to.", items: ["Audio editing", "Mixing", "Audio post-production"] },
        { title: "Sound Design", body: "Sound that creates atmosphere and supports the story.", items: ["Sound design", "Sound effects for video", "Ambience"] },
        { title: "Music & Audio Branding", body: "Musical and sonic elements that make your brand recognisable by ear.", items: ["Music production", "Audio branding", "Jingles and stings"] },
      ],
    },
    approach: [
      { title: "Listen to the brief", body: "We learn where the audio will be heard, who it is for and the feeling it should create." },
      { title: "Set the direction", body: "We agree the style, structure, voice and sound references before production starts." },
      { title: "Produce & edit", body: "We record, edit, design and mix, depending on the project, keeping clarity first." },
      { title: "Review & master", body: "We refine with your feedback and deliver finished files in the formats you need." },
    ],
    why: {
      intro: "Good audio is invisible: people only notice the message.",
      pillars: [
        { title: "Creative thinking", body: "Sound that adds mood and personality, not just volume." },
        { title: "Strategic communication", body: "Audio planned around where and how people will listen." },
        { title: "Intelligent technology", body: "Modern editing and restoration tools used with a trained ear." },
        { title: "Audience awareness", body: "Pacing and tone matched to the listener." },
        { title: "Quality-focused execution", body: "Attention to levels, clarity and consistency in every file." },
      ],
    },
    work: [],
    workPlaceholder: "Audio project presentations are being prepared. Ask us about relevant examples when you get in touch.",
    faqs: [
      { q: "Can you edit a podcast we have already recorded?", a: "Yes. We can work with your existing recordings, editing and mixing them into finished episodes. The results depend partly on the quality of the original recording, which we review first." },
      { q: "Do you provide voiceover artists?", a: "Voiceover and narration are part of our audio services. We discuss the voice, style and language you need for each project." },
      { q: "What file formats do you deliver?", a: "We deliver in the formats your platforms need, agreed at the start of the project." },
      { q: "Can you create sound for our videos?", a: "Yes. Sound design, music and audio post-production can be combined with our video production services." },
      { q: "What is audio branding?", a: "Distinctive sonic elements, such as a short musical signature, that help people recognise your brand by sound across videos, podcasts and adverts." },
    ],
    related: ["video-production", "content-writing"],
    cta: { heading: "Ready to Be Heard?", body: "Tell us about your podcast, voiceover or audio project, and we’ll discuss how to bring it to life." },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "video-production",
    meta: {
      title: "Video Production & Animation",
      description:
        "Promotional videos, short-form and social video, AI-assisted video, motion graphics, 2D animation and video editing from Mota Content Media.",
    },
    hero: {
      eyebrow: "Video Production & Animation",
      lead: "Stories That Move,",
      accent: "Frame by Frame.",
      intro:
        "Promotional films, social video, animation and AI-assisted production that show what your brand does and why it matters, in the seconds you have to hold attention.",
      photo: photos.serviceVideoProduction,
      photoPosition: "50% 35%",
    },
    motif: "cinema",
    challenge: {
      heading: "Your audience is watching. Is your brand worth stopping for?",
      intro:
        "Video is now where many people first meet a brand, but feeds move quickly. Without a clear idea and confident execution, a video becomes one more thing to scroll past.",
      points: [
        { title: "Seconds to make an impression", body: "Short attention spans demand a strong opening and a clear message." },
        { title: "Complex products", body: "Some ideas are much easier to show than to describe in text." },
        { title: "Many formats", body: "Each platform needs different lengths, ratios and styles." },
        { title: "Production feels out of reach", body: "Not every message needs a film crew, but many businesses assume it does." },
      ],
    },
    offer: {
      intro: "Video and animation, produced in the way that suits the message: filmed, animated, AI-assisted or edited from existing footage.",
      groups: [
        { title: "Promotional & Marketing Videos", body: "Brand stories and promotional films that introduce and sell.", items: ["Promotional videos", "Brand storytelling", "Video advertising creatives"] },
        { title: "Short-Form & Social Video", body: "Content made for feeds, stories and reels.", items: ["Short-form video", "Social media video", "Vertical and square formats"] },
        { title: "Explainers & Animation", body: "Clear visual explanations of products, services and ideas.", items: ["Explainer videos", "Motion graphics", "2D animation"] },
        { title: "AI-Assisted Production", body: "Video created with AI tools under creative direction, where it suits the brief and budget.", items: ["AI-assisted video production", "AI-generated visuals", "Concept and storyboard videos"] },
        { title: "Editing & Post-Production", body: "Turning raw footage into finished, polished video.", items: ["Video editing", "Post-production", "Captions and graphics"] },
      ],
    },
    approach: [
      { title: "Understand the story", body: "We clarify the message, audience, platform and what viewers should do next." },
      { title: "Concept & script", body: "We develop the idea, script and visual direction, and choose the right production method." },
      { title: "Produce", body: "We film, animate, generate with AI tools or edit, depending on the agreed approach." },
      { title: "Refine & deliver", body: "We review with you, refine, and export each version for its destination." },
    ],
    why: {
      intro: "We choose the production method that serves the story, and we are open about which one we are using.",
      pillars: [
        { title: "Creative thinking", body: "Ideas built to stop the scroll and stay memorable." },
        { title: "Strategic communication", body: "Every video has one clear job and one clear message." },
        { title: "Intelligent technology", body: "AI-assisted tools where they help, conventional production where it matters." },
        { title: "Audience awareness", body: "Length, pace and format matched to how people watch." },
        { title: "Quality-focused execution", body: "Care in editing, sound, captions and finishing." },
      ],
    },
    work: ["christmas-everyday-club-publishing"],
    faqs: [
      { q: "Does every video need filming?", a: "No. Depending on the message, we may use animation, motion graphics, AI-assisted production or your existing footage. Filming is one option among several, and we recommend the approach that fits the brief." },
      { q: "What does AI-assisted video production mean?", a: "Using AI tools to generate or enhance visuals, voices or edits under human creative direction. We always tell you when AI tools are part of a production." },
      { q: "Can you make versions for different platforms?", a: "Yes. We can deliver the same video in different lengths and aspect ratios for websites, social feeds and stories." },
      { q: "Can you edit footage we already have?", a: "Yes. Editing and post-production of existing footage is part of our video services." },
      { q: "Do you add music and sound?", a: "Video can be combined with our audio services, including sound design, music and voiceover." },
    ],
    related: ["audio-production", "social-media"],
    cta: { heading: "Have a Story to Tell?", body: "Share your idea with us, and we’ll suggest the best way to bring it to the screen." },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "graphic-design",
    meta: {
      title: "Graphic Design & Visual Strategy",
      description:
        "Brand identity, logo design, social media graphics, marketing and advertising creatives, digital and print design and presentations from Mota Content Media.",
    },
    hero: {
      eyebrow: "Graphic Design & Visual Strategy",
      lead: "Design That Makes",
      accent: "Your Brand Unmistakable.",
      intro:
        "Visual communication that is consistent, clear and built to support your marketing: from your identity to every post, advert and presentation that carries it.",
      photo: photos.serviceGraphicDesign,
      photoPosition: "50% 55%",
    },
    motif: "composition",
    challenge: {
      heading: "People judge a brand before they read a word.",
      intro:
        "When visuals are inconsistent or unclear, even a strong offer looks less credible. Many businesses produce design piece by piece, and the brand slowly loses its shape.",
      points: [
        { title: "Inconsistent visuals", body: "Different colours, fonts and styles across channels make a brand hard to recognise." },
        { title: "Busy, unclear layouts", body: "Designs that try to say everything end up communicating nothing." },
        { title: "Design without a goal", body: "Attractive visuals that do not support the campaign or the next step." },
        { title: "Constant demand for assets", body: "Marketing needs a steady supply of on-brand graphics in many sizes." },
      ],
    },
    offer: {
      intro: "Design services that give your brand a clear, consistent and recognisable presence.",
      groups: [
        { title: "Brand Identity", body: "The visual foundation the rest of your communication builds on.", items: ["Brand identity design", "Logo and visual identity", "Brand communication assets"] },
        { title: "Social Media Graphics", body: "Consistent, platform-ready visuals for posts, stories and covers.", items: ["Social media design", "Post and story templates", "Visual content development"] },
        { title: "Marketing & Advertising Creatives", body: "Visuals designed to support a campaign objective.", items: ["Promotional designs", "Marketing campaign visuals", "Advertising creatives"] },
        { title: "Digital & Print Design", body: "Materials for screens and paper that carry the same identity.", items: ["Digital design", "Print design", "Flyers and brochures"] },
        { title: "Presentations & Direction", body: "Clear visual storytelling and consistent creative direction.", items: ["Presentation design", "Creative direction", "Visual guidelines"] },
      ],
    },
    approach: [
      { title: "Discover", body: "We understand your brand, audience, competitors and what the design needs to achieve." },
      { title: "Direction", body: "We set the visual direction: style, colour, typography and composition." },
      { title: "Design", body: "We create the assets, keeping every piece consistent with the brand." },
      { title: "Refine & deliver", body: "We refine with your feedback and deliver files ready for each use." },
    ],
    why: {
      intro: "Design is not decoration. It is how your brand communicates at a glance.",
      pillars: [
        { title: "Creative thinking", body: "Distinctive ideas rather than templates." },
        { title: "Strategic communication", body: "Visual hierarchy that leads the eye to the message." },
        { title: "Intelligent technology", body: "Modern design tools and AI assistance for speed and exploration." },
        { title: "Audience awareness", body: "Design that suits the people and platforms it is for." },
        { title: "Quality-focused execution", body: "Precise, consistent finishing in every format." },
      ],
    },
    work: ["globe-exchange-brand-refresh", "christmas-everyday-club-publishing"],
    faqs: [
      { q: "Can you work with our existing brand guidelines?", a: "Yes. If you already have an identity, we design within it. If you don’t, we can help define one." },
      { q: "Do you design logos?", a: "Logo and visual identity design are part of our graphic design services, usually developed together so the logo works within a wider system." },
      { q: "Can you supply graphics on an ongoing basis?", a: "Yes. Many clients need a regular flow of social and marketing graphics; we can agree an ongoing arrangement around your schedule." },
      { q: "What files will we receive?", a: "We agree deliverables at the start, typically ready-to-use files for each platform or printer, plus editable files where included in the scope." },
      { q: "Do you design for print?", a: "Yes. Digital and print design are both part of our offering." },
    ],
    related: ["social-media", "video-production"],
    cta: { heading: "Ready to Look the Part?", body: "Tell us what you need designed, and we’ll help your brand show up with clarity and consistency." },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "social-media",
    meta: {
      title: "Social Media Management & Advertising",
      description:
        "Social media strategy, content planning, creation, scheduling, community management and social advertising campaigns from Mota Content Media.",
    },
    hero: {
      eyebrow: "Social Media Management & Advertising",
      lead: "A Social Presence",
      accent: "With Purpose.",
      intro:
        "Planning, content, publishing, conversation and advertising, managed together so your channels stay active, consistent and connected to what your business is trying to achieve.",
      photo: photos.serviceSocialMedia,
      photoPosition: "45% 30%",
    },
    motif: "feed",
    challenge: {
      heading: "Posting is easy. Managing a presence is not.",
      intro:
        "Many businesses post when they remember to, reply when they have time and boost posts without a plan. The result is a feed that exists but does not do much.",
      points: [
        { title: "Irregular posting", body: "Long silences followed by bursts of activity make a brand feel inactive." },
        { title: "One-way communication", body: "Comments and messages go unanswered, and followers stop engaging." },
        { title: "No content plan", body: "Posts are created at the last minute, without themes or goals." },
        { title: "Advertising without direction", body: "Budget is spent on promotions with no clear audience or objective." },
      ],
    },
    offer: {
      intro: "Social media management, content and advertising for brands that want a consistent, purposeful presence.",
      groups: [
        { title: "Strategy & Planning", body: "A clear plan for what to say, where and when.", items: ["Social media strategy", "Content planning", "Content calendars"] },
        { title: "Content Creation", body: "Posts, graphics, captions and short videos made for each platform.", items: ["Content creation", "Captions and copy", "Graphics and short video"] },
        { title: "Publishing & Management", body: "Reliable, scheduled publishing that keeps your channels active.", items: ["Social media management", "Publishing and scheduling", "Channel upkeep"] },
        { title: "Community Management", body: "Two-way conversation that builds relationships with your audience.", items: ["Community engagement", "Audience interaction", "Responding to comments and messages"] },
        { title: "Campaigns & Advertising", body: "Promotions and paid campaigns aimed at a defined audience and goal.", items: ["Promotional campaigns", "Paid social advertising", "Campaign development"] },
        { title: "Reporting", body: "Regular review of what is working, to guide the next steps.", items: ["Performance reporting", "Content review", "Recommendations"] },
      ],
    },
    approach: [
      { title: "Audit & listen", body: "We review your channels, audience and competitors, and agree what success means for you." },
      { title: "Plan the presence", body: "We set themes, a publishing rhythm, tone of voice and campaign priorities." },
      { title: "Create, publish, engage", body: "We produce and schedule content and manage conversations with your audience." },
      { title: "Review & refine", body: "We review performance regularly and adjust the plan." },
    ],
    why: {
      intro: "We treat social media as an ongoing relationship with your audience, not a posting schedule.",
      pillars: [
        { title: "Creative thinking", body: "Content with personality that fits each platform." },
        { title: "Strategic communication", body: "Every post connected to a theme and a goal." },
        { title: "Intelligent technology", body: "Scheduling, listening and AI-assisted tools that keep things consistent." },
        { title: "Audience awareness", body: "We pay attention to what your community responds to." },
        { title: "Quality-focused execution", body: "Consistent visuals, careful copy and timely replies." },
      ],
    },
    work: ["paint2home-social-media"],
    faqs: [
      { q: "Which platforms do you manage?", a: "We work across the major social platforms. We recommend focusing on the ones where your audience is most active rather than being everywhere at once." },
      { q: "Can you guarantee follower growth or viral posts?", a: "No one can honestly guarantee that. We focus on consistent, relevant content and genuine engagement, and we review performance with you regularly." },
      { q: "Do you reply to comments and messages?", a: "Community management is part of our service. We agree with you how enquiries, complaints and sensitive questions should be handled." },
      { q: "Do we approve content before it goes live?", a: "Yes. We agree an approval process that suits you, such as reviewing a monthly content calendar before publishing." },
      { q: "Do you manage paid advertising?", a: "Yes. We plan and manage paid social campaigns. Advertising budgets are separate from our fees and are agreed with you." },
    ],
    related: ["graphic-design", "digital-marketing"],
    cta: { heading: "Ready for a More Active Presence?", body: "Tell us about your channels and goals, and we’ll discuss how we can help manage them." },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "digital-marketing",
    meta: {
      title: "Digital Marketing & Growth",
      description:
        "Digital marketing strategy, SEO, AI search optimisation, paid search, email marketing, conversion optimisation and marketing automation from Mota Content Media.",
    },
    hero: {
      eyebrow: "Digital Marketing & Growth",
      lead: "Marketing That Works",
      accent: "as One System.",
      intro:
        "Strategy, visibility, campaigns and communication, connected so that each activity supports the others and all of them support your business objectives.",
      photo: photos.serviceDigitalMarketing,
    },
    motif: "network",
    challenge: {
      heading: "Lots of activity. Not enough direction.",
      intro:
        "Businesses often run search, social, email and advertising separately, each with its own agency or tool. Effort is spread thin, and it is hard to see what is actually helping.",
      points: [
        { title: "Disconnected channels", body: "Search, social, email and adverts that do not share a message or a goal." },
        { title: "Low visibility", body: "Potential customers search for what you offer and find someone else." },
        { title: "Visitors who don’t act", body: "Traffic arrives, but pages do not guide people towards the next step." },
        { title: "Manual, repetitive work", body: "Time lost on tasks that could be planned or automated." },
      ],
    },
    offer: {
      intro: "Digital marketing services that help businesses communicate their value and develop their presence online.",
      groups: [
        { title: "Strategy & Planning", body: "A connected plan that links channels to business objectives.", items: ["Digital marketing strategy", "Campaign planning", "Marketing communications"] },
        { title: "Search & AI Visibility", body: "Helping people, and AI-powered search tools, find and understand you.", items: ["Search engine optimisation (SEO)", "Generative engine optimisation (GEO)", "Answer engine optimisation (AEO)"] },
        { title: "Paid & Earned Reach", body: "Extending your reach through advertising and other people’s audiences.", items: ["Google and PPC advertising", "Digital PR", "Influencer marketing"] },
        { title: "Email & Lifecycle", body: "Staying in touch with people at each stage of their relationship with you.", items: ["Email marketing", "Lifecycle communication", "Content-led marketing"] },
        { title: "Conversion & Automation", body: "Making it easier to act, and making routine work run smoothly.", items: ["Conversion rate optimisation", "Marketing automation", "Analytics and AI-assisted workflows"] },
      ],
    },
    approach: [
      { title: "Understand the business", body: "We start with your objectives, audience, offer and current marketing activity." },
      { title: "Build the strategy", body: "We choose the channels and campaigns that fit, and define how they connect." },
      { title: "Implement", body: "We set up and run the agreed activity, from content to campaigns and automation." },
      { title: "Measure & refine", body: "Where measurement applies, we review results against agreed goals and recommend next steps." },
    ],
    why: {
      intro: "We combine creative and technical marketing, so the message and the mechanics are planned together.",
      pillars: [
        { title: "Creative thinking", body: "Campaign ideas people notice and remember." },
        { title: "Strategic communication", body: "One clear message carried consistently across channels." },
        { title: "Intelligent technology", body: "AI-assisted tools, automation and analytics used with judgement." },
        { title: "Audience awareness", body: "Marketing shaped around how your customers search and decide." },
        { title: "Quality-focused execution", body: "Careful setup, testing and attention to detail." },
      ],
    },
    work: ["hurcann-seo-blog-content", "paint2home-social-media"],
    faqs: [
      { q: "Can you guarantee more sales or leads?", a: "No. Results depend on many factors, including your market, offer and budget. We plan carefully, measure where possible and adjust based on what we learn." },
      { q: "What are GEO and AEO?", a: "Generative and answer engine optimisation help your content be understood and referenced by AI-powered search tools and answer engines, alongside traditional search." },
      { q: "Do we need every channel?", a: "No. We recommend the channels that suit your audience and objectives, and we would rather do fewer things well." },
      { q: "Is advertising spend included in your fees?", a: "Advertising budgets are separate from our fees and are agreed with you before any campaign begins." },
      { q: "Can you work alongside our in-house team?", a: "Yes. We can lead the strategy, support specific channels or fill gaps, depending on what your team needs." },
    ],
    related: ["social-media", "content-writing"],
    cta: { heading: "Ready to Connect the Dots?", body: "Tell us about your goals and current marketing, and we’ll discuss where to focus first." },
  },
];

export const getServicePage = (slug: string) => servicePages.find((page) => page.slug === slug);
