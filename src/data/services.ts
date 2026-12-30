// The service pages. One entry per page.
/** The example screens, one per service. */
export type ScreenKind = "software" | "erp" | "websites" | "shopify" | "marketing" | "social";

export type Service = {
  slug: "software" | "erp" | "websites" | "shopify" | "marketing" | "social-media" | "agencies";
  /** The word in the menu. */
  word: string;
  /** The full name of the service, shown above the question and used by search engines. */
  name: string;
  /** The example screen beside the opening. Agencies has a photo there, so null. */
  screen: ScreenKind | null;
  question: string;
  intro: string;
  makesTitle: string;
  makes: string[];
  /** The heading above "fits". Each page has its own headings, so no two pages share one. */
  fitsTitle: string;
  /** Three situations in which this service is the right one. */
  fits: string[];
  /** One line for the list of services on Home. */
  line: string;
  /** The longer explanation: a title and three short parts. The last part may end with a link. */
  about: {
    title: string;
    parts: { title: string; text: string[]; link?: { text: string; href: string; label: string } }[];
  };
  /** How this service fits with the others. */
  withTitle: string;
  fitsWith: string;
  answersTitle: string;
  answers: { q: string; a: string }[];
  /** The heading of the band at the foot of the page that leads to Get your plan. */
  planTitle: string;
  /** The problem that is already ticked in Get your plan. */
  pick: string;
  meta: { title: string; description: string };
};

