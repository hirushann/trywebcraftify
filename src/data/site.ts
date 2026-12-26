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

export type StationId = "found" | "site" | "shop" | "software" | "erp" | "reports" | "all";

export type Station = {
  id: StationId;
  /** Short name for the rail at the bottom of the ride. */
  short: string;
  title: string;
  text: string;
  still: string;
  alt: string;
};

export const stations: Station[] = [
  {
    id: "found",
    short: "Found",
    title: "We build what your business runs on.",
    text: "Software, websites, shops and the marketing that fills them. One team, one track.",
    still: "/wc/still-found.webp",
    alt: "An orange ball rolls round a large white bowl at the start of the track.",
  },
  {
    id: "site",
    short: "Website",
    title: "First, they find your door.",
    text: "Fast websites in Next.js and WordPress, designed for you and not picked from a shelf.",
    still: "/wc/still-site.webp",
    alt: "The ball rolls through a round door in a large browser window.",
  },
  {
    id: "shop",
    short: "Shop",
    title: "Then they buy.",
    text: "Shopify stores that are easy to run and hard to leave with an empty cart.",
    still: "/wc/still-shop.webp",
    alt: "The ball passes a small shop with a striped awning and stacked parcels.",
  },
  {
    id: "software",
    short: "Software",
    title: "We do the heavy lifting.",
    text: "Custom software for the work that eats your day. If you still do it by hand or in a spreadsheet, we can probably build it.",
    still: "/wc/still-software.webp",
    alt: "A tall orange wheel lifts the ball to a higher rail.",
  },
  {
    id: "erp",
    short: "ERP",
    title: "Everything moves together.",
    text: "One ERP system for sales, stock, finance, people and purchasing. Nobody types the same thing twice.",
    still: "/wc/still-erp.webp",
    alt: "Five coloured balls roll side by side, held together by one orange beam.",
  },
  {
    id: "reports",
    short: "Reports",
    title: "You see what works.",
    text: "Clear reports, so your next step is a decision and not a guess.",
    still: "/wc/still-reports.webp",
    alt: "The ball jumps up a row of bars that get higher every time.",
  },
  {
    id: "all",
    short: "Again",
    title: "And it starts again.",
    text: "Every customer who comes back begins the ride one step higher.",
    still: "/wc/still-all.webp",
    alt: "The whole machine: bowl, website, shop, wheel, lanes and bars, with many balls rolling.",
  },
];

/** The five departments on the ERP beam, in the order you see the balls. */
export const departments = [
  { name: "Sales", colour: "navy" },
  { name: "Stock", colour: "sun" },
  { name: "Finance", colour: "orange" },
  { name: "People", colour: "green" },
  { name: "Purchasing", colour: "sky" },
] as const;

export const home = {
  doors: [
    {
      title: "You run a business in Sri Lanka.",
      text: "We know how it works here: customers on WhatsApp, prices in rupees, staff who need it simple.",
      href: "/erp/",
      link: "See ERP",
      colour: "peach",
    },
    {
      title: "You are starting something.",
      text: "From first idea to a product people can use, and then the next version.",
      href: "/software/",
      link: "See custom software",
      colour: "honey",
    },
    {
      title: "You are an agency.",
      text: "Your client, your name, our hands.",
      href: "/agencies/",
      link: "See how we work with agencies",
      colour: "blue",
    },
  ],
  what: {
    title: "What we do",
    text: "Custom software, ERP systems, websites, Shopify stores, marketing and social media management, for businesses in Sri Lanka and startups anywhere. Take one, or let them work together.",
  },
  how: {
    title: "How we work",
    stops: [
      { name: "Discover", text: "We learn the business, the customers and the goal." },
      { name: "Design", text: "Structure and look, agreed before any code." },
      { name: "Build", text: "Developed, tested and loaded with your content." },
      { name: "Grow", text: "Improvements, marketing and social media after launch." },
    ],
  },
  proof: {
    before: "This page was ready in",
    after: "seconds on your device.",
    line: "No template. No page builder. The ride you just took is code we wrote.",
  },
  which: {
    title: "Which one do I need?",
    answers: [
      { name: "WordPress", text: "for sites with a lot of content that you want to edit yourself.", href: "/websites/", link: "See websites" },
      { name: "Shopify", text: "when selling is the main thing.", href: "/shopify/", link: "See Shopify stores" },
      { name: "Next.js", text: "when speed and design matter most.", href: "/websites/", link: "See websites" },
      { name: "Custom software", text: "when nothing on the shelf fits how you work.", href: "/software/", link: "See custom software" },
    ],
  },
  last: { title: "Ready when you are." },
};

export const emptyProducts = "Our own products are getting ready for the track.";
