import type { Metadata } from "next";
import styles from "@/components/Page.module.css";

export const metadata: Metadata = { title: { absolute: "Page not found | WebCraftify" } };

export default function NotFound() {
  return (
    <section className={styles.top}>
      <div className="wrap">
        <h1>Page not found</h1>
        <p className="lead">There is no page at this address. These are good places to go on from.</p>
        <p className={styles.links}>
          <a href="/" className="link">
            Home
          </a>
          <a href="/#services" className="link">
            Services
          </a>
          <a href="/contact/" className="link">
            Contact
          </a>
        </p>
      </div>
    </section>
  );
}
