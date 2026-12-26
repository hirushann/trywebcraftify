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

- "Copy my plan" becomes "Send by email" and "Send on WhatsApp".
- The orange reminder strip goes away.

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

When the list has something in it, "Products" appears in the menu, in the footer and on Home.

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
    colour: "peach", // ice, peach, honey, mint or blue
    pictures: [{ src: "/wc/example-shop.webp", alt: "The front page of the store.", width: 1600, height: 900 }],
    link: "https://example.com",
  },
];
```

When the list has something in it, "Work" appears in the menu, in the footer and on Home.

The two entries marked `dummy: true` are for testing. They show on your computer with `npm run dev` and are never part of the built site. You can delete them.

## 4. Other words

| What | File |
|---|---|
| Home page, the seven stations of the ride | `src/data/site.ts` |
| The service pages (including Social media and Agencies) | `src/data/services.ts` |
| The questions and advice of Build your track | `src/data/track.ts` |

## 5. Putting it online

The steps are in `DEPLOY.md`: Part A for CloudPanel (Node.js app on port 3011), Part B for Cloudflare.

## 6. Going live on trywebcraftify.com

Do these when you are ready, not before.

1. Fill in your contact details (section 1).
2. In `src/data/site.ts`, change `LIVE = false` to `LIVE = true`. Pages can now be found by Google, and `sitemap.xml` is made.
3. Delete the file `public/_headers`. It is what tells search engines to stay away.
4. In `src/app/privacy/page.tsx`, check that the text is still true for your server.
5. Point trywebcraftify.com to the site, then build and put it online again (`DEPLOY.md`).
6. Open https://trywebcraftify.com/robots.txt and https://trywebcraftify.com/sitemap.xml to check them. Then add the site in Google Search Console.
