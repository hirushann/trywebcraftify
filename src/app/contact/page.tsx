import { contactLinks } from "@/components/Contact";
import styles from "@/components/Page.module.css";
import JsonLd from "@/components/JsonLd";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/contact/", "Contact", "Reach WebCraftify about software, ERP, a website, a Shopify store or marketing, or make your plan first with Build your track.");

/** A long email address may break after the @, never in the middle of a word. */
const breakable = (value: string) => {
  const at = value.indexOf("@");
  if (at < 0) return value;
  return (
    <>
      {value.slice(0, at + 1)}
      <wbr />
      {value.slice(at + 1)}
    </>
  );
};

export default function ContactPage() {
  const reach = contactLinks();
  return (
    <>
      <section className={`section ice ${styles.top}`} data-bg="#c4d6ff" data-rail="left">
        <div className="wrap">
          <h1 className={styles.title}>Tell us what slows you down.</h1>
          {reach.length ? (
            <ul className={styles.reach}>
              {reach.map((c) => (
                <li key={c.label}>
                  <span>{c.label}</span>
                  {c.href ? <a href={c.href}>{breakable(c.value)}</a> : <strong>{c.value}</strong>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="lead">Make your plan with two questions, then copy it. It says in your own words what you need.</p>
          )}
        </div>
      </section>
      <section className={`section white ${styles.end}`} data-bg="#ffffff" data-rail="drop">
        <div className="wrap">
          <h2 className={styles.big}>Start with your track.</h2>
          <div className={styles.endButton}>
            <a href="/#build" className="btn" data-rail-target>
              Build your track
            </a>
          </div>
        </div>
      </section>
      <JsonLd data={crumbs("/contact/", "Contact")} />
    </>
  );
}
