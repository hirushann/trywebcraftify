// Our own products. While this list is empty, "Products" is not in the menu.
// See CONTENT.md for an example.

export type Product = {
  name: string;
  /** One line that says what it is. */
  line: string;
  /** Who it is for. */
  audience: string;
  /** 3 to 5 points. */
  does: string[];
  /** Price text, or null to leave it out. */
  price: string | null;
  link: string;
  picture: { src: string; alt: string; width: number; height: number };
};

export const products: Product[] = [];
