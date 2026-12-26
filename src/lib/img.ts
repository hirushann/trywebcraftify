// Lighter copies of the pictures, so a phone does not download the size a large screen needs.
// The files sit next to the originals in public/wc: name-960.webp, name-1400.webp, and so on.

const set = (src: string, widths: number[], full: number) =>
  [...widths.map((w) => `${src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`), `${src} ${full}w`].join(", ");

/** The stills of the ride: 960, 1400 and the full 1920 wide. */
export const stillSet = (src: string) => set(src, [960, 1400], 1920);

/** The logo: 340, 520 and the full 862 wide. */
export const logoSet = (src: string) => set(src, [340, 520], 862);

/** How wide the opening picture of the ride stands on the screen: it follows the height. */
export const posterSizes = "(max-aspect-ratio: 4/5) 91vh, (max-aspect-ratio: 13/10) 137vh, 178vh";
