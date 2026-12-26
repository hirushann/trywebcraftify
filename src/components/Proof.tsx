"use client";

import { useEffect, useState } from "react";
import { home } from "@/data/site";
import styles from "./Home.module.css";

/** The load time of this very page, measured in the visitor's own browser. */
export default function Proof() {
  const [seconds, setSeconds] = useState<string | null>(null);

  useEffect(() => {
    let timer = 0;
    const read = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const ms = nav?.domContentLoadedEventEnd ?? 0;
      if (ms > 0 && ms <= 4000) setSeconds((ms / 1000).toFixed(1));
    };
    const later = () => (timer = window.setTimeout(read, 0));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      window.removeEventListener("load", later);
      clearTimeout(timer);
    };
  }, []);

  const { before, after, line } = home.proof;
  return (
    <section className={`section mint ${styles.proof}`} data-bg="#bdeedd" data-rail="left">
      <div className="wrap">
        {seconds ? (
          <>
            <h2 className={styles.proofTitle}>
              {before} <span className={styles.figure}>{seconds}</span> {after}
            </h2>
            <p className="lead">{line}</p>
          </>
        ) : (
          <h2 className={styles.proofTitle}>{line}</h2>
        )}
      </div>
    </section>
  );
}
