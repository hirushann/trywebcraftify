// Our projects. While this list is empty, "Work" is not in the menu.
// See CONTENT.md for an example.

export type Project = {
  /** Short address part, letters and dashes: /work/#my-project */
  slug: string;
  name: string;
  client: string;
  kind: "software" | "ERP" | "website" | "Shopify" | "marketing";
  problem: string;
  built: string;
  result: string | null;
  colour: "ice" | "peach" | "honey" | "mint" | "blue";
  pictures: { src: string; alt: string; width: number; height: number }[];
  /** Live address of the project, or null. */
  link: string | null;
  /** Test entries. They only show in development, never in the build. */
  dummy?: boolean;
};

const projects: Project[] = [];

const dummies: Project[] =
  process.env.NODE_ENV === "development"
    ? [
        {
          dummy: true,
          slug: "dummy-counter",
          name: "Dummy: counter and stock",
          client: "Dummy client",
          kind: "ERP",
          problem: "Test text. The counter, the store room and the books each had their own numbers, and nobody knew which one to trust at the end of the day.",
          built: "Test text. One system with a sales lane, a stock lane and a finance lane, with roles for counter staff and the owner.",
          result: "Test text. One set of numbers.",
          colour: "blue",
          pictures: [
            { src: "/wc/still-erp.webp", alt: "Test picture: five balls on one beam.", width: 1920, height: 1080 },
            { src: "/wc/still-reports.webp", alt: "Test picture: rising bars.", width: 1920, height: 1080 },
          ],
          link: "https://example.com",
        },
        {
          dummy: true,
          slug: "dummy-shop",
          name: "Dummy: a shop with a very long project name that wraps",
          client: "Dummy client two",
          kind: "Shopify",
          problem: "Test text. Orders arrived in messages and were copied by hand.",
          built: "Test text. A Shopify store with its own theme, product import, payments and delivery.",
          result: null,
          colour: "peach",
          pictures: [{ src: "/wc/still-shop.webp", alt: "Test picture: a shop with an awning.", width: 1920, height: 1080 }],
          link: null,
        },
      ]
    : [];

export const work: Project[] = [...projects, ...dummies].filter(
  (p) => !p.dummy || process.env.NODE_ENV === "development",
);
