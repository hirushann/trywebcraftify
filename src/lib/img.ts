// Lighter copies of the pictures, so a phone does not download the size a large screen needs.
// The files sit in public/wc: colombo-960.webp, colombo-1600.webp, logo-340.webp, and so on. See scripts/images.mjs.

/** A photo: 960, 1600 and 2400 wide. `name` is "colombo" or "warehouse". */
export const photoSet = (name: "colombo" | "warehouse") => [960, 1600, 2400].map((w) => `/wc/${name}-${w}.webp ${w}w`).join(", ");
export const photoSrc = (name: "colombo" | "warehouse", width: 960 | 1600 | 2400 = 1600) => `/wc/${name}-${width}.webp`;

/** The logo: 340, 520 and the full 862 wide. */
export const logoSet = (src: string) =>
  [...[340, 520].map((w) => `${src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`), `${src} 862w`].join(", ");
