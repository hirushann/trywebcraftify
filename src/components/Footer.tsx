import { contactLinks } from "./Contact";
import { products } from "@/data/products";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { work } from "@/data/work";
import { logoSet } from "@/lib/img";
import styles from "./Footer.module.css";

export default function Footer() {
  const links = [
    { href: "/", label: "Home" },
    ...services.map((s) => ({ href: `/${s.slug}/`, label: s.word })),
    ...(products.length ? [{ href: "/products/", label: "Products" }] : []),
    ...(work.length ? [{ href: "/work/", label: "Work" }] : []),
    { href: "/contact/", label: "Contact" },
    { href: "/privacy/", label: "Privacy" },
  ];
  const reach = contactLinks();
  return (
    <footer className={styles.footer} data-bg="#ffffff" id="pages">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/wc/logo.webp" srcSet={logoSet("/wc/logo.webp")} sizes="260px" alt="WebCraftify" width={260} height={59} loading="lazy" className={styles.logo} />
      <nav aria-label="Footer">
        <ul className={styles.links}>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      {reach.length > 0 && (
        <ul className={styles.links}>
          {reach.map((c) => (
            <li key={c.label}>{c.href ? <a href={c.href}>{c.value}</a> : <span>{c.value}</span>}</li>
          ))}
        </ul>
      )}
      <p className={styles.copy}>{site.copyright}</p>
    </footer>
  );
}
