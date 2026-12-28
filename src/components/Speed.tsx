"use client";

import { useEffect, useState } from "react";
import { home } from "@/data/site";

const words = home.proof.speed;
/** Above this many seconds the figure is left out: then it says more about the connection than about the page. */
const SLOWEST = 3;

/** How long this page took to be ready, measured in the visitor's own browser. Until it is known, a plain title stands there. */
export default function Speed() {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    const read = () => {
      const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      const end = nav?.domContentLoadedEventEnd;
      if (end && end / 1000 <= SLOWEST) setSeconds(Math.max(0.1, Math.round(end / 100) / 10));
    };
    if (document.readyState === "complete") {
      const id = requestAnimationFrame(read);
      return () => cancelAnimationFrame(id);
    }
    window.addEventListener("load", read, { once: true });
    return () => window.removeEventListener("load", read);
  }, []);

  return (
    <>
      <h3 aria-live="polite">
        {seconds === null ? (
          words.title
        ) : (
          <>
            {words.before} <b>{seconds.toFixed(1)} s</b> {words.after}
          </>
        )}
      </h3>
      <p>
        {seconds !== null && `${words.measured} `}
        {words.text}
      </p>
    </>
  );
}
