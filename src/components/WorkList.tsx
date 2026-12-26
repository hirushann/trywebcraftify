"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/work";
import { getLenis } from "@/lib/scroll";
import styles from "./Work.module.css";

/** Projects as cards. Each one opens as a window you roll through, like the website on the ride. */
export default function WorkList({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const bead = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fromHash = () => setOpen(projects.find((p) => `#${p.slug}` === window.location.hash) ?? null);
    const first = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [projects]);

  useEffect(() => {
    const d = dialog.current!;
    if (open && !d.open) {
      d.showModal();
      body.current!.scrollTop = 0;
      getLenis()?.stop();
    } else if (!open && d.open) d.close();
  }, [open]);

  const closed = () => {
    getLenis()?.start();
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
    setOpen(null);
  };

  // the ball at the side of the window shows how far you have rolled
  const rolled = () => {
    const el = body.current!;
    const p = el.scrollTop / (el.scrollHeight - el.clientHeight || 1);
    bead.current!.style.setProperty("--p", String(p));
  };

  return (
    <>
      <ul className={styles.cards}>
        {projects.map((p) => (
          <li key={p.slug}>
            {/* the smooth scroller would look for an element with this name, so keep the click from it */}
            <a href={`/work/#${p.slug}`} className={styles.card} data-colour={p.colour} onClick={(e) => e.stopPropagation()}>
              <span className={styles.bar} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              {p.pictures[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.pictures[0].src} alt={p.pictures[0].alt} width={p.pictures[0].width} height={p.pictures[0].height} loading="lazy" />
              )}
              <span className={styles.name}>{p.name}</span>
              <span className={styles.meta}>
                {p.kind} for {p.client}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className={styles.window} onClose={closed} aria-labelledby="project-name" data-lenis-prevent>
        {open && (
          <>
            <div className={styles.chrome}>
              <span className={styles.bar} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className={styles.address}>{open.name}</span>
              <button type="button" onClick={() => dialog.current!.close()}>
                Close
              </button>
            </div>
            <span ref={bead} className={styles.bead} aria-hidden="true" />
            <div ref={body} className={styles.body} data-colour={open.colour} onScroll={rolled} tabIndex={0}>
              <header>
                <h2 id="project-name">{open.name}</h2>
                <p>
                  {open.kind} for {open.client}
                </p>
              </header>
              {open.pictures[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={open.pictures[0].src} alt={open.pictures[0].alt} width={open.pictures[0].width} height={open.pictures[0].height} />
              )}
              <section>
                <h3>The problem</h3>
                <p>{open.problem}</p>
              </section>
              <section>
                <h3>What we built</h3>
                <p>{open.built}</p>
              </section>
              {open.pictures.slice(1).map((pic) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={pic.src} src={pic.src} alt={pic.alt} width={pic.width} height={pic.height} loading="lazy" />
              ))}
              {open.result && (
                <section>
                  <h3>The result</h3>
                  <p>{open.result}</p>
                </section>
              )}
              <div className={styles.end}>
                {open.link && (
                  <a href={open.link} className="btn btnWhite" target="_blank" rel="noopener">
                    Visit the project
                  </a>
                )}
                <a href="/#build" className="btn">
                  Build your track
                </a>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
