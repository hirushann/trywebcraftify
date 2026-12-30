# How to add your content

Every word you will want to change is in `src/data/`. Change a file, save it, then check it on your computer:

```bash
npm run dev
```

Open http://localhost:3000.

## 1. Contact details

File: `src/data/site.ts`, the part called `contact`.

`null` means "we do not have this". Anything that is `null` is hidden on the site.

Example (these are made-up values, use your own):

```ts
export const contact: Contact = {
  email: "hello@example.com",
  whatsapp: "94770000000", // country code and number, digits only
  phone: "+94 77 000 0000",
  address: "1 Example Street, Colombo",
  linkedin: "https://www.linkedin.com/company/example",
  facebook: null,
  instagram: null,
};
```

As soon as `email` or `whatsapp` has a value:

- "Copy my plan" in Get your plan becomes "Send by email" and "Send on WhatsApp".
- The buttons "WhatsApp us" and "Email us" appear on Home, in the menu and on the service pages.

## 2. A product

File: `src/data/products.ts`. Put your picture in `public/wc/` first.

```ts
export const products: Product[] = [
  {
    name: "Example Till",
    line: "A simple point of sale for small shops.",
    audience: "Shop owners",
    does: ["Sells at the counter", "Keeps stock", "Prints a receipt"], // 3 to 5 points
    price: null, // or a text such as "Ask us"
    link: "https://example.com",
    picture: { src: "/wc/example-till.webp", alt: "The till screen with a sale.", width: 1600, height: 900 },
  },
];
```

`width` and `height` are the real size of the picture in pixels.

When the list has something in it, "Products" appears in the menu, in the footer and on Home (after "Who we work with").

## 3. A project

File: `src/data/work.ts`, the list called `projects`. Put your pictures in `public/wc/` first.

```ts
const projects: Project[] = [
  {
    slug: "example-shop", // used in the address: /work/#example-shop
    name: "Example shop",
    client: "Example Traders",
    kind: "Shopify", // software, ERP, website, Shopify or marketing
    problem: "Orders came in by message and were written down by hand.",
    built: "A Shopify store with delivery and payments.",
    result: null, // only write a result you can prove
    pictures: [{ src: "/wc/example-shop.webp", alt: "The front page of the store.", width: 1600, height: 900 }],
    link: "https://example.com",
  },
];
```

When the list has something in it, "Work" appears in the menu, in the footer and on Home (after "Who we work with").

The two entries marked `dummy: true` are for testing. They show on your computer with `npm run dev` and are never part of the built site. You can delete them.

## 4. Other words

| What | File |
|---|---|
| Home page: opening, the line of five stops, "True or not?", how we work, the sample of our work, which one do I need, honest answers | `home` in `src/data/site.ts` |
| "Built around your kind of business": what goes wrong, what we build first and the advice, per kind of business | `src/data/audiences.ts` |
| The kinds of business themselves (a shop, a clinic, ...) | `businesses` in `src/data/plan.ts` |
| The service pages (including Social media and Agencies) | `src/data/services.ts` |
| The questions and advice of Get your plan | `src/data/plan.ts` |
| The working demo "One order, every department": items, prices, stock | the top of `src/components/OrderDemo.tsx` |
| The six example screens | `src/components/ServiceScreen.tsx` |

To add a kind of business, add one line to `businesses` in `src/data/plan.ts` and one entry with the same `id` to `src/data/audiences.ts`. It then shows in the opening of Home, in the picker and as an answer to the first question of Get your plan.

Three places are empty on purpose and stay hidden until you fill them:

- **Who you are**: `about` under `proof` in `src/data/site.ts`. Give it a title and one or more paragraphs, for example `{ title: "Who we are", text: ["..."] }`. Write only what is true.
- **A price to start from**: `from` of a kind of business in `src/data/audiences.ts`, for example `"From Rs ..."`. Only a price you really offer.
- **Projects**: section 3. Until then Home shows "The first sample of our work is this page."

"True or not?" is a quiz: each sentence in `know.items` has `answer: true` or `false` and a `why`. Keep every `why` true and free of numbers you cannot prove.

