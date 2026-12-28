import { contactLinks } from "./Contact";
import { products } from "@/data/products";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { work } from "@/data/work";
import { logoSet } from "@/lib/img";
import { updated, updatedText } from "@/lib/updated";
import styles from "./Footer.module.css";

export default function Footer() {
  const company = [
    { href: "/agencies/", label: "For agencies" },
    ...(products.length ? [{ href: "/products/", label: "Products" }] : []),
    ...(work.length ? [{ href: "/work/", label: "Work" }] : []),
    { href: "/contact/", label: "Contact" },
    { href: "/privacy/", label: "Privacy" },
  ];
  const reach = contactLinks();
  return (
    <footer className={styles.foot} id="pages">
      <div className={`wrap ${styles.grid}`}>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wc/logo-dark.webp" srcSet={logoSet("/wc/logo-dark.webp")} sizes="190px" alt="WebCraftify" width={862} height={197} loading="lazy" />
          <p>{site.tagline}</p>
          {reach.length > 0 && (
            <ul className={styles.reach}>
              {reach.map((c) => (
                <li key={c.label}>{c.href ? <a href={c.href}>{c.value}</a> : c.value}</li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Services">
          {services
            .filter((s) => s.slug !== "agencies")
            .map((s) => (
              <a key={s.slug} href={`/${s.slug}/`}>
                {s.name}
              </a>
            ))}
        </nav>
        <nav aria-label="Company">
          <a href="/">Home</a>
          {company.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <p className={styles.fine}>
          {site.copyright}. Last updated <time dateTime={updated}>{updatedText}</time>.
        </p>
      </div>
    </footer>
  );
}
