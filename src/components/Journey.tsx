"use client";

import { useEffect, useRef, useState } from "react";
import { home } from "@/data/site";
import { useVisit, type Stop } from "@/lib/visit";
import styles from "./Journey.module.css";

const words = home.journey;
const stops = words.stops as { id: Stop; name: string }[];

/**
 * The line under the header on Home: the five things to try, which one is in view, and which ones the visitor has tried.
 * On a phone it shows the stop in view and a link to the next one.
 */
export default function Journey() {
  const { done } = useVisit();
  const [at, setAt] = useState(0);
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parts = stops.map((s) => document.getElementById(s.id));
    let frame = 0;
    const read = () => {
      frame = 0;
      // the stop in view is the last one whose top has passed the upper third of the window
      const edge = window.innerHeight * 0.36;
      let now = 0;
      parts.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= edge) now = i;
      });
      setAt(now);
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (line.current) line.current.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  const next = stops[at + 1];

  return (
    <nav className={styles.bar} aria-label={words.label}>
      <div className={`wrap ${styles.in}`}>
        <ol>
          {stops.map((s, i) => {
            const tried = done.includes(s.id);
            return (
              <li key={s.id} className={[i === at ? styles.at : "", tried ? styles.done : ""].join(" ")}>
                <a href={`#${s.id}`} aria-current={i === at ? "step" : undefined}>
                  <span className={styles.mark} aria-hidden="true" />
                  {s.name}
                  {tried && <span className="sr"> (tried)</span>}
                </a>
              </li>
            );
          })}
        </ol>
        <p className={styles.count} aria-live="polite">
          {done.length === stops.length ? words.all : words.count(done.length, stops.length)}
        </p>
        {next && (
          <a className={styles.next} href={`#${next.id}`}>
            {words.next}: {next.name}
          </a>
        )}
      </div>
      <div className={styles.line} ref={line} />
    </nav>
  );
}