Everything in the demo and on the example screens is example data. Keep the words "example" on them, and do not put a real client there.

## The admin

Quotations, projects, invoices, payments, tasks and the plans that visitors send are not in these files. They live in the private admin at `/admin/` and are kept in a MySQL database on the server. See `DEPLOY.md`, "The admin".

- The words of the send box under "Your plan is ready" are in `src/data/plan.ts`, under `here`.
- What the Privacy page says about a sent plan is in `src/app/privacy/page.tsx`. It promises that you delete a plan when the visitor asks; the Delete button is on the plan's page in the admin.
- What a new quotation starts with is in `admin/texts.mjs`, under `starter`.
- A project starts from an accepted quotation (the button "Start the project" on the quotation's page) or on its own under Projects. A quotation can be put on a project later, from either page. Tasks are added on the project's page, each with its own deadline.

## 5. Putting it online

The steps are in `DEPLOY.md`: Part A for CloudPanel (Node.js app on port 3011), Part B for Cloudflare.

## 6. Search engines

The site is open for search engines: `LIVE = true` in `src/data/site.ts`. Every build makes `sitemap.xml`, and `robots.txt` points to it.

| What | Where |
|---|---|
| Title and description of a service page | `meta` of that service in `src/data/services.ts` |
| The longer text of a service page | `fits` and `about` of that service in `src/data/services.ts` |
| Title and description of Home | `home.meta` in `src/data/site.ts` |
| The company description used in structured data and in `llms.txt` | `description` in `src/data/site.ts` |
| The questions and answers on Home ("Honest answers") | `home.faq` in `src/data/site.ts` |
| Where you work and in which language, for structured data | `reach` in `src/data/site.ts` |
| Which pages are in the sitemap | `pages` in `src/data/site.ts` |

- Keep a title under about 60 characters and a description under about 160.
- Products and Work stay out of Google and out of the sitemap while their lists are empty. They join by themselves when you add the first one.
- To close the site again, set `LIVE = false`. Every page then says "noindex" and the sitemap is removed.
- After the site is online: open https://trywebcraftify.com/robots.txt and https://trywebcraftify.com/sitemap.xml to check them, add the site in Google Search Console and submit `sitemap.xml` there.
- AI assistants (ChatGPT, Perplexity, Google's AI answers) read the same pages as Google. What helps them is the same as what helps people: a clear sentence that says what you do, short answers to real questions, and facts that agree everywhere. "Honest answers" on Home is written for that, so keep every answer true on its own.
- Every build also makes `llms.txt`, a short summary for AI assistants that read it. Google does not use it. It is made from the texts above, so you never edit it by hand.
- "Last updated" in the footer and the dates in the sitemap are the date of the last change to the site. They set themselves.
- Nobody can put a site in first place by code alone. What you can add from outside: a Google Business Profile, your LinkedIn, Facebook and Instagram pages (section 1), real projects (section 3), reviews from real customers, and links from other sites.
- Email and WhatsApp are filled in. Phone, address, LinkedIn, Facebook and Instagram are still empty and stay hidden until you add them (section 1).
- Still to do by you: check that the text in `src/app/privacy/page.tsx` is true for your server.

## 7. Pictures

The site has two photos: the skyline of Colombo (opening of Home) and a warehouse (Home, Agencies and the example website). Both are free photos from Unsplash. They do not show our office, our team or a client, so never write that they do.

The originals are in `scripts/photos/` (`colombo.jpg` and `warehouse.jpg`, 2400 px wide). The site uses lighter copies in `public/wc/`: `colombo-960.webp`, `colombo-1600.webp`, `colombo-2400.webp`, and the same for `warehouse`. The logo has lighter copies too (`logo-340.webp` and so on).

When you replace a photo or the logo, keep the same file name, then run:

```bash
npm run images
```

It makes the lighter copies again. Then build and put the site online.

`public/wc/og.jpg` is the picture that shows when somebody shares a link (1200 x 630). The page icon is `src/app/icon.svg`.

## 8. The look

Colours, fonts and shared styles are at the top of `src/app/globals.css`. Orange is for main buttons, the open service and small marks only.
