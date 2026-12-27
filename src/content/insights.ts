import type { Photo } from "./media";
import { photos } from "./media";
import { portfolioPhotos } from "./portfolio";

/**
 * Insights: articles on content, creativity and digital marketing.
 *
 * Editorial rules: practical, original advice written by Mota Content Media.
 * No invented statistics, studies, quotes, client stories or results. Each
 * article is a list of blocks so it can be edited without touching layout.
 */

export type InsightCategory = "content" | "creativity" | "marketing";

export const insightCategories: readonly { id: InsightCategory; label: string }[] = [
  { id: "content", label: "Content" },
  { id: "creativity", label: "Creativity" },
  { id: "marketing", label: "Digital Marketing" },
];

export const insightCategoryLabel = (id: InsightCategory) => insightCategories.find((c) => c.id === id)?.label ?? id;

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: readonly string[]; ordered?: boolean }
  | { type: "quote"; text: string }
  | { type: "tip"; title: string; text: string };

export type Insight = {
  slug: string;
  title: string;
  excerpt: string;
  category: InsightCategory;
  /** ISO date */
  date: string;
  cover: Photo;
  /** Related service slug (content/services.ts) */
  service: string;
  body: readonly Block[];
  featured?: boolean;
};

export const insights: readonly Insight[] = [
  {
    slug: "how-to-write-website-copy-that-explains-what-you-do",
    title: "How to Write Website Copy That Explains What You Do in Seconds",
    excerpt:
      "Visitors decide quickly whether a website is for them. Here is a practical way to make your homepage say what you do, who it is for and why it matters.",
    category: "content",
    date: "2026-12-18",
    cover: portfolioPhotos.hurcannTypewriter,
    service: "content-writing",
    featured: true,
    body: [
      { type: "p", text: "Most visitors arrive at a website with one question: is this for me? If the first screen does not answer it, they rarely scroll to find out. Yet many business websites open with a slogan, a stock photograph and a paragraph about passion and excellence, leaving the visitor to work out what is actually on offer." },
      { type: "p", text: "Clear website copy is not about clever words. It is about answering the right questions in the right order." },
      { type: "h2", text: "Start with three questions" },
      { type: "p", text: "Before writing a single headline, answer these in plain language, as if you were explaining your business to a friend:" },
      { type: "list", ordered: true, items: ["What do you do?", "Who do you do it for?", "Why should they choose you rather than someone else?"] },
      { type: "p", text: "Your homepage headline and the sentence beneath it should carry the answers to the first two questions. The rest of the page exists to answer the third." },
      { type: "h2", text: "Write the headline for the customer, not the company" },
      { type: "p", text: "A headline such as “Innovative Solutions for Tomorrow” could belong to almost any business. A headline that names the outcome your customer wants, and the kind of customer you serve, does far more work. If a visitor can read your headline and repeat back what you do, it is doing its job." },
      { type: "tip", title: "A simple test", text: "Cover your logo and read your homepage headline aloud. If it could appear unchanged on a competitor’s website, rewrite it." },
      { type: "h2", text: "Replace adjectives with specifics" },
      { type: "p", text: "Words like “quality”, “trusted” and “professional” are claims every business makes, so readers skim past them. Show instead: describe what you deliver, how the process works and what the customer receives. Specifics build credibility because they can be checked." },
      { type: "h2", text: "Give every page one job" },
      { type: "p", text: "Each page should have a single purpose and a single next step: book a call, request a quote, view the portfolio. When a page tries to do everything, visitors do nothing. Decide what you want the reader to do, then make that action obvious and repeat it at natural decision points." },
      { type: "h2", text: "Write the way your customers speak" },
      { type: "p", text: "Listen to how customers describe their problem in enquiries, reviews and conversations, and use their words. Industry jargon may feel precise to you, but it can make visitors feel they are in the wrong place." },
      { type: "h2", text: "Edit ruthlessly" },
      { type: "list", items: ["Cut any sentence that does not help the reader decide.", "Break long paragraphs into short ones.", "Use subheadings that make sense when scanned on their own.", "Read the page on a phone, where most people will see it first."] },
      { type: "quote", text: "If a visitor can repeat back what you do after a few seconds, your copy is working." },
      { type: "p", text: "Good website copy rarely appears in a first draft. It comes from understanding your audience, choosing a clear message and editing until nothing is in the way." },
    ],
  },
  {
    slug: "building-a-content-calendar-you-can-keep",
    title: "Building a Content Calendar You Can Actually Keep",
    excerpt:
      "Consistency matters more than volume. A realistic content calendar starts with themes and capacity, not with a promise to post every day.",
    category: "content",
    date: "2026-12-04",
    cover: portfolioPhotos.hurcannDesk,
    service: "content-writing",
    body: [
      { type: "p", text: "Most content plans fail for the same reason: they are built around ambition rather than capacity. A calendar that promises daily posts and weekly articles looks impressive in January and is abandoned by March. A calendar you can keep is worth far more than one you admire." },
      { type: "h2", text: "Begin with your capacity" },
      { type: "p", text: "Be honest about how much time, budget and expertise you have each month. Two well-made pieces a month, published reliably, will usually do more for your brand than ten rushed ones followed by silence." },
      { type: "h2", text: "Choose a few content themes" },
      { type: "p", text: "Themes keep content focused and make planning faster. Three to five themes are usually enough, for example:" },
      { type: "list", items: ["Helping customers understand a problem", "Explaining how your product or service works", "Showing your work and the people behind it", "Answering frequently asked questions", "Timely or seasonal topics relevant to your audience"] },
      { type: "h2", text: "Plan in batches, not day by day" },
      { type: "p", text: "Plan a month or a quarter at a time. Batch similar tasks together: research several topics in one session, write several drafts in another, design visuals together. Batching reduces the effort of switching between tasks and makes deadlines easier to hold." },
      { type: "tip", title: "Leave space", text: "Keep part of the calendar open for news, questions from customers and opportunities you cannot predict." },
      { type: "h2", text: "Turn one idea into several pieces" },
      { type: "p", text: "A single well-researched article can become a newsletter section, a short video script, a set of social posts and an infographic. Planning these versions together means every idea works harder." },
      { type: "h2", text: "Assign owners and dates" },
      { type: "p", text: "Every item on the calendar needs a person responsible and a realistic deadline, including time for review and approval. Content often stalls not in writing but in waiting for feedback." },
      { type: "h2", text: "Review and adjust" },
      { type: "p", text: "At the end of each month, look at what was published, what was skipped and how your audience responded. Keep what works, drop what does not and adjust the plan for the next period. A calendar is a tool, not a contract." },
      { type: "quote", text: "Consistency beats intensity. Publish what you can sustain." },
    ],
  },
  {
    slug: "what-makes-a-creative-brief-useful",
    title: "What Makes a Creative Brief Useful (and What Makes It Fail)",
    excerpt:
      "A good brief saves time, money and frustration. These are the questions every creative brief should answer before any design, video or campaign begins.",
    category: "creativity",
    date: "2026-11-27",
    cover: photos.aboutCollaboration,
    service: "graphic-design",
    body: [
      { type: "p", text: "Creative work rarely goes wrong at the end. It goes wrong at the beginning, when the people commissioning the work and the people creating it have different pictures in their heads. A clear creative brief is the simplest way to close that gap." },
      { type: "h2", text: "A brief is a decision, not a wish list" },
      { type: "p", text: "Many briefs try to include everything: every audience, every message, every channel. A useful brief makes choices. It says what matters most, so the creative team knows what to prioritise when there is not room for everything." },
      { type: "h2", text: "The questions every brief should answer" },
      { type: "list", ordered: true, items: ["What is the objective? What should change as a result of this work?", "Who is the audience, and what do they currently think or feel?", "What is the single most important message?", "What should the audience do next?", "Where will the work appear, and in what formats?", "What must be included, and what must be avoided?", "What is the timeline, the budget and the approval process?"] },
      { type: "tip", title: "The one-sentence test", text: "If you cannot state the main message in one sentence, the brief is not ready." },
      { type: "h2", text: "Share examples, but explain them" },
      { type: "p", text: "Reference images and videos are helpful, but only when you explain what you like about them. Is it the colour, the tone, the pace, the layout? Without context, examples can point the work in the wrong direction." },
      { type: "h2", text: "Agree who approves" },
      { type: "p", text: "Late feedback from someone who was not involved at the start is one of the most common causes of rework. Name the decision-makers in the brief and involve them early." },
      { type: "h2", text: "Why briefs fail" },
      { type: "list", items: ["The objective is vague, such as “raise awareness” with no audience or context.", "Too many messages compete for attention.", "Mandatory elements are revealed only after the first draft.", "The brief changes during production without a new agreement."] },
      { type: "quote", text: "Clarity at the start is the cheapest creative investment you will make." },
      { type: "p", text: "A good brief does not limit creativity. It gives creative people a clear problem to solve, which is where their best ideas come from." },
    ],
  },
  {
    slug: "consistency-is-a-brand-strategy",
    title: "Consistency Is a Brand Strategy: Keeping Your Visuals Recognisable",
    excerpt:
      "People recognise brands they see repeatedly in the same way. Simple design rules help every post, advert and document look like it comes from you.",
    category: "creativity",
    date: "2026-11-13",
    cover: photos.serviceGraphicDesign,
    service: "graphic-design",
    body: [
      { type: "p", text: "Recognition is built through repetition. When your colours, typography and tone stay the same across your website, social posts, adverts and documents, people start to recognise you before they read your name. When every piece looks different, each one has to introduce you from scratch." },
      { type: "h2", text: "Define the essentials" },
      { type: "p", text: "You do not need a hundred-page brand manual to be consistent. Start with a short set of decisions everyone can follow:" },
      { type: "list", items: ["Your logo and how it may be used", "A small primary colour palette, with one or two accent colours", "One or two typefaces and where each is used", "A photography or illustration style", "A few words that describe your tone of voice"] },
      { type: "h2", text: "Create templates for repeated work" },
      { type: "p", text: "Social posts, presentations, proposals and email headers are produced again and again. Templates make them faster to create and keep them on brand, even when different people are producing them." },
      { type: "tip", title: "Fewer choices, stronger brand", text: "Limiting your palette and fonts does not make design boring. It makes your brand easier to recognise." },
      { type: "h2", text: "Consistent does not mean identical" },
      { type: "p", text: "A consistent brand can still be varied and surprising. Campaigns can introduce new imagery or ideas, as long as the underlying system stays recognisable. Think of it as the same voice telling different stories." },
      { type: "h2", text: "Check the whole picture" },
      { type: "p", text: "Every few months, put your recent materials side by side: website screens, posts, adverts, documents. Inconsistencies that are invisible one at a time become obvious together, and they are usually quick to fix." },
      { type: "quote", text: "A brand is recognised in the details it repeats." },
    ],
  },
  {
    slug: "social-media-presence-is-a-conversation",
    title: "Your Social Media Presence Is a Conversation, Not a Noticeboard",
    excerpt:
      "Publishing posts is only half of social media. The other half is listening, responding and giving your audience a reason to come back.",
    category: "marketing",
    date: "2026-12-11",
    cover: photos.serviceSocialMedia,
    service: "social-media",
    body: [
      { type: "p", text: "Many businesses treat social media like a noticeboard: pin up an announcement, walk away, repeat. The channels look active, but little happens. Social platforms reward something different. They are built for conversation, and the brands people remember are the ones that take part." },
      { type: "h2", text: "Post with a purpose" },
      { type: "p", text: "Before publishing, ask what the post is for. Is it meant to inform, inspire, entertain, answer a question or invite a response? Posts with a clear purpose are easier to write and more useful to the people who see them." },
      { type: "h2", text: "Mix your content" },
      { type: "list", items: ["Helpful content that solves a small problem", "Product or service content that shows what you offer", "Behind-the-scenes content that shows the people and process", "Questions and polls that invite your audience to respond", "Occasional promotions, clearly presented"] },
      { type: "p", text: "A feed made only of promotions gives people little reason to follow. A feed that is useful, human and occasionally promotional earns attention for the moments that matter." },
      { type: "h2", text: "Respond like a person" },
      { type: "p", text: "Comments and messages are opportunities. A thoughtful reply shows existing followers that you are listening and shows new visitors what it is like to deal with you. Agree in advance how quickly you aim to respond and how sensitive issues should be handled." },
      { type: "tip", title: "Make engagement part of the plan", text: "Schedule time for replying and joining conversations, not only for publishing." },
      { type: "h2", text: "Be consistent" },
      { type: "p", text: "A steady, realistic rhythm builds familiarity. Long silences followed by bursts of activity make a brand look inactive, even if it is busy behind the scenes." },
      { type: "h2", text: "Review what resonates" },
      { type: "p", text: "Look regularly at which posts start conversations, which are saved or shared and which are ignored. Use what you learn to shape the next month’s plan rather than chasing every trend." },
      { type: "quote", text: "Publishing gets you seen. Conversation gets you remembered." },
    ],
  },
  {
    slug: "connecting-your-digital-marketing-channels",
    title: "Connecting Your Digital Marketing Channels Into One Clear System",
    excerpt:
      "Search, social, email and advertising work better together. Here is how to connect them around one message and one customer journey.",
    category: "marketing",
    date: "2026-11-20",
    cover: photos.serviceDigitalMarketing,
    service: "digital-marketing",
    body: [
      { type: "p", text: "It is common for businesses to run each marketing channel in isolation: someone handles social media, an agency runs adverts, a colleague sends the occasional newsletter and the website is updated when someone has time. Each activity may be reasonable on its own, but together they send mixed messages and make it hard to see what is working." },
      { type: "h2", text: "Start with the customer journey" },
      { type: "p", text: "Map the steps a typical customer takes, from first hearing about you to becoming a customer and returning. For each step, ask which channel helps most:" },
      { type: "list", items: ["Discovery: search, social media, advertising, partnerships", "Consideration: your website, articles, videos, reviews", "Decision: clear offers, landing pages, easy contact options", "Loyalty: email, helpful content, customer care"] },
      { type: "h2", text: "Agree one core message" },
      { type: "p", text: "Every channel should reinforce the same central idea about what you offer and why it matters. The format changes from a search result to a social post to an email, but the message stays recognisable." },
      { type: "tip", title: "Write it down", text: "Put your core message, audience and offer on a single page and share it with everyone who creates marketing for you." },
      { type: "h2", text: "Let channels hand over to each other" },
      { type: "p", text: "An advert can lead to a focused landing page. An article can invite readers to join your newsletter. A newsletter can point to a new product or a case study. When channels pass people from one step to the next, each activity supports the others." },
      { type: "h2", text: "Make your website the hub" },
      { type: "p", text: "Most channels eventually send people to your website, so it needs to continue the conversation they started elsewhere. Make sure the page a visitor lands on matches the promise that brought them there, and that the next step is obvious." },
      { type: "h2", text: "Measure against goals, not activity" },
      { type: "p", text: "Decide in advance what success looks like for each stage, whether that is enquiries, sign-ups or returning visitors, and review the whole system together. The aim is not more activity, but activity that adds up." },
      { type: "quote", text: "Marketing works best when every channel is telling the same story." },
    ],
  },
];

const WORDS_PER_MINUTE = 220;

export function readingTime(insight: Insight) {
  const text = insight.body
    .map((b) => ("text" in b ? b.text : "") + ("items" in b ? b.items.join(" ") : "") + ("title" in b ? b.title : ""))
    .join(" ");
  const minutes = Math.max(1, Math.round(text.split(/\s+/).length / WORDS_PER_MINUTE));
  return `${minutes} min read`;
}

export const insightHref = (slug: string) => `/insights/${slug}/`;
export const getInsight = (slug: string) => insights.find((i) => i.slug === slug);
/** Newest first. */
export const sortedInsights = [...insights].sort((a, b) => b.date.localeCompare(a.date));