export const services: Service[] = [
  {
    slug: "software",
    word: "Software",
    name: "Custom software",
    screen: "software",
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
    fitsTitle: "Custom software fits when",
    fits: [
      "The same work comes back every day and follows rules.",
      "A spreadsheet has quietly become the system, and it is starting to break.",
      "Two systems hold the same data, and somebody types it over from one to the other.",
    ],
    line: "Tools built around the way you work, in Next.js and Laravel.",
    about: {
      title: "Custom software, in plain words",
      parts: [
        {
          title: "When custom software is the right choice",
          text: [
            "Ready-made software is built for the average company. It is the right choice when your work looks like everybody else's.",
            "Custom software is the right choice when it does not: when your team bends its day around a tool, keeps a spreadsheet next to it for what the tool cannot do, or pays for a large package to use one small part of it.",
          ],
        },
        {
          title: "What it looks like in practice",
          text: [
            "It can be small. A booking system that fills the calendar by itself. An order system that sends each order to the right person. A customer portal where clients find their own documents. A dashboard that shows today's numbers without anyone making a report.",
          ],
        },
        {
          title: "How we build it",
          text: [
            "We start with the work itself: who does what, in which order, and where it gets stuck. Then we build the smallest part that is useful and put it in your hands early, so you can try it with real work.",
            "We build web applications with Next.js and Laravel. They run in a browser, on a computer and on a phone.",
          ],
          link: { text: "One system for the whole company?", href: "/erp/", label: "See ERP systems" },
        },
      ],
    },
    withTitle: "How custom software fits with the rest",
    fitsWith:
      "Orders come in from your website or your shop. The software carries them into your records, so nobody types them over.",
    answersTitle: "Honest answers about custom software",
    answers: [
      { q: "Do we have to wait until it is all finished?", a: "No. You see something working early, and we build on from there." },
      { q: "Who owns the data?", a: "You own your data." },
      { q: "We already use other systems.", a: "Keep the ones that work. We can connect to the systems you already use." },
    ],
    planTitle: "See what software we would build first.",
    pick: "spreadsheets",
    meta: {
      title: "Custom software development for your business",
      description:
        "Custom software built around the way you work: internal tools, booking and order systems, customer portals, dashboards and point of sale.",
    },
  },
  {
    slug: "erp",
    word: "ERP",
    name: "ERP systems",
    screen: "erp",
    question: "Why do sales, stock and finance never agree?",
    intro:
      "Because each one is written down in a different place, by a different person, at a different time. An ERP system gives them one set of records, so they always agree.",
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
    fitsTitle: "An ERP system fits when",
    fits: [
      "Sales, stock and finance each keep their own numbers, and the numbers differ.",
      "The same figure is typed in more than once.",
      "You want to start small: one department first, the next when it runs.",
    ],
    line: "Sales, stock, finance, people and purchasing in one system.",
    about: {
      title: "ERP, in plain words",
      parts: [
        {
          title: "What an ERP system is",
          text: [
            "ERP stands for enterprise resource planning. In plain words: one system and one set of records for the whole company.",
            "A sale is entered once. Stock, finance and reports read that same entry, so the numbers agree because they are the same numbers.",
          ],
        },
        {
          title: "One department at a time",
          text: [
            "Nobody has to switch everything in one weekend. One department goes first, with its own real data. When that runs, the next one joins the same system.",
            "Roles and permissions decide who sees and changes what, and the history of changes shows who changed a figure and when.",
          ],
        },
        {
          title: "ERP for a business in Sri Lanka",
          text: [
            "We build for the way business is done here: prices in rupees, customers who order on WhatsApp, and screens kept simple for the staff who use them every day.",
            "You do not need to be a large company. A shop with a store room has the same problem on a smaller scale: the same figures kept in several places.",
          ],
          link: { text: "Need one tool first, not a whole system?", href: "/software/", label: "See custom software" },
        },
      ],
    },
    withTitle: "How ERP fits with the rest",
    fitsWith:
      "A sale made at the counter or online lowers the stock and shows up in finance. Reports are built on the same records.",
    answersTitle: "Honest answers about ERP",
    answers: [
      { q: "Do we have to change everything at once?", a: "No. Start with one department, add the next when it runs." },
      { q: "Can everyone see everything?", a: "No. Roles and permissions decide who sees and changes what." },
      { q: "Who changed this figure?", a: "The history of changes shows it." },
    ],
    planTitle: "See which part of an ERP we would build first.",
    pick: "type-twice",
    meta: {
      title: "ERP systems for businesses in Sri Lanka",
      description:
        "One ERP system for sales, purchasing, stock, finance and people, with roles, reports and a history of changes. Start with one department.",
    },
  },
  {
    slug: "websites",
    word: "Websites",
    name: "Websites",
    screen: "websites",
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
    fitsTitle: "A new website fits when",
    fits: [
      "Your site started as a template, and it looks like one.",
      "It is slow on a phone with a weak connection.",
      "Changing one line of text means asking a developer.",
    ],
    line: "Designed from zero and built in Next.js or WordPress.",
    about: {
      title: "How we make a website",
      parts: [
        {
          title: "A website designed for your business",
          text: [
            "A template is made to suit thousands of companies, so it says nothing about yours. We begin with what your visitors need to find and what you want them to do next, and we draw the pages around that.",
            "Structure and look are agreed before any code is written.",
          ],
        },
        {
          title: "Next.js or WordPress",
          text: [
            "WordPress suits a site with a lot of content that your own team edits: news, articles, many pages. Next.js suits a site where speed and design matter most. This site is built with it.",
            "We build in both, and we tell you which one fits and why.",
          ],
        },
        {
          title: "Fast, and ready for Google",
          text: [
            "Many visitors arrive on a phone with a weak connection. We keep pages light, so they open quickly there too.",
            "Every page gets a clear title, a description and a structure that search engines can read. That makes the site ready to be found. Getting it found is the work of marketing.",
          ],
          link: { text: "Want more visitors?", href: "/marketing/", label: "See marketing" },
        },
      ],
    },
    withTitle: "How a website fits with the rest",
    fitsWith:
      "Marketing brings people to your website. From there they go on to your shop, or their request lands in your system.",
    answersTitle: "Honest answers about websites",
    answers: [
      { q: "WordPress or Next.js?", a: "WordPress when there is a lot of content you want to edit yourself. Next.js when speed and design matter most." },
      { q: "Can we change the text ourselves?", a: "Yes. The site is made to be easy to edit." },
      { q: "Will we be first on Google?", a: "The site will be ready for Google. Nobody can honestly promise you a position." },
    ],
    planTitle: "See what we would build first for your website.",
    pick: "old-website",
    meta: {
      title: "Website design in Next.js and WordPress",
      description:
        "Websites designed from zero for your business and built in Next.js or WordPress: fast on a phone with a weak connection, easy to edit and ready for Google.",
    },
  },
  {
    slug: "shopify",
    word: "Shopify",
    name: "Shopify stores",
    screen: "shopify",
    question: "People look, but they don't buy.",
    intro:
      "Often something is in the way: a slow page, an unclear price, a long checkout. We build and redesign Shopify stores, and we clear the path from product to payment.",
    makesTitle: "What we make in Shopify",
    makes: [
      "New Shopify stores",
      "Redesigns of the store you have",
      "Own themes",
      "Product import",
      "Payments and delivery set up",
      "A connection with your stock",
    ],
    fitsTitle: "Our Shopify work fits when",
    fits: [
      "You want to sell online and have no store yet.",
      "You have a Shopify store, and visitors leave before they pay.",
      "The stock on your shelf and the stock in your store do not match.",
    ],
    line: "New stores and redesigns that are easy to run.",
    about: {
      title: "Your Shopify store, from product to payment",
      parts: [
        {
          title: "A Shopify store that is easy to run",
          text: [
            "Shopify takes care of the cart, the checkout and the hosting. That leaves the things that make a store yours: how it looks, how products are shown and how easy it is to pay.",
            "We set the store up so that you can add products, change prices and handle orders yourself.",
          ],
        },
        {
          title: "Redesign of a store you already have",
          text: [
            "You do not have to start again. Your products, customers and orders stay. We rebuild what visitors see: the theme, the product pages and the way to the checkout.",
            "We write our own Shopify themes, so your store does not look like the next one.",
          ],
        },
        {
          title: "Payments, delivery and stock",
          text: [
            "A store has to work after the order as well. We set up payments and delivery, and we import your products from a spreadsheet.",
            "If you keep stock in another system, we can connect it, so the store shows what is really on the shelf.",
          ],
          link: { text: "Want sales, stock and finance in one system?", href: "/erp/", label: "See ERP systems" },
        },
      ],
    },
    withTitle: "How a Shopify store fits with the rest",
    fitsWith:
      "Visitors come in through your website and your marketing. Their orders go on to stock, finance and reports.",
    answersTitle: "Honest answers about Shopify stores",
    answers: [
      { q: "We already have a store.", a: "Then we can redesign it. You do not have to start again." },
      { q: "Our products are in a spreadsheet.", a: "We import them into the store." },
      { q: "Will it know what is really in stock?", a: "We can connect the store to your stock." },
    ],
    planTitle: "See what we would build first for your store.",
    pick: "sell-online",
    meta: {
      title: "Shopify store design and development",
      description:
        "New Shopify stores and redesigns of the store you have: our own themes, product import, payments and delivery set up, and a link with your stock.",
    },
  },
  {
    slug: "marketing",
    word: "Marketing",
    name: "Marketing",
    screen: "marketing",
    question: "The site is good, but nobody comes.",
    intro:
      "A good site still needs a way in. That is what marketing is for: we work on search (SEO), ads and social media, and we tell you every month what it did.",
    makesTitle: "What we do",
    makes: [
      "SEO",
      "Ads",
      "Social media management",
      "Content",
      "A monthly report in plain language",
    ],
    fitsTitle: "Marketing fits when",
    fits: [
      "The website is good, but few people find it.",
      "You pay for ads and cannot tell what they bring.",
      "Nobody in the team has time to write.",
    ],
    line: "SEO, ads and content, with a report you can read.",
    about: {
      title: "SEO, ads and content",
      parts: [
        {
          title: "SEO: being found on Google",
          text: [
            "SEO, search engine optimisation, is the work that helps your pages show up when people search for what you sell. It starts on your own site: pages that load fast, clear titles, and text that answers the questions people really ask.",
            "After that it is steady work, month after month. We do that work, and we promise no position, because nobody controls Google.",
          ],
        },
        {
          title: "Ads",
          text: [
            "Ads bring visitors quickly, and they stop when you stop paying. We set them up, watch what they bring and tell you plainly what they cost and what came of it.",
          ],
        },
        {
          title: "Content, and a report you can read",
          text: [
            "Content is the text and pictures that help people trust you before they get in touch. We write it. You tell us what is true about your business.",
            "Every month you get a report in plain language: what we did, what happened and what we will do next.",
          ],
          link: { text: "Posting takes its own time.", href: "/social-media/", label: "See social media management" },
        },
      ],
    },
    withTitle: "How marketing fits with the rest",
    fitsWith:
      "Marketing brings people to your website and your shop. Reports show what came of it.",
    answersTitle: "Honest answers about marketing",
    answers: [
      { q: "Will you get us to the top of Google?", a: "We make no promises about rankings. Nobody controls them." },
      { q: "How do we know what it does?", a: "You get a monthly report in plain language." },
      { q: "Do we have to write everything?", a: "No. Content is part of the work. You tell us what is true about your business." },
    ],
    planTitle: "See what we would do first in your marketing.",
    pick: "nobody-finds",
    meta: {
      title: "Digital marketing: SEO, ads and content",
      description:
        "Marketing that brings people to your website: SEO, ads, social media management and content, with a monthly report in plain language.",
    },
  },
  {
    slug: "social-media",
    word: "Social media",
    name: "Social media management",
    screen: "social",
    question: "Our last post was months ago. Who has time?",
    intro:
      "You have a business to run, so posting keeps slipping. With social media management we take it over: we plan it with you, make the posts, publish them and tell you every month what happened.",
    makesTitle: "What we do on social media",
    makes: [
      "A posting plan",
      "Posts written and designed",
      "Publishing on your pages",
      "Content that matches your website and shop",
      "A monthly report in plain language",
    ],
    fitsTitle: "Social media management fits when",
    fits: [
      "Your pages exist, but the last post is old.",
      "Posting falls to whoever has a spare minute.",
      "Your posts, your website and your shop each look like a different company.",
    ],
    line: "Planned, written, designed and published for you.",
    about: {
      title: "How social media management works",
      parts: [
        {
          title: "What social media management is",
          text: [
            "It means somebody looks after your pages every week, so they never go quiet. That covers the plan, the writing, the design, the publishing and the report.",
            "You stay in charge of what is said. We do the work of saying it.",
          ],
        },
        {
          title: "A plan before the first post",
          text: [
            "We start with a posting plan: what you want to be known for, what is coming up in your business, and how often it makes sense to post. You see the plan first.",
            "Then the posts are written and designed to match your website and your shop, so people recognise you everywhere.",
          ],
        },
        {
          title: "Honest about results",
          text: [
            "Nobody controls how many people follow or like a page, so we promise no numbers.",
            "What you get is the work: regular posts that are true about your business, and a monthly report in plain language that shows what happened.",
          ],
          link: { text: "It works on its own, or together with SEO and ads.", href: "/marketing/", label: "See marketing" },
        },
      ],
    },
    withTitle: "How social media fits with the rest",
    fitsWith:
      "Posts bring people to your website and your shop. It works on its own, or together with SEO and ads.",
    answersTitle: "Honest answers about social media",
    answers: [
      { q: "Will we get more followers?", a: "We make no promises about numbers. Nobody controls them." },
      { q: "What do you need from us?", a: "The facts: what is new, what you sell and what is true about your business." },
      { q: "How do we know what it does?", a: "You get a monthly report in plain language." },
    ],
    planTitle: "See what we would do first on your social media.",
    pick: "quiet-social",
    meta: {
      title: "Social media management for businesses",
      description:
        "Social media management for your business: a posting plan, posts written and designed, publishing on your pages and a monthly report in plain language.",
    },
  },
  {
    slug: "agencies",
    word: "Agencies",
    name: "For agencies",
    screen: null,
    question: "We sold it. Now who builds it?",
    intro:
      "We do, under your name. You keep the client and the relationship. We are the development team behind your agency: the hands that build software, websites and stores.",
    makesTitle: "How it works",
    makes: [
      "Work under your name",
      "Direct contact with the developers",
      "Your design or ours",
      "Your tools and way of working",
      "An NDA is fine",
    ],
    fitsTitle: "White-label development fits when",
    fits: [
      "You sold a project your team cannot build alone.",
      "Your developers are full and the deadline stays where it is.",
      "A client asks for something outside what you do: a store, a system, an app.",
    ],
    line: "Development under your agency's name.",
    about: {
      title: "White-label development for agencies",
      parts: [
        {
          title: "What white-label means",
          text: [
            "White-label means the work carries your name, not ours. Your client deals with you. We build in the background, and an NDA is fine.",
          ],
        },
        {
          title: "What we build for agencies",
          text: [
            "Custom software, ERP systems, websites in Next.js and WordPress, and Shopify stores.",
            "Take one part of a project or hand us the whole build. We work from your design, or we design it if you prefer.",
          ],
        },
        {
          title: "How we fit into your team",
          text: [
            "You talk directly to the developers who write the code, with nobody in between.",
            "We use your tools and follow your way of working, so for your team it feels like more hands, not a second process.",
          ],
          link: { text: "See what we build:", href: "/software/", label: "Custom software" },
        },
      ],
    },
    withTitle: "How it fits with your project",
    fitsWith:
      "Hand us the part your team does not do: a store, a site, a system. It joins the rest of your project.",
    answersTitle: "Honest answers for agencies",
    answers: [
      { q: "Will our client know about you?", a: "We work under your name." },
      { q: "Who do we talk to?", a: "Directly to the developers who build it." },
      { q: "We have our own designer.", a: "Good. We build your design, or ours if you prefer." },
    ],
    planTitle: "See what we would build first for your agency.",
    pick: "too-much-work",
    meta: {
      title: "White-label development for agencies",
      description:
        "White-label development for agencies: we build software, websites and Shopify stores under your name, in direct contact with our developers.",
    },
  },
];

/** The title above "fitsWith" on every service page. */

/** "Custom software" becomes "See custom software"; names such as ERP and Shopify keep their capital. */
export const seeLabel = (s: Pick<Service, "slug" | "name">) =>
  s.slug === "agencies"
    ? "See how we work with agencies"
    : `See ${s.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()).replace("shopify", "Shopify")}`;

export const service = (slug: Service["slug"]) => services.find((s) => s.slug === slug)!;
