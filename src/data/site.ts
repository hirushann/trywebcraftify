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

/** Where and for whom we work, for search engines. Only what the site itself says. */
export const reach = {
  country: "Sri Lanka",
  /** Startups anywhere and agencies: the work is not tied to one country. */
  worldwide: true,
  languages: ["English"],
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
  /** The title and description of Home in search engines. */
  meta: {
    title: "Web development and software in Sri Lanka | WebCraftify",
    description:
      "WebCraftify builds websites, Shopify stores, custom software and ERP systems, and does the marketing, for businesses in Sri Lanka and startups anywhere.",
  },
  /** One line in the opening that takes the visitor straight to their own kind of business. */
  pick: { label: "I run", button: "See what we would build" },
  lead: "Custom software, ERP systems, websites and online shops, and the marketing that brings people to them.",
  demo: {
    title: "One order, every department",
    hint: "Try it. This is a working demo with example data.",
    caption: "One order, typed once. Sales, stock, finance and reports all read the same record. That is what we mean by a system.",
  },
  what: {
    title: "What we build",
    text: "WebCraftify is a web development and software company. We build websites, Shopify stores, custom software and ERP systems, and we do the marketing and social media management that bring people to them. Take one, or let them work together.",
  },
  /** The line under the header on Home: the five things to try, in order. */
  journey: {
    label: "On this page",
    stops: [
      { id: "demo", name: "Try the system" },
      { id: "you", name: "Your business" },
      { id: "services", name: "What we build" },
      { id: "know", name: "True or not?" },
      { id: "plan", name: "Your plan" },
    ],
    /** "2 of 5 tried" */
    count: (n: number, of: number) => `${n} of ${of} tried`,
    all: "All five tried",
    next: "Next",
  },
  /** One entry per kind of business is in src/data/audiences.ts. */
  you: {
    title: "Built around your kind of business",
    text: "Pick yours and see what we would build first. We know how it works here: customers on WhatsApp, prices in rupees, staff who need it simple.",
    pick: "What do you run?",
    pains: "Sounds familiar?",
    first: "What we would build first",
    tipLabel: "Good to know",
    plan: "Make this my plan",
  },
  /** A short quiz. `answer` is true when the sentence is true. Keep every explanation true and free of numbers. */
  know: {
    title: "True or not?",
    text: "Six things people believe about websites and software. Pick an answer and see what is really the case.",
    yes: "True",
    no: "Not true",
    right: "Right.",
    wrong: "Not quite.",
    isTrue: "It is true.",
    isNot: "It is not true.",
    next: "Next one",
    last: "See how you did",
    /** "3 of 6" */
    count: (n: number, of: number) => `${n} of ${of}`,
    /** "You had 4 of 6 right." */
    score: (n: number, of: number) => `You had ${n} of ${of} right.`,
    doneText: "Now you know what to ask anyone who builds for you, us included.",
    again: "Start again",
    plan: "Get your plan",
    items: [
      {
        say: "Custom software is only for big companies.",
        answer: false,
        why: "It can be small: a booking system that fills the calendar by itself, or one order list that your whole team works from.",
        href: "/software/",
        link: "See custom software",
      },
      {
        say: "You can give a Shopify store a new design and keep your products and orders.",
        answer: true,
        why: "Your products, customers and orders stay. Only what visitors see is rebuilt: the theme, the product pages and the way to the checkout.",
        href: "/shopify/",
        link: "See Shopify stores",
      },
      {
        say: "A good agency can promise you the first place on Google.",
        answer: false,
        why: "Nobody controls Google, so nobody can honestly promise a position. What can be promised is the work: fast pages, clear titles and steady effort.",
        href: "/marketing/",
        link: "See marketing",
      },
      {
        say: "A spreadsheet that the whole business depends on is already a system.",
        answer: true,
        why: "It is, only without the safety: no roles, no history of changes and no check on what is typed in. That is the moment to look at a real tool.",
        href: "/software/",
        link: "See custom software",
      },
      {
        say: "An ERP system has to replace everything in one go.",
        answer: false,
        why: "One department goes first, with its own real data. When that runs, the next one joins the same system.",
        href: "/erp/",
        link: "See ERP systems",
      },
      {
        say: "Ads keep bringing visitors after you stop paying.",
        answer: false,
        why: "Ads bring visitors quickly, and they stop when you stop paying. Search work is slower, and it is steady.",
        href: "/marketing/",
        link: "See marketing",
      },
    ],
  },
  /** Quality you can check yourself. `about` is for who you are: null hides it. Write only what is true. */
  proof: {
    title: "The first sample of our work is this page.",
    text: "We cannot show you your project yet. We can show you how we built our own.",
    photoAlt: "Boxes on high shelves in a warehouse",
    /** The load time is measured in the visitor's own browser. */
    speed: {
      title: "Light pages, fast on a phone",
      before: "This page was ready in",
      after: "on your device.",
      measured: "Measured just now, in your own browser.",
      text: "We keep pages light, so they open quickly on a phone with a weak connection too.",
    },
    points: [
      { title: "Built, not drawn", text: "Every screen on this page is real HTML. The system at the top really counts: change an order and check the sums." },
      { title: "Nothing follows you", text: "No cookies and no tracking. What you type here stays in your browser until you send it yourself." },
      { title: "It works for everyone", text: "With a keyboard, on a small phone, and with scripts switched off." },
    ],
    about: null as null | { title: string; text: string[] },
    work: "See our work",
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
  /** Short questions with a full answer each. Search engines and AI assistants quote these, so every answer must be true on its own. */
  faq: {
    title: "Honest answers",
    text: "The questions that come before every project.",
    items: [
      {
        q: "What does WebCraftify do?",
        a: "WebCraftify is a web development and software company. We build websites in Next.js and WordPress, Shopify stores, custom software and ERP systems, and we do the marketing and social media management that bring people to them.",
      },
      {
        q: "Who do you work with?",
        a: "Three groups. Businesses in Sri Lanka, from a single shop to a factory or distributor. Startups anywhere that need the first version of their product. And agencies that want development done under their own name.",
      },
      {
        q: "What does a website or a system cost?",
        a: "That depends on what it has to do, so we do not print a price list. Answer the five questions in Get your plan and send it to us: we tell you what it would cost before any work starts.",
      },
      {
        q: "Do we have to wait until everything is finished?",
        a: "No. You see something working early, and we build on from there. With an ERP system one department goes first, and the next one joins when that runs.",
      },
      {
        q: "Who owns the data?",
        a: "You do. You own your data.",
      },
      {
        q: "Can you get us to the first place on Google?",
        a: "Nobody can honestly promise a position, because nobody controls Google. We make the site fast, clear and ready for search engines, and with marketing we do the steady work that helps people find you. Every month you get a report in plain language.",
      },
      {
        q: "We already have a website, a store or a system. Do we have to start again?",
        a: "No. A Shopify store can get a new design while your products, customers and orders stay. Systems that work can be kept, and we connect to them.",
      },
      {
        q: "How do we start?",
        a: "Answer five short questions in Get your plan. It shows what we would build first. Send it by WhatsApp or email, or write to us in your own words.",
      },
    ],
  },
  end: {
    title: "Tell us what slows you down.",
    text: "Write it in your own words, on WhatsApp or by email.",
  },
};

export const emptyProducts = "Our own products are on the way.";
export const emptyWork = "Our projects will be shown here.";
