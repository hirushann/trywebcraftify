"use client";

import { useEffect, useRef } from "react";
import { waLink } from "./Contact";
import { services } from "@/data/services";
import { contact } from "@/data/site";
import { logoSet } from "@/lib/img";
import styles from "./Header.module.css";

const six = services.filter((s) => s.slug !== "agencies");

export default function Header({ hasProducts, hasWork }: { hasProducts: boolean; hasWork: boolean }) {
  const menu = useRef<HTMLDialogElement>(null);
  const drop = useRef<HTMLDetailsElement>(null);

  // the list of services closes with Escape and with a click beside it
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

  // Without scripts "Menu" is a link to the list of pages in the footer. With scripts it opens the menu.
  // A dialog keeps the keyboard inside, closes with Escape and gives the focus back to this button.
  const openMenu = (e: React.MouseEvent | React.KeyboardEvent) => {
    if ("key" in e && e.key !== " ") return;
    e.preventDefault();
    menu.current?.showModal();
  };
  const closeMenu = () => menu.current?.close();

  const links = [
    ...(hasProducts ? [{ href: "/products/", label: "Products" }] : []),
    ...(hasWork ? [{ href: "/work/", label: "Work" }] : []),
    { href: "/agencies/", label: "Agencies" },
    { href: "/#how", label: "How we work" },
    { href: "/contact/", label: "Contact" },
  ];

  return (
    <header className={styles.head}>
      <div className={`wrap ${styles.bar}`}>
        <a href="/" className={styles.logo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wc/logo.webp" srcSet={logoSet("/wc/logo.webp")} sizes="(max-width: 760px) 148px, 176px" alt="WebCraftify, home" width={862} height={197} />
        </a>

        <nav className={styles.nav} aria-label="Main">
          <details ref={drop} className={styles.drop}>
            <summary>Services</summary>
            <ul>
              {six.map((s) => (
                <li key={s.slug}>
                  <a href={`/${s.slug}/`}>{s.name}</a>
                </li>
              ))}
            </ul>
          </details>
          {links.map((l) => (
            <a key={l.href} href={l.href} className={styles.link}>
              {l.label}
            </a>
          ))}
          <a href="/#plan" className="btn">
            Get your plan
          </a>
        </nav>

        <a href="#pages" role="button" className={`btn line ${styles.menuButton}`} onClick={openMenu} onKeyDown={openMenu} aria-haspopup="dialog">
          Menu
        </a>
      </div>

      <dialog ref={menu} className={styles.menu} aria-label="Menu">
        <div className={styles.menuTop}>
          <div className={`wrap ${styles.bar}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.menuLogo} src="/wc/logo.webp" srcSet={logoSet("/wc/logo.webp")} sizes="148px" alt="WebCraftify" width={862} height={197} loading="lazy" />
          <button type="button" onClick={closeMenu} className={`btn line ${styles.close}`}>
            Close
          </button>
        </div>
        </div>
        <div className={`wrap ${styles.menuBody}`}>
          <nav aria-label="All pages">
            <ul>
              {[...six.map((s) => ({ href: `/${s.slug}/`, label: s.name })), ...links].map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={closeMenu}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.menuActions}>
            <a href="/#plan" className="btn" onClick={closeMenu}>
              Get your plan
            </a>
            {contact.whatsapp && (
              <a href={waLink(contact.whatsapp)} className="btn line">
                WhatsApp us
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="btn line">
                Email us
              </a>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
