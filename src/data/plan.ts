// Get your plan: all questions, parts and advice.
// No prices, no times, no promises.

export type PartId = "marketing" | "website" | "shop" | "software" | "erp" | "reports";

export type Part = {
  /** Name of the service behind this part. */
  name: string;
  /** Why it sits at this place in the order. */
  why: string;
  /** Build order: the lowest number is built first. */
  order: number;
};

export const parts: Record<PartId, Part> = {
  website: { name: "Website", why: "People need a good place to arrive.", order: 1 },
  shop: { name: "Online shop", why: "Then they need an easy way to buy.", order: 2 },
  software: { name: "Custom software", why: "It takes the heavy work off your hands.", order: 3 },
  erp: { name: "ERP", why: "It keeps your records agreeing with each other.", order: 4 },
  reports: { name: "Reports", why: "Worth the most once your records are in one place.", order: 5 },
  marketing: { name: "Marketing", why: "Bring more people in once they have somewhere good to land.", order: 6 },
};

export type Business = {
  id: string;
  label: string;
  /** The part this kind of business usually starts with. */
  part: PartId;
  start: string;
};

export const businesses: Business[] = [
  { id: "shop", label: "A shop", part: "shop", start: "An online shop beside your counter." },
  { id: "restaurant", label: "A restaurant or café", part: "website", start: "A website with your menu, your hours and how to order." },
  { id: "salon", label: "A salon", part: "software", start: "Online booking, so customers pick a free time themselves." },
  { id: "clinic", label: "A clinic", part: "software", start: "A booking system, so patients choose a time themselves." },
  { id: "hotel", label: "A hotel or guesthouse", part: "website", start: "A website with your rooms, your photos and a way to ask for a date." },
  { id: "service", label: "A service business", part: "website", start: "A website that explains your service and takes requests." },
  { id: "school", label: "A school or institute", part: "website", start: "A website for courses, news and enquiries." },
  { id: "factory", label: "A factory or distributor", part: "erp", start: "One system for stock, sales and purchasing." },
  { id: "startup", label: "A startup", part: "software", start: "The first version of your product." },
  { id: "agency", label: "An agency", part: "software", start: "Developers who build under your name." },
];

export type Problem = {
  id: string;
  label: string;
  part: PartId;
  build: string;
};

export const MAX_PROBLEMS = 4;

export const problems: Problem[] = [
  { id: "nobody-finds", label: "Nobody finds us", part: "marketing", build: "SEO, ads and social media that point people to you." },
  { id: "quiet-social", label: "Our social media is quiet", part: "marketing", build: "Social media management: posts planned, made and published for you." },
  { id: "old-website", label: "Our website is old", part: "website", build: "A new website, designed from zero and fast on a phone." },
  { id: "sell-online", label: "We want to sell online", part: "shop", build: "A Shopify store with payments and delivery set up." },
  { id: "whatsapp-orders", label: "Orders arrive by WhatsApp and get lost", part: "software", build: "An order system that turns messages into one list your team works from." },
  { id: "stock", label: "Stock is never right", part: "erp", build: "Stock in one ERP system, tied to sales and purchasing." },
  { id: "spreadsheets", label: "Everything lives in spreadsheets", part: "software", build: "A tool that replaces the spreadsheets you fight with." },
  { id: "type-twice", label: "We type things twice", part: "erp", build: "One system where a thing is typed once and shows where it is needed." },
  { id: "numbers", label: "We cannot see our numbers", part: "reports", build: "Clear reports from the records you already make." },
  { id: "app", label: "We need an app built", part: "software", build: "Your app, shown to you working early and built on from there." },
  { id: "too-much-work", label: "We have too much work (agency)", part: "software", build: "Our developers on your projects, under your name." },
];

/** Two more questions. The answers go into the plan and the message as they are. */
export const today = ["Nothing yet", "A website", "An online shop", "Spreadsheets", "A system we have outgrown"];
export const timing = ["As soon as possible", "In the next few months", "No date yet"];

export const plan = {
  title: "Get your plan",
  intro: "Five short questions, one at a time. Your plan writes itself while you answer. Nothing is stored until you send it.",
  /** "Question 2 of 5" */
  count: (n: number, of: number) => `Question ${n} of ${of}`,
  q1: "What do you run?",
  q2: "What slows you down?",
  q2hint: "Choose up to four",
  full: "That is four. Take one off to add another.",
  q3: "What do you have today?",
  q4: "When would you like to start?",
  q5: "Who are we writing this for?",
  q5hint: "Leave empty what you do not want to say.",
  /** The last question is a sentence with three gaps. */
  sentence: { a: "My name is", b: "and I run", c: "One more thing you should know:" },
  next: "Next",
  skip: "Skip",
  back: "Back",
  see: "See my plan",
  ready: "Your plan is ready.",
  readyText: "Read it over, then send it to us. It opens in WhatsApp or in your mail program, so you see every word before it goes.",
  change: "Change an answer",
  paper: "Your project plan",
  listTitle: "What we would build, in this order",
  empty: "Choose what you run, or what slows you down. The plan writes itself here.",
  todayLabel: "Today",
  timingLabel: "Start",
  noteLabel: "Note",
  fields: {
    name: "Your name",
    company: "Company",
    line: "One line about your plan",
  },
  optional: "optional",
  whatsapp: "Send on WhatsApp",
  email: "Send by email",
  /** The third way to send: from the page itself, straight to us. Only this way keeps anything. */
  here: {
    title: "Or leave it here, and we get back to you.",
    field: "Your email or WhatsApp number",
    button: "Send my plan",
    busy: "Sending",
    sent: (to: string) => `Your plan is with us. We answer you at ${to}.`,
    bad: "Write an email address or a phone number, so we can answer you.",
    failed: "That did not go through. Please use WhatsApp or email above.",
    tooMany: "Too many plans were sent from here just now. Please use WhatsApp or email above.",
    kept: "We keep the plan and this address or number, so we can answer you.",
    privacy: "How we handle it",
  },
  copy: "Copy my plan",
  copied: "Copied. Paste it into a message to us.",
  copyFailed: "Copying is blocked here. Select the text below and copy it.",
  chooseFirst: "Choose what you run or what slows you down first.",
  subject: "Our project plan",
  noscript: "JavaScript is off, so the plan cannot write itself. Tick your answers, fill in the lines and send them by email.",
};
