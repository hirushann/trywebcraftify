import type Lenis from "lenis";

let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

/** Roll to a place on the page, with or without smooth scrolling. */
export function rollTo(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y });
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
