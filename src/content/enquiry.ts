/**
 * Project enquiry form: copy, options and delivery settings.
 *
 * Delivery: Web3Forms (https://web3forms.com/), submitted from the visitor's
 * browser to https://api.web3forms.com/submit. Notifications go to the email
 * address the access key was created with, which must be
 * info@motacontentmedia.com.
 *
 * Access key: Web3Forms access keys are PUBLIC by design ("This is a public
 * key. You can safely use it in client side code."), so the site's key is
 * kept here, with the owner's approval. Cloudflare Pages does not apply
 * dashboard environment variables to this wrangler.toml-configured project.
 * NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY, if set (e.g. in .env.local), overrides it.
 * Without any key the form tells visitors it is not yet connected and never
 * shows a success message.
 */

export const enquiryConfig = {
  endpoint: "https://api.web3forms.com/submit",
  accessKey: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "13e05a5e-017c-4cb4-b960-03059d19a4b1",
  recipient: "info@motacontentmedia.com",
  subject: "New Project Enquiry — Mota Content Media",
  fromName: "Mota Content Media Website",
} as const;

export const enquiryCopy = {
  eyebrow: "Contact",
  heading: { lead: "Let’s Talk About", accent: "Your Project." },
  intro:
    "Whether you’re launching something new or improving what you already have, tell us what you’re working on. Businesses, organisations and individuals are all welcome.",
  formHeading: "Project enquiry",
  formIntro: "Fields marked * are required. It takes about two minutes.",
  messagePlaceholder:
    "Describe what you have in mind, the challenges you’re facing, your objectives, and what you would like Mota Content Media to help you achieve...",
  consent: "I agree that Mota Content Media may use the information provided to respond to my enquiry.",
  submit: "Submit Project Enquiry",
  success: {
    heading: "Thank you.",
    body: "Thank you for contacting Mota Content Media. Your project enquiry has been received. We’ll review the details and get back to you.",
  },
  nextSteps: [
    { title: "We read every enquiry", body: "Your message goes straight to our team." },
    { title: "We reply by email", body: "We’ll respond to the address you give us, with any questions we have." },
    { title: "We discuss the details", body: "If it’s a good fit, we’ll arrange a conversation about scope and next steps." },
  ],
} as const;

export const otherServiceOption = "Other / Not Sure Yet";

/** Budget ranges in Nigerian Naira (editable). The last option is not a range. */
export const budgetRanges = [
  "Below ₦100,000",
  "₦100,000–₦250,000",
  "₦250,000–₦500,000",
  "₦500,000–₦1,000,000",
  "₦1,000,000 and above",
] as const;
export const budgetUndecided = "Not sure yet / Let’s discuss";
