// "Built around your kind of business" on Home: one entry per kind of business.
// The ids are the ones in src/data/plan.ts, so a choice made here is already filled in under Get your plan.
// No clients, no numbers, no prices we do not have.

import type { ScreenKind, Service } from "./services";
import type { PartId } from "./plan";

export type Audience = {
  /** The id of this kind of business in src/data/plan.ts. */
  id: string;
  /** Three things that go wrong, in the words of the owner. */
  pains: string[];
  /** What we would build, first thing first. Two or three steps. */
  first: { part: PartId; text: string }[];
  /** One piece of advice that is useful even if they never call us. */
  tip: { title: string; text: string };
  /** The example screen shown beside it. */
  screen: ScreenKind;
  /** The service page to read on. */
  see: Service["slug"];
  /** A price to start from, such as "From Rs 000". null hides it. Only write a price you really offer. */
  from: string | null;
};

export const audiences: Audience[] = [
  {
    id: "shop",
    pains: [
      "Customers ask on WhatsApp if you have it, and somebody walks to the shelf to look.",
      "You sell at the counter only, so the shop earns only while it is open.",
      "The stock in the book and the stock on the shelf are two different numbers.",
    ],
    first: [
      { part: "shop", text: "An online shop beside your counter, with payments and delivery set up." },
      { part: "erp", text: "Stock tied to your sales, so the shop shows what is really on the shelf." },
      { part: "marketing", text: "Search work and posts that point people to the shop." },
    ],
    tip: {
      title: "Start with your best sellers",
      text: "A store does not need every product on the first day. Put in the ones people already ask for, and add the rest when the first orders run well.",
    },
    screen: "shopify",
    see: "shopify",
    from: null,
  },
  {
    id: "restaurant",
    pains: [
      "People ask for the menu and the opening hours by message, every single day.",
      "Phone orders are written on paper, and on a busy night one gets lost.",
      "Your page still shows last season's menu.",
    ],
    first: [
      { part: "website", text: "A website with your menu, your hours and how to order." },
      { part: "software", text: "One order list for the kitchen, so phone and WhatsApp orders land in the same place." },
      { part: "marketing", text: "Regular posts, so people see today's kitchen." },
    ],
    tip: {
      title: "Put the menu in text, not only in a picture",
      text: "A menu that is only a photo cannot be read by Google and is hard to read on a phone. As text it can be found, and you change a price in a minute.",
    },
    screen: "websites",
    see: "websites",
    from: null,
  },
  {
    id: "salon",
    pains: [
      "You answer booking messages between two customers.",
      "A free hour stays empty, because nobody knew it was free.",
      "Your best work is on your phone and not where people can see it.",
    ],
    first: [
      { part: "software", text: "Online booking, so customers pick a free time themselves." },
      { part: "marketing", text: "Social media management: your work, posted every week." },
      { part: "website", text: "A simple website with your services, your hours and the way to book." },
    ],
    tip: {
      title: "Show the work",
      text: "For a salon, pictures of real work say more than any text. Post them regularly, and let every post lead to one clear way to book.",
    },
    screen: "social",
    see: "social-media",
    from: null,
  },
  {
    id: "clinic",
    pains: [
      "The phone is busy all morning with people asking for a time.",
      "Appointments are written in a book that only the front desk can see.",
      "New patients cannot find your hours or your doctors online.",
    ],
    first: [
      { part: "software", text: "A booking system, so patients choose a time themselves." },
      { part: "website", text: "A website with your doctors, your hours and how to reach you." },
      { part: "marketing", text: "Search work, so people nearby find the clinic." },
    ],
    tip: {
      title: "Ask who can see what",
      text: "Patient details are private. Before you take any system, ask how its roles work: who can open a record, who can change it, and whether every change is kept in a history.",
    },
    screen: "software",
    see: "software",
    from: null,
  },
  {
    id: "hotel",
    pains: [
      "Guests ask for prices and free dates by message, one at a time.",
      "Most guests find you through a booking site and not through you.",
      "The photos online are older than the rooms.",
    ],
    first: [
      { part: "website", text: "A website with your rooms, your photos and a way to ask for a date." },
      { part: "marketing", text: "Search work and posts, so travellers find you directly." },
      { part: "software", text: "One booking list, so two guests never get the same room." },
    ],
    tip: {
      title: "Make it easy to ask you directly",
      text: "A guest who can see the rooms and ask for a date on your own site does not need anyone in between. Keep the way to reach you one tap away, on WhatsApp too.",
    },
    screen: "websites",
    see: "websites",
    from: null,
  },
  {
    id: "service",
    pains: [
      "Requests come by phone, by message and by email, and some are never answered.",
      "You explain the same thing to every new customer.",
      "The calendar lives in one person's head.",
    ],
    first: [
      { part: "website", text: "A website that explains your service and takes requests." },
      { part: "software", text: "A booking system, so requests land in the calendar by themselves." },
      { part: "marketing", text: "Search work, so people nearby find you when they look." },
    ],
    tip: {
      title: "Answer the three questions people always ask",
      text: "What do you do, where do you do it, and how do I reach you? If a visitor finds those on the first screen, the page is doing its work.",
    },
    screen: "software",
    see: "software",
    from: null,
  },
  {
    id: "school",
    pains: [
      "Parents call the office for dates, forms and results.",
      "Enquiries for new courses arrive in five different places.",
      "News still goes out on a printed notice.",
    ],
    first: [
      { part: "website", text: "A website for courses, news and enquiries." },
      { part: "software", text: "A portal where students and parents find their own documents." },
      { part: "marketing", text: "Social media that shows what happens in the classroom." },
    ],
    tip: {
      title: "Keep the dates in one place",
      text: "When term dates and notices stand on one page that the office can edit, the phone rings less. Ask for a site your own staff can update.",
    },
    screen: "websites",
    see: "websites",
    from: null,
  },
  {
    id: "factory",
    pains: [
      "Sales promises stock that the store room does not have.",
      "The same order is typed into three spreadsheets.",
      "The month-end takes days, because the numbers are matched by hand.",
    ],
    first: [
      { part: "erp", text: "One system for stock, sales and purchasing. One department goes first." },
      { part: "reports", text: "Clear reports from the records you already make." },
      { part: "software", text: "Connections to the systems you want to keep." },
    ],
    tip: {
      title: "Start with the department that hurts most",
      text: "Nobody has to switch everything in one weekend. Pick the department where mistakes cost the most, run it with real data, then add the next one.",
    },
    screen: "erp",
    see: "erp",
    from: null,
  },
  {
    id: "startup",
    pains: [
      "The idea is clear in your head and nowhere else yet.",
      "You need something people can use, and what you have is a slide deck.",
      "Every month without real users is a month of guessing.",
    ],
    first: [
      { part: "software", text: "The first version of your product: the smallest part that is useful." },
      { part: "website", text: "A page that explains it and takes the first requests." },
      { part: "marketing", text: "Search work and ads, once there is something good to land on." },
    ],
    tip: {
      title: "Build the smallest useful thing",
      text: "A first version that does one job well tells you more than a long plan. Put it in front of real users early, then decide what comes next.",
    },
    screen: "software",
    see: "software",
    from: null,
  },
  {
    id: "agency",
    pains: [
      "You sold a project your team cannot build alone.",
      "Your developers are full and the deadline stays where it is.",
      "A client asks for something outside what you do: a store, a system, an app.",
    ],
    first: [
      { part: "software", text: "Developers who build under your name. An NDA is fine." },
      { part: "website", text: "Websites in Next.js and WordPress, from your design or ours." },
      { part: "shop", text: "Shopify stores and own themes for your clients." },
    ],
    tip: {
      title: "Agree on who talks to whom",
      text: "White-label work goes well when it is clear from the first day: your client talks to you, and you talk directly to the developers who write the code.",
    },
    screen: "software",
    see: "agencies",
    from: null,
  },
];

export const audience = (id: string) => audiences.find((a) => a.id === id);
