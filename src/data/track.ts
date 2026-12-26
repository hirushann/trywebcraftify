// Build your track: all questions, parts and advice.
// No prices, no times, no promises.

export type PartId = "bowl" | "window" | "awning" | "wheel" | "beam" | "bars";

export type Part = {
  /** Name of the service behind this part. */
  name: string;
  /** Why it sits at this place in the order. */
  why: string;
  /** Build order: the lowest number is built first. */
  order: number;
};

export const parts: Record<PartId, Part> = {
  window: { name: "Website", why: "People need a good place to arrive.", order: 1 },
  awning: { name: "Online shop", why: "Then they need an easy way to buy.", order: 2 },
  wheel: { name: "Custom software", why: "It takes the heavy work off your hands.", order: 3 },
  beam: { name: "ERP", why: "It keeps your records agreeing with each other.", order: 4 },
  bars: { name: "Reports", why: "Worth the most once your records are in one place.", order: 5 },
  bowl: { name: "Marketing", why: "Bring more people in once they have somewhere good to land.", order: 6 },
};

export type Business = {
  id: string;
  label: string;
  /** The part this kind of business usually starts with. */
  part: PartId;
  start: string;
};

export const businesses: Business[] = [
  { id: "shop", label: "A shop", part: "awning", start: "An online shop beside your counter." },
  { id: "restaurant", label: "A restaurant or café", part: "window", start: "A website with your menu, your hours and how to order." },
  { id: "service", label: "A service business", part: "window", start: "A website that explains your service and takes requests." },
  { id: "school", label: "A school or institute", part: "window", start: "A website for courses, news and enquiries." },
  { id: "factory", label: "A factory or distributor", part: "beam", start: "One system for stock, sales and purchasing." },
  { id: "startup", label: "A startup", part: "wheel", start: "The first version of your product." },
  { id: "agency", label: "An agency", part: "wheel", start: "Developers who build under your name." },
];

export type Problem = {
  id: string;
  label: string;
  part: PartId;
  build: string;
};

export const MAX_PROBLEMS = 4;

export const problems: Problem[] = [
  { id: "nobody-finds", label: "Nobody finds us", part: "bowl", build: "SEO, ads and social media that point people to you." },
  { id: "quiet-social", label: "Our social media is quiet", part: "bowl", build: "Social media management: posts planned, made and published for you." },
  { id: "old-website", label: "Our website is old", part: "window", build: "A new website, designed from zero and fast on a phone." },
  { id: "sell-online", label: "We want to sell online", part: "awning", build: "A Shopify store with payments and delivery set up." },
  { id: "whatsapp-orders", label: "Orders arrive by WhatsApp and get lost", part: "wheel", build: "An order system that turns messages into one list your team works from." },
  { id: "stock", label: "Stock is never right", part: "beam", build: "The stock lane of an ERP, tied to sales and purchasing." },
  { id: "spreadsheets", label: "Everything lives in spreadsheets", part: "wheel", build: "A tool that replaces the spreadsheets you fight with." },
  { id: "type-twice", label: "We type things twice", part: "beam", build: "One system where a thing is typed once and shows where it is needed." },
  { id: "numbers", label: "We cannot see our numbers", part: "bars", build: "Clear reports from the records you already make." },
  { id: "app", label: "We need an app built", part: "wheel", build: "Your app, shown to you working early and built on from there." },
  { id: "too-much-work", label: "We have too much work (agency)", part: "wheel", build: "Our developers on your projects, under your name." },
];

export const track = {
  title: "Build your track",
  intro: "Answer two questions and get a plan in one minute. Nothing is stored.",
  q1: "What do you run?",
  q2: "What slows you down?",
  q2hint: "Choose up to four.",
  full: "That is four. Take one off to add another.",
  emptyTable: "Your track is empty. Choose what you run and the first part drops in.",
  listTitle: "What we would build, in this order",
  emptyList: "Your plan grows here as you choose.",
  fields: {
    name: "Your name",
    company: "Company",
    line: "One line about your plan",
  },
  whatsapp: "Send on WhatsApp",
  email: "Send by email",
  copy: "Copy my plan",
  copied: "Copied. Paste it into a message to us.",
  copyFailed: "Copying is blocked here. Select the text below and copy it.",
  subject: "Our track plan",
  noscript: "JavaScript is off, so the picture of your track cannot be drawn. Tick your answers and fill in the lines below.",
};
