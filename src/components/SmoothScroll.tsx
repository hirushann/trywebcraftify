"use client";

import { useEffect } from "react";
import { reducedMotion, setLenis } from "@/lib/scroll";

/** Lenis, driven by the GSAP ticker so ScrollTrigger and the scroll stay in step. */
export default function SmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return;
    let cancelled = false;
    let clean = () => {};
    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ anchors: true, autoRaf: false });
        const tick = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        setLenis(lenis);
        clean = () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          setLenis(null);
        };
      },
    );
    return () => {
      cancelled = true;
      clean();
    };
  }, []);
  return null;
}
