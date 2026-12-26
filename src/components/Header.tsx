"use client";

import { useEffect, useRef, useState } from "react";
import { services } from "@/data/services";
import { getLenis } from "@/lib/scroll";
import { logoSet } from "@/lib/img";
import styles from "./Header.module.css";

const words = services.filter((s) => s.slug !== "agencies");

export default function Header({ hasProducts, hasWork }: { hasProducts: boolean; hasWork: boolean }) {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const drop = useRef<HTMLDetailsElement>(null);
  const [state, setState] = useState({ top: true, hidden: false, dark: false, bg: "#c4d6ff" });

  useEffect(() => {
    let lastY = window.scrollY;
    let hidden = false;
    let frame = 0;
    const meta = document.querySelector('meta[name="theme-color"]');
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      if (y > lastY + 6 && y > 120) hidden = true;
      else if (y < lastY - 6 || y < 120) hidden = false;
      if (Math.abs(y - lastY) > 6) lastY = y;
      if (hidden && drop.current?.open) drop.current.open = false;

      // the header takes the colour of whatever section is under it
      let bg = "#c4d6ff";
      let dark = false;
      for (const el of document.querySelectorAll<HTMLElement>("[data-bg]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) {
          bg = el.dataset.bg!;
          dark = el.dataset.tone === "dark";
        }
      }
      meta?.setAttribute("content", bg);
      setState((s) => {
        const next = { top: y < 8, hidden, dark, bg };
        return s.top === next.top && s.hidden === next.hidden && s.dark === next.dark && s.bg === next.bg ? s : next;
      });
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("bgchange", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      window.removeEventListener("bgchange", ask);
    };
  }, []);

  useEffect(() => {
    const close = (e: Event) => {
      const d = drop.current;
      if (!d?.open) return;
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        d.querySelector("summary")?.focus();
      } else if (d.contains(e.target as Node)) return;
      d.open = false;
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, []);

  const openMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    menu.current?.showModal();
    getLenis()?.stop();
  };
  const closeMenu = () => menu.current?.close();

  const logo = state.dark ? "/wc/logo-dark.webp" : "/wc/logo.webp";
  const links = [
    ...(hasProducts ? [{ href: "/products/", label: "Products" }] : []),
    ...(hasWork ? [{ href: "/work/", label: "Work" }] : []),
    { href: "/agencies/", label: "Agencies" },
  ];

  return (
    <header
      ref={bar}
      className={styles.header}
      data-hidden={state.hidden}
      data-tone={state.dark ? "dark" : "light"}
      style={{ backgroundColor: state.top ? "transparent" : state.bg }}
    >
      <a href="/" className={styles.logo}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} srcSet={logoSet(logo)} sizes="(max-width: 920px) 150px, 170px" alt="WebCraftify, home" width={170} height={39} />
      </a>

      <nav className={styles.nav} aria-label="Main">
        <details ref={drop} className={styles.drop}>
          <summary>Services</summary>
          <div className={styles.panel}>
            <ul>
              {words.map((s) => (
                <li key={s.slug}>
                  <a href={`/${s.slug}/`} data-colour={s.colour}>
                    {s.word}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </details>
        {links.map((l) => (
          <a key={l.href} href={l.href} className={styles.link}>
            {l.label}
          </a>
        ))}
        <a href="/#build" className={`btn ${state.dark ? "btnWhite" : "btnNavy"} ${styles.cta}`}>
          Build your track
        </a>
      </nav>

      <a href="#pages" className={styles.menuButton} onClick={openMenu} aria-haspopup="dialog">
        Menu
      </a>

      <dialog ref={menu} className={styles.menu} data-tone="dark" aria-label="Menu" onClose={() => getLenis()?.start()} data-lenis-prevent>
        <div className={styles.menuTop}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wc/logo-dark.webp" srcSet={logoSet("/wc/logo-dark.webp")} sizes="170px" alt="" width={170} height={39} loading="lazy" />
          <button type="button" onClick={closeMenu} className={styles.close}>
            Close
          </button>
        </div>
        <nav aria-label="All pages">
          <ul>
            {[...words.map((s) => ({ href: `/${s.slug}/`, label: s.word })), ...links, { href: "/contact/", label: "Contact" }].map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={closeMenu}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="/#build" className="btn" onClick={closeMenu}>
          Build your track
        </a>
      </dialog>
    </header>
  );
}
