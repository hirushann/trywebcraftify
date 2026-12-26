"use client";

import { useEffect, useRef } from "react";
import { BallShape } from "./Ball";
import styles from "./Rails.module.css";

/*
  One rail through the whole page, and one ball on it that follows the scroll.
  Sections say where the rail goes:
    data-rail="left" | "right"  it runs down that side (crossing over at the top if it has to)
    data-rail="stops"           it runs across, past every [data-stop] in the section
    data-rail="drop"            it ends above [data-rail-target] and the ball falls in
  Round things roll, straight things carry.
*/

type Point = { x: number; y: number; l: number };

export default function Rails() {
  const root = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const ball = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = root.current!;
    const art = svg.current!;
    const orb = ball.current!;
    const main = box.parentElement!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let points: Point[] = [];
    let origin = 0;
    let target: HTMLElement | null = null;
    let at = 0;
    let frame = 0;
    let last = 0;
    let buildFrame = 0;
    let caught = false;
    let radius = 15;

    const lengthAt = (y: number) => {
      let a = 0;
      let b = points.length - 1;
      if (y <= points[0].y) return 0;
      if (y >= points[b].y) return points[b].l;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (points[m].y > y) b = m;
        else a = m;
      }
      const p = points[a];
      const q = points[b];
      return p.l + ((y - p.y) / (q.y - p.y || 1)) * (q.l - p.l);
    };

    const pointAt = (l: number) => {
      let a = 0;
      let b = points.length - 1;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (points[m].l > l) b = m;
        else a = m;
      }
      const p = points[a];
      const q = points[b];
      const t = Math.min(1, Math.max(0, (l - p.l) / (q.l - p.l || 1)));
      return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, dx: q.x - p.x, dy: q.y - p.y };
    };

    const goal = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - vh;
      const near = Math.min(1, Math.max(0, (y - (max - vh * 0.7)) / (vh * 0.7)));
      const mainTop = main.getBoundingClientRect().top + y;
      return lengthAt(y + vh * (0.6 + 0.36 * near) - mainTop - origin);
    };

    const draw = () => {
      const p = pointAt(at);
      const flat = Math.abs(p.dx) / (Math.hypot(p.dx, p.dy) || 1);
      const turn = (at / radius) * (180 / Math.PI) * (p.dx < -0.5 ? -1 : 1);
      orb.style.transform = `translate3d(${p.x - radius}px, ${p.y - radius - flat * radius * 0.55}px, 0)`;
      (orb.firstElementChild as SVGElement).style.transform = `rotate(${turn % 360}deg)`;
      const end = points[points.length - 1].l;
      const inside = !!target && at > end - 6;
      if (inside !== caught) {
        if (inside) {
          target!.classList.remove("squash");
          void target!.offsetWidth;
          target!.classList.add("squash");
        }
        caught = inside;
      }
      const mainTop = main.getBoundingClientRect().top;
      orb.style.visibility = !inside && mainTop + origin + points[0].y < window.innerHeight ? "visible" : "hidden";
    };

    const step = (now: number) => {
      frame = 0;
      if (points.length < 2) return;
      const to = goal();
      const dt = Math.min(50, last ? now - last : 16);
      last = now;
      at += (to - at) * (1 - Math.exp(-dt / 150));
      if (Math.abs(to - at) < 0.6) at = to;
      draw();
      if (at !== to) frame = requestAnimationFrame(step);
      else last = 0;
    };
    const wake = () => {
      if (!still) frame ||= requestAnimationFrame(step);
    };

    const build = () => {
      buildFrame = 0;
      const sections = [...main.querySelectorAll<HTMLElement>("[data-rail]")];
      if (!sections.length) {
        art.innerHTML = "";
        points = [];
        orb.style.visibility = "hidden";
        return;
      }
      const mainRect = main.getBoundingClientRect();
      const W = main.clientWidth;
      const gutter = probe.current!.offsetWidth;
      const phone = W <= 760;
      radius = phone ? 11 : 16;
      orb.style.width = orb.style.height = `${radius * 2}px`;
      origin = sections[0].getBoundingClientRect().top - mainRect.top;
      const height = main.offsetHeight - origin;
      box.style.top = `${origin}px`;
      box.style.height = `${height}px`;
      art.setAttribute("width", String(W));
      art.setAttribute("height", String(height));

      const xOf = (side: string) => (side === "right" ? W - gutter / 2 : gutter / 2);
      const R = phone ? 22 : 46;
      const drop = phone ? 30 : 56;
      let side = "";
      const pieces: { d: string; dark: boolean; plain: boolean }[] = [];
      const extras: string[] = [];
      let fall = "";
      target = null;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const top = rect.top - mainRect.top - origin;
        const bottom = top + rect.height;
        const mode = section.dataset.rail!;
        const dark = section.dataset.tone === "dark";
        const plain = section.dataset.bg === "#ffffff";
        const rail = dark ? "#fff" : "#1e356a";
        side ||= mode === "right" ? "right" : "left";
        const xa = xOf(side);
        let d = `M${xa} ${top}`;
        // at the very top of a page the rail begins under the header, clear of the logo
        const clear = (document.querySelector("header")?.offsetHeight ?? 0) + 14 - origin - mainRect.top - window.scrollY;
        if (!pieces.length && top < clear) {
          d = `M${xa} ${clear}`;
          extras.push(`<circle cx="${xa}" cy="${clear}" r="${phone ? 6 : 9}" fill="${rail}"/>`);
        }

        if (mode === "drop") {
          target = section.querySelector<HTMLElement>("[data-rail-target]");
          if (target) {
            const t = target.getBoundingClientRect();
            const bx = t.left + t.width / 2 - mainRect.left;
            const by = t.top - mainRect.top - origin;
            const dir = Math.sign(bx - xa) || 1;
            const y = by - (phone ? 44 : 70);
            const slope = phone ? 16 : 34;
            d += ` L${xa} ${y - slope - R} Q${xa} ${y - slope} ${xa + dir * R} ${y - slope + 4} L${bx} ${y}`;
            fall = `M${bx} ${y} L${bx} ${by + 8}`;
            extras.push(`<circle cx="${bx}" cy="${y}" r="${phone ? 6 : 9}" fill="${rail}"/>`);
          }
        } else if (mode === "stops") {
          const holder = section.querySelector<HTMLElement>("[data-stops]");
          const stops = [...section.querySelectorAll<HTMLElement>("[data-stop]")];
          if (holder && !phone && W > 900) {
            const next = side === "left" ? "right" : "left";
            const xb = xOf(next);
            const dir = Math.sign(xb - xa);
            const h = holder.getBoundingClientRect();
            const y = h.top - mainRect.top - origin + 34;
            const slope = 62;
            d += ` L${xa} ${y - R} Q${xa} ${y} ${xa + dir * R} ${y} L${xb - dir * R} ${y + slope} Q${xb} ${y + slope} ${xb} ${y + slope + R} L${xb} ${bottom}`;
            const from = xa + dir * R;
            const span = xb - dir * R - from;
            for (const s of stops) {
              const r = s.getBoundingClientRect();
              const cx = r.left - mainRect.left + 22;
              const cy = y + slope * ((cx - from) / span);
              extras.push(
                `<path d="M${cx} ${cy} V${r.top - mainRect.top - origin - 8}" stroke="${rail}" stroke-width="6" stroke-linecap="round"/>`,
                `<circle cx="${cx}" cy="${cy}" r="16" fill="#9db9ff"/>`,
              );
            }
            side = next;
          } else {
            d += ` L${xa} ${bottom}`;
            for (const s of stops) {
              const r = s.getBoundingClientRect();
              const cy = r.top - mainRect.top - origin + 18;
              extras.push(`<circle cx="${xa}" cy="${cy}" r="${phone ? 9 : 16}" fill="#9db9ff"/>`);
            }
          }
        } else if (mode !== side) {
          const xb = xOf(mode);
          const dir = Math.sign(xb - xa);
          const y = top + 6;
          const y1 = y + R * 0.7;
          const y2 = y1 + drop;
          d += ` L${xa} ${y} Q${xa} ${y1} ${xa + dir * R} ${y1} L${xb - dir * R} ${y2} Q${xb} ${y2} ${xb} ${y2 + R * 0.7} L${xb} ${bottom}`;
          side = mode;
        } else {
          d += ` L${xa} ${bottom}`;
        }
        pieces.push({ d, dark, plain });
      }

      const wide = phone ? { bed: 20, gap: 5, rail: 11 } : { bed: 30, gap: 10, rail: 18 };
      const dash = phone ? "4 12" : "7 18";
      art.innerHTML =
        `<defs><mask id="railGap" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${height}">` +
        `<rect width="${W}" height="${height}" fill="#fff"/>` +
        pieces.map((p) => `<path d="${p.d}" fill="none" stroke="#000" stroke-width="${wide.gap}"/>`).join("") +
        `</mask></defs>` +
        pieces
          .map(
            (p) =>
              `<path d="${p.d}" fill="none" stroke="${p.dark ? "#9db9ff" : p.plain ? "#c4d6ff" : "#fff"}" stroke-width="${wide.bed}" stroke-dasharray="${dash}"/>` +
              `<path data-run d="${p.d}" fill="none" stroke="${p.dark ? "#fff" : "#1e356a"}" stroke-width="${wide.rail}" stroke-linejoin="round" mask="url(#railGap)"/>`,
          )
          .join("") +
        extras.join("") +
        (fall ? `<path data-run d="${fall}" fill="none" stroke="none"/>` : "");

      points = [];
      let total = 0;
      art.querySelectorAll<SVGPathElement>("path[data-run]").forEach((path) => {
        const length = path.getTotalLength();
        const n = Math.max(1, Math.ceil(length / 7));
        for (let i = 0; i <= n; i++) {
          const q = path.getPointAtLength((length * i) / n);
          const prev = points[points.length - 1];
          if (prev) total += Math.hypot(q.x - prev.x, q.y - prev.y);
          // the scroll looks the ball up by height, so height never goes back up
          points.push({ x: q.x, y: prev ? Math.max(prev.y, q.y) : q.y, l: total });
        }
      });
      if (still || points.length < 2) {
        orb.style.visibility = "hidden";
        return;
      }
      at = goal();
      draw();
    };

    const rebuild = () => {
      buildFrame ||= requestAnimationFrame(build);
    };
    const watcher = new ResizeObserver(rebuild);
    watcher.observe(main);
    document.fonts.ready.then(rebuild);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      watcher.disconnect();
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(buildFrame);
    };
  }, []);

  return (
    <div ref={root} className={styles.rails} aria-hidden="true">
      <div ref={probe} className={styles.probe} />
      <svg ref={svg} />
      <div ref={ball} className={styles.ball}>
        <svg viewBox="-20 -20 40 40">
          <BallShape />
        </svg>
      </div>
    </div>
  );
}
