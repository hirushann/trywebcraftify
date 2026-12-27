"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/work";
import styles from "./Work.module.css";

/** Projects as a plain list. Each one opens in a window with the problem, what we built and the result. */
export default function WorkList({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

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
    } else if (!open && d.open) d.close();
  }, [open]);

  const closed = () => {
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
    setOpen(null);
  };

  return (
    <>
      <ul className={styles.cards}>
        {projects.map((p) => (
          <li key={p.slug}>
            <a href={`/work/#${p.slug}`} className={styles.card}>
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

      <dialog ref={dialog} className={styles.window} onClose={closed} aria-labelledby="project-name">
        {open && (
          <>
            <div className={styles.chrome}>
              <span>
                {open.kind} for {open.client}
              </span>
              <button type="button" onClick={() => dialog.current!.close()}>
                Close
              </button>
            </div>
            <div ref={body} className={styles.body} tabIndex={0}>
              <h2 id="project-name">{open.name}</h2>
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
                <a href="/#plan" className="btn">
                  Get your plan
                </a>
                {open.link && (
                  <a href={open.link} className="btn line" target="_blank" rel="noopener">
                    Visit the project
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
