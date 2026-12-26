"use client";

import { useEffect, useRef, useState } from "react";
import Ball from "./Ball";
import { departments, stations } from "@/data/site";
import { getLenis, reducedMotion, rollTo } from "@/lib/scroll";
import { createTicks } from "@/lib/ticks";
import type { Track } from "@/lib/track";
import { posterSizes, stillSet } from "@/lib/img";
import styles from "./Ride.module.css";

/** Where each station stands on the scroll, until the track has loaded and tells us. */
const FALLBACK = [
  { from: 0, to: 0.11, side: "left" },
  { from: 0.185, to: 0.305, side: "right" },
  { from: 0.335, to: 0.435, side: "right" },
  { from: 0.52, to: 0.64, side: "left" },
  { from: 0.665, to: 0.775, side: "right" },
  { from: 0.795, to: 0.895, side: "right" },
  { from: 0.945, to: 1, side: "left" },
];

/** Scroll progress each button of the bottom rail rolls to. */
const STOPS = [0, 0.262, 0.402, 0.585, 0.73, 0.865, 1];

/** The point of the ride that still-found.webp was taken at: the 3D starts there, so nothing jumps. */
const POSTER = 0.06;

export default function Ride() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bead = useRef<HTMLSpanElement>(null);
  const ticks = useRef<ReturnType<typeof createTicks> | null>(null);
  const [active, setActive] = useState(0);
  const [current, setCurrent] = useState(0);
  const [moved, setMoved] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const root = section.current!;
    const view = canvas.current!;
    const html = document.documentElement;
    if (reducedMotion() || html.classList.contains("nogl")) return;

    let track: Track | null = null;
    let dead = false;
    let cleanup = () => {};
    let spans = FALLBACK.map((s) => ({ from: s.from, to: s.to }));
    let progress = -1;
    let shownStation = 0;
    let visible = true;
    let intro = 0;
    let watch = 0;

    const apply = (p: number, fromScroll = true) => {
      if (p === progress) return;
      const before = progress;
      progress = p;
      track?.setProgress(p);
      if (fromScroll && before >= 0) ticks.current?.cross(before, p);
      const i = spans.findIndex((s) => p >= s.from && p <= s.to);
      if (i !== shownStation) {
        shownStation = i;
        setActive(i);
        if (i !== 0) setMoved(true);
      }
      // the little ball on the bottom rail rolls between the seven sleepers
      let k = STOPS.findIndex((s) => p <= s);
      if (k < 0) k = STOPS.length - 1;
      const a = STOPS[Math.max(0, k - 1)];
      const b = STOPS[k];
      const at = k === 0 ? 0 : k - 1 + (p - a) / (b - a);
      if (bead.current) {
        bead.current.style.setProperty("--at", String(at));
        bead.current.style.setProperty("--turn", `${at * 300}deg`);
      }
      setCurrent(Math.round(at));
    };

    // two frames later the first paint is done; only then fetch the 3D code
    const later = requestAnimationFrame(() =>
      requestAnimationFrame(async () => {
        // a device can know WebGL and still refuse it; then the pictures stay and no 3D code is fetched
        if (!document.createElement("canvas").getContext("webgl2")) {
          html.classList.add("nogl");
          return;
        }
        try {
          const [{ createTrack }, { gsap }, { ScrollTrigger }] = await Promise.all([
            import("@/lib/track"),
            import("gsap"),
            import("gsap/ScrollTrigger"),
          ]);
          if (dead) return;
          const mobile = window.innerWidth < 768;
          track = createTrack(view, { mobile });
          const s = track;
          spans = s.stations.map(({ from, to }) => ({ from, to }));
          root.querySelectorAll<HTMLElement>("[data-station]").forEach((el, i) => (el.dataset.side = s.stations[i].side));
          s.resize();
          if (window.scrollY <= 2) s.renderOnce(POSTER);
          view.dataset.ready = "true";

          gsap.registerPlugin(ScrollTrigger);
          const trigger = ScrollTrigger.create({
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              if (intro && window.scrollY > 2) stopIntro();
              if (!intro) apply(self.progress);
            },
          });

          // Before the first scroll the ball rolls round the bowl on its own.
          let started = 0;
          const roll = (now: number) => {
            started ||= now;
            // from the picture's frame it eases back into a slow swing between 0 and 0.045
            const t = now - started;
            if (visible) apply(0.0225 * (1 + Math.cos((t / 26000) * Math.PI * 2)) + (POSTER - 0.045) * Math.exp(-t / 2500), false);
            intro = requestAnimationFrame(roll);
          };
          const stopIntro = () => {
            cancelAnimationFrame(intro);
            intro = 0;
          };
          const firstScroll = () => {
            if (window.scrollY <= 2) return;
            stopIntro();
            apply(trigger.progress);
            window.removeEventListener("scroll", firstScroll);
          };
          if (window.scrollY <= 2) {
            intro = requestAnimationFrame(roll);
            window.addEventListener("scroll", firstScroll, { passive: true });
          } else apply(trigger.progress);

          // colour for the page around the canvas, and a smaller canvas when frames are slow
          let colour = "";
          let scale = 1;
          const size = () => {
            view.style.width = view.style.height = view.style.transform = "";
            if (scale < 1) {
              const { clientWidth: w, clientHeight: h } = view;
              view.style.width = `${w * scale}px`;
              view.style.height = `${h * scale}px`;
              view.style.transform = `scale(${1 / scale})`;
            }
            s.resize();
          };
          let slow = 0;
          let last = 0;
          const look = (now: number) => {
            const bg = s.background();
            if (bg !== colour) {
              colour = bg;
              root.style.setProperty("--ride-bg", bg);
              root.dataset.bg = bg;
              window.dispatchEvent(new Event("bgchange"));
            }
            slow = last && now - last > 26 && !document.hidden ? slow + 1 : 0;
            last = now;
            if (slow >= 60 && scale > 0.55) {
              slow = 0;
              scale *= 0.78;
              size();
            }
            watch = requestAnimationFrame(look);
          };

          const see = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            cancelAnimationFrame(watch);
            last = 0;
            if (visible) {
              s.start();
              watch = requestAnimationFrame(look);
            } else s.stop();
          });
          see.observe(root);

          let resizeFrame = 0;
          const resize = () => {
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(size);
          };
          const pointer = (e: PointerEvent) => {
            if (e.pointerType === "mouse")
              s.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
          };
          const lost = () => html.classList.add("nogl");
          window.addEventListener("resize", resize);
          window.addEventListener("pointermove", pointer, { passive: true });
          view.addEventListener("webglcontextlost", lost);

          cleanup = () => {
            stopIntro();
            cancelAnimationFrame(watch);
            cancelAnimationFrame(resizeFrame);
            see.disconnect();
            trigger.kill();
            window.removeEventListener("scroll", firstScroll);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", pointer);
            view.removeEventListener("webglcontextlost", lost);
            s.dispose();
          };
        } catch (error) {
          console.warn("The ride could not start, showing the pictures instead.", error);
          html.classList.add("nogl");
        }
      }),
    );

    return () => {
      dead = true;
      cancelAnimationFrame(later);
      cleanup();
    };
  }, []);

  useEffect(() => () => ticks.current?.close(), []);

  const goTo = (p: number, immediate = false) => {
    const root = section.current!;
    const y = root.offsetTop + p * (root.offsetHeight - window.innerHeight);
    if (immediate) window.scrollTo(0, y);
    else rollTo(y);
  };

  const own = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const watchRide = (e: React.MouseEvent) => {
    const lenis = getLenis();
    if (!lenis) return;
    own(e);
    const root = section.current!;
    lenis.scrollTo(root.offsetTop + root.offsetHeight - window.innerHeight, { duration: 30, easing: (t: number) => t });
  };

  const skip = (e: React.MouseEvent) => {
    own(e);
    const next = document.getElementById("build")!;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(next, { immediate: true });
    else next.scrollIntoView();
    next.focus({ preventScroll: true });
  };

  const toggleSound = () => {
    ticks.current ||= createTicks();
    ticks.current.set(!sound);
    setSound(!sound);
  };

  return (
    <section ref={section} id="ride" className={styles.ride} data-bg="#c4d6ff" aria-label="The ride: how a customer travels">
      <div className={styles.screen}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.poster} src="/wc/still-found.webp" srcSet={stillSet("/wc/still-found.webp")} sizes={posterSizes} alt="" width={1920} height={1080} fetchPriority="high" />
        <div className={styles.stage} data-final={active === stations.length - 1}>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        </div>

        {stations.map((s, i) => {
          const on = active === i;
          const tab = on ? undefined : -1;
          const Title = i === 0 ? "h1" : "h2";
          return (
            <article
              key={s.id}
              id={`station-${s.id}`}
              className={styles.station}
              data-station={s.id}
              data-side={FALLBACK[i].side}
              data-on={on}
              data-anim={on && moved}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.still} src={s.still} srcSet={stillSet(s.still)} sizes={i ? "(max-width: 1100px) 100vw, 1100px" : posterSizes} alt={s.alt} width={1920} height={1080} loading={i ? "lazy" : "eager"} />
              <div className={styles.text}>
                <Title className={i === 0 ? styles.opening : styles.title}>{s.title}</Title>
                <p>{s.text}</p>
                {s.id === "erp" && (
                  <ul className={styles.labels}>
                    {departments.map((d) => (
                      <li key={d.name} data-colour={d.colour}>
                        {d.name}
                      </li>
                    ))}
                  </ul>
                )}
                {s.id === "found" && (
                  <div className={styles.actions}>
                    <a href="#build" className="btn" tabIndex={tab}>
                      Build your track
                    </a>
                    <a href="#station-site" className="textLink" onClick={watchRide} tabIndex={tab}>
                      Watch the ride
                    </a>
                  </div>
                )}
                {s.id === "all" && (
                  <div className={styles.actions}>
                    <a href="#build" className="btn" tabIndex={tab}>
                      Build your track
                    </a>
                  </div>
                )}
              </div>
            </article>
          );
        })}

        <a href="#build" className={styles.skip} onClick={skip}>
          Skip the ride
        </a>
        <button type="button" className={styles.sound} onClick={toggleSound}>
          {sound ? "Sound off" : "Sound on"}
        </button>

        <nav className={styles.rail} aria-label="Stations of the ride">
          <ol>
            {stations.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goTo(STOPS[i])}
                  aria-current={current === i ? "step" : undefined}
                  aria-label={`${s.short}: ${s.title}`}
                >
                  <span aria-hidden="true">{s.short}</span>
                </button>
              </li>
            ))}
          </ol>
          <span ref={bead} className={styles.bead} aria-hidden="true">
            <Ball size={26} />
          </span>
        </nav>
      </div>
    </section>
  );
}
