// Everything about the company and the Home page. See CONTENT.md.

/** true = open for search engines, with a sitemap. false = every page is noindex and there is no sitemap. */
export const LIVE = true;

export const site = {
  name: "WebCraftify",
  tagline: "We build what your business runs on.",
  url: "https://trywebcraftify.com",
  description:
    "WebCraftify builds custom software, ERP systems, websites and Shopify stores, and does the marketing and social media management that bring people in.",
  copyright: "© 2026 WebCraftify",
};

export type Contact = {
  email: string | null;
  /** Full international number, digits only, no + and no spaces. */
  whatsapp: string | null;
  phone: string | null;
  address: string | null;
  linkedin: string | null;
  facebook: string | null;
  instagram: string | null;
};

export const contact: Contact = {
  email: "hirushan.perera2000@gmail.com",
  whatsapp: "94701260560",
  phone: null,
  address: null,
  linkedin: null,
  facebook: null,
  instagram: null,
};

/** Every page, for the sitemap. */
export const pages = [
  "/",
  "/software/",
  "/erp/",
  "/websites/",
  "/shopify/",
  "/marketing/",
  "/social-media/",
  "/agencies/",
  "/products/",
  "/work/",
  "/contact/",
  "/privacy/",
];

export const home = {
  lead: "Custom software, ERP systems, websites and online shops, and the marketing that brings people to them.",
  demo: {
    title: "One order, every department",
    hint: "Try it. This is a working demo with example data.",
    caption: "One order, typed once. Sales, stock, finance and reports all read the same record. That is what we mean by a system.",
  },
  what: {
    title: "What we build",
    text: "Take one, or let them work together.",
  },
  who: {
    title: "Who we work with",
    photoAlt: "Boxes on high shelves in a warehouse",
    groups: [
      {
        title: "Businesses in Sri Lanka",
        text: "We know how it works here: customers on WhatsApp, prices in rupees, staff who need it simple.",
        href: "/erp/",
        link: "See ERP systems",
      },
      {
        title: "Startups anywhere",
        text: "From first idea to a product people can use, and then the next version.",
        href: "/software/",
        link: "See custom software",
      },
      {
        title: "Agencies",
        text: "Your client, your name, our hands. An NDA is fine.",
        href: "/agencies/",
        link: "See how we work with agencies",
      },
    ],
  },
  how: {
    title: "How we work",
    steps: [
      { name: "Discover", text: "We learn the business, the customers and the goal." },
      { name: "Design", text: "Structure and look, agreed before any code." },
      { name: "Build", text: "Developed, tested and loaded with your content." },
      { name: "Grow", text: "Improvements, marketing and social media after launch." },
    ],
  },
  which: {
    title: "Which one do I need?",
    text: "A short, honest answer. If you are not sure, ask us.",
    answers: [
      { name: "WordPress", text: "For sites with a lot of content that you want to edit yourself.", href: "/websites/" },
      { name: "Shopify", text: "When selling is the main thing.", href: "/shopify/" },
      { name: "Next.js", text: "When speed and design matter most.", href: "/websites/" },
      { name: "Custom software", text: "When nothing on the shelf fits how you work.", href: "/software/" },
    ],
  },
  end: {
    title: "Tell us what slows you down.",
    text: "Write it in your own words, on WhatsApp or by email.",
  },
};

export const emptyProducts = "Our own products are on the way.";
export const emptyWork = "Our projects will be shown here.";
