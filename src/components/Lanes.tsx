"use client";

import { useEffect, useRef, useState } from "react";
import { BallShape } from "./Ball";
import { departments } from "@/data/site";
import { reducedMotion } from "@/lib/scroll";
import styles from "./Service.module.css";

const colour = (c: string) => `var(--${c})`;

/** Five lanes, five balls. Point at one and it stops, and all the others stop with it. */
export default function Lanes() {
  const [held, setHeld] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const stopped = held ?? pinned;
  const stop = useRef(false);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    stop.current = stopped !== null;
  }, [stopped]);

  useEffect(() => {
    const el = svg.current!;
    const group = el.querySelector<SVGGElement>("[data-load]")!;
    const balls = [...el.querySelectorAll<SVGGElement>("[data-ball]")];
    let frame = 0;
    let last = 0;
    // on a phone, show a shorter stretch of the lanes so the balls stay big enough to see
    const narrow = window.matchMedia("(max-width: 760px)").matches;
    const length = narrow ? 520 : 1000;
    el.setAttribute("viewBox", `0 0 ${length} 440`);
    let x = narrow ? 260 : 220;
    const put = () => {
      group.setAttribute("transform", `translate(${x} 0)`);
      balls.forEach((b) => b.setAttribute("transform", `rotate(${(x / 30) * 57.3})`));
    };
    put();
    if (reducedMotion()) return;
    const step = (now: number) => {
      const dt = Math.min(50, last ? now - last : 16);
      last = now;
      if (!stop.current) {
        x += dt * 0.12;
        if (x > length + 100) x = -100;
        put();
      }
      frame = requestAnimationFrame(step);
    };
    const see = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e.isIntersecting) frame = requestAnimationFrame(step);
    });
    see.observe(el);
    return () => {
      see.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={styles.lanes}>
      <svg ref={svg} viewBox="0 0 1000 440" aria-hidden="true">
        {departments.map((d, i) => {
          const y = 80 + i * 74;
          return (
            <g key={d.name} onPointerEnter={() => setHeld(i)} onPointerLeave={() => setHeld(null)}>
              <rect x="0" y={y - 36} width="1000" height="72" fill="transparent" />
              <path d={`M0 ${y + 26} H1000`} stroke="#fff" strokeWidth="18" strokeDasharray="8 34" />
              <path d={`M0 ${y + 19} H1000 M0 ${y + 33} H1000`} stroke="var(--navy)" strokeWidth="5" />
            </g>
          );
        })}
        <g data-load style={{ pointerEvents: "none" }}>
          {/* the beam rides behind the balls, with one arm to each */}
          <rect x="-84" y="42" width="22" height="370" rx="11" fill="var(--orange)" />
          {departments.map((d, i) => (
            <rect key={d.name} x="-70" y={73 + i * 74} width="70" height="14" fill="var(--orange)" />
          ))}
          {departments.map((d, i) => (
            <g key={d.name} transform={`translate(0 ${80 + i * 74})`}>
              <g data-ball>
                <g transform="scale(1.5)">
                  <BallShape colour={colour(d.colour)} />
                </g>
              </g>
              <circle r="34" fill="none" stroke="#fff" strokeWidth={stopped === i ? 10 : 6} />
            </g>
          ))}
        </g>
      </svg>
      <div className={styles.laneButtons} role="group" aria-label="Stop one department">
        {departments.map((d, i) => (
          <button
            key={d.name}
            type="button"
            data-colour={d.colour}
            aria-pressed={pinned === i}
            onClick={() => setPinned((p) => (p === i ? null : i))}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(i)}
            onPointerLeave={() => setHeld(null)}
            onFocus={(e) => e.target.matches(":focus-visible") && setHeld(i)}
            onBlur={() => setHeld(null)}
          >
            {d.name}
          </button>
        ))}
      </div>
      <p className={styles.verdict} role="status">
        {stopped === null ? "Point at a lane, or press its name." : "That is what happens when one department is not connected."}
      </p>
    </div>
  );
}
