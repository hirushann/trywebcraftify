// The service pages. One entry per page.
import type { PartId } from "./track";

export type Service = {
  slug: "software" | "erp" | "websites" | "shopify" | "marketing" | "social-media" | "agencies";
  /** The word in the menu. */
  word: string;
  /** Page colour, a token from globals.css. */
  colour: "honey" | "blue" | "ice" | "peach" | "mint" | "navy";
  still: string;
  stillAlt: string;
  question: string;
  intro: string;
  makesTitle: string;
  makes: string[];
  /** The part of the track that is highlighted. */
  part: PartId | null;
  trackTitle: string;
  trackText: string;
  answers: { q: string; a: string }[];
  /** The problem that is already ticked in Build your track. */
  pick: string;
  meta: { title: string; description: string };
};

export const services: Service[] = [
  {
    slug: "software",
    word: "Software",
    colour: "honey",
    still: "/wc/still-software.webp",
    stillAlt: "A tall orange wheel lifts the ball to a higher rail.",
    question: "We do this by hand every day. Can't a system do it?",
    intro:
      "Usually, yes. If the same work comes back every day and follows rules, software can carry it. We build it around the way you already work, with Next.js and Laravel.",
    makesTitle: "What we make",
    makes: [
      "Internal tools",
      "Booking and order systems",
      "Customer portals",
      "Dashboards",
      "Point of sale",
      "Connections between systems you already use",
    ],
    part: "wheel",
    trackTitle: "The wheel does the lifting",
    trackText:
      "Orders come in from your website or your shop. The software carries them up to your records, so nobody carries them by hand.",
    answers: [
      { q: "Do we have to wait until it is all finished?", a: "No. You see something working early, and we build on from there." },
      { q: "Who owns the data?", a: "You own your data." },
      { q: "We already use other systems.", a: "Keep the ones that work. We can connect to the systems you already use." },
    ],
    pick: "spreadsheets",
    meta: {
      title: "Custom software",
      description:
        "Internal tools, booking and order systems, customer portals, dashboards and point of sale, built with Next.js and Laravel.",
    },
  },
  {
    slug: "erp",
    word: "ERP",
    colour: "blue",
    still: "/wc/still-erp.webp",
    stillAlt: "Five coloured balls roll side by side, held together by one orange beam.",
    question: "Why do sales, stock and finance never agree?",
    intro:
      "Because each one is written down in a different place, by a different person, at a different time. An ERP system puts them on one beam, so they move together.",
    makesTitle: "What is in the system",
    makes: [
      "Sales",
      "Purchasing",
      "Stock",
      "Finance",
      "People",
      "Roles and permissions",
      "Reports",
      "A history of changes",
    ],
    part: "beam",
    trackTitle: "The beam keeps everyone level",
    trackText:
      "A sale made at the counter or online lowers the stock and shows up in finance. Reports are built on the same records.",
    answers: [
      { q: "Do we have to change everything at once?", a: "No. Start with one lane, add the next when it runs." },
      { q: "Can everyone see everything?", a: "No. Roles and permissions decide who sees and changes what." },
      { q: "Who changed this figure?", a: "The history of changes shows it." },
    ],
    pick: "type-twice",
    meta: {
      title: "ERP systems",
      description:
        "One ERP system for sales, purchasing, stock, finance and people, with roles, reports and a history of changes.",
    },
  },
  {
    slug: "websites",
    word: "Websites",
    colour: "ice",
    still: "/wc/still-site.webp",
    stillAlt: "The ball rolls through a round door in a large browser window.",
    question: "Our website looks like everybody else's.",
    intro:
      "That happens when a site starts as a template. We start with your business and draw it from zero, then build it in Next.js or WordPress.",
    makesTitle: "What you get",
    makes: [
      "A design from zero",
      "Next.js websites",
      "WordPress websites",
      "Fast on a phone with a weak connection",
      "Easy to edit",
      "Ready for Google",
    ],
    part: "window",
    trackTitle: "The door to everything else",
    trackText:
      "Marketing brings people to the window. From there they go on to your shop, or their request lands in your system.",
    answers: [
      { q: "WordPress or Next.js?", a: "WordPress when there is a lot of content you want to edit yourself. Next.js when speed and design matter most." },
      { q: "Can we change the text ourselves?", a: "Yes. The site is made to be easy to edit." },
      { q: "Will we be first on Google?", a: "The site will be ready for Google. Nobody can honestly promise you a position." },
    ],
    pick: "old-website",
    meta: {
      title: "Websites in Next.js and WordPress",
      description:
        "Websites designed from zero, fast on a phone with a weak connection, easy to edit and ready for Google.",
    },
  },
  {
    slug: "shopify",
    word: "Shopify",
    colour: "peach",
    still: "/wc/still-shop.webp",
    stillAlt: "The ball passes a small shop with a striped awning and stacked parcels.",
    question: "People look, but they don't buy.",
    intro:
      "Often something is in the way: a slow page, an unclear price, a long checkout. We look at the path from product to payment and clear it.",
    makesTitle: "What we make",
    makes: [
      "New stores",
      "Redesigns",
      "Own themes",
      "Product import",
      "Payments and delivery set up",
      "A connection with your stock",
    ],
    part: "awning",
    trackTitle: "The counter of the whole track",
    trackText:
      "Visitors come in through your website and your marketing. Their orders go on to stock, finance and reports.",
    answers: [
      { q: "We already have a store.", a: "Then we can redesign it. You do not have to start again." },
      { q: "Our products are in a spreadsheet.", a: "We import them into the store." },
      { q: "Will it know what is really in stock?", a: "We can connect the store to your stock." },
    ],
    pick: "sell-online",
    meta: {
      title: "Shopify stores",
      description:
        "New Shopify stores, redesigns, own themes, product import, payments and delivery set up, and a connection with stock.",
    },
  },
  {
    slug: "marketing",
    word: "Marketing",
    colour: "ice",
    still: "/wc/still-found.webp",
    stillAlt: "An orange ball rolls round a large white bowl at the start of the track.",
    question: "The site is good, but nobody comes.",
    intro:
      "A good site still needs a way in. We work on search, ads and social media, and we tell you every month what it did.",
    makesTitle: "What we do",
    makes: [
      "SEO",
      "Ads",
      "Social media management",
      "Content",
      "A monthly report in plain language",
    ],
    part: "bowl",
    trackTitle: "The bowl at the top",
    trackText:
      "Marketing catches people and drops them onto your website. Customers who come back go round again.",
    answers: [
      { q: "Will you get us to the top of Google?", a: "We make no promises about rankings. Nobody controls them." },
      { q: "How do we know what it does?", a: "You get a monthly report in plain language." },
      { q: "Do we have to write everything?", a: "No. Content is part of the work. You tell us what is true about your business." },
    ],
    pick: "nobody-finds",
    meta: {
      title: "Marketing",
      description: "SEO, ads, social media management, content and a monthly report in plain language.",
    },
  },
  {
    slug: "social-media",
    word: "Social media",
    colour: "mint",
    still: "/wc/still-reports.webp",
    stillAlt: "The ball jumps up a row of bars under the bowl, each bar higher than the last.",
    question: "Our last post was months ago. Who has time?",
    intro:
      "You have a business to run, so posting keeps slipping. We take it over: we plan it with you, make the posts, publish them and tell you every month what happened.",
    makesTitle: "What we do",
    makes: [
      "A posting plan",
      "Posts written and designed",
      "Publishing on your pages",
      "Content that matches your website and shop",
      "A monthly report in plain language",
    ],
    part: "bowl",
    trackTitle: "It helps fill the bowl",
    trackText:
      "Posts bring people to your website and your shop. It works on its own, or together with SEO and ads.",
    answers: [
      { q: "Will we get more followers?", a: "We make no promises about numbers. Nobody controls them." },
      { q: "What do you need from us?", a: "The facts: what is new, what you sell and what is true about your business." },
      { q: "How do we know what it does?", a: "You get a monthly report in plain language." },
    ],
    pick: "quiet-social",
    meta: {
      title: "Social media management",
      description: "Social media management: a posting plan, posts written and designed, publishing and a monthly report in plain language.",
    },
  },
  {
    slug: "agencies",
    word: "Agencies",
    colour: "navy",
    still: "/wc/still-all.webp",
    stillAlt: "The whole machine: bowl, website, shop, wheel, lanes and bars, with many balls rolling.",
    question: "We sold it. Now who builds it?",
    intro:
      "We do, under your name. You keep the client and the relationship. We are the hands that build software, websites and stores.",
    makesTitle: "How it works",
    makes: [
      "Work under your name",
      "Direct contact with the developers",
      "Your design or ours",
      "Your tools and way of working",
      "An NDA is fine",
    ],
    part: null,
    trackTitle: "Take one part, or the whole track",
    trackText:
      "Hand us the part your team does not do: a store, a site, a system. It fits onto the rest of your project.",
    answers: [
      { q: "Will our client know about you?", a: "We work under your name." },
      { q: "Who do we talk to?", a: "Directly to the developers who build it." },
      { q: "We have our own designer.", a: "Good. We build your design, or ours if you prefer." },
    ],
    pick: "too-much-work",
    meta: {
      title: "For agencies",
      description:
        "Work under your name: direct contact with developers, your design or ours, your tools and way of working.",
    },
  },
];

export const service = (slug: Service["slug"]) => services.find((s) => s.slug === slug)!;
