import Builder from "@/components/Builder";
import styles from "@/components/Home.module.css";
import LastScreen from "@/components/LastScreen";
import ProductList from "@/components/ProductList";
import Proof from "@/components/Proof";
import Ride from "@/components/Ride";
import WorkList from "@/components/WorkList";
import { products } from "@/data/products";
import { services } from "@/data/services";
import { home, site } from "@/data/site";
import { work } from "@/data/work";
import JsonLd from "@/components/JsonLd";
import { organizationId, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/", "WebCraftify | Custom software, ERP, websites and Shopify", site.description);

const DOOR: Record<string, string> = { peach: "#ffd9bd", honey: "#ffe9a8", blue: "#9db9ff" };

export default function Home() {
  return (
    <>
      <Ride />
      <Builder />

      <section className={styles.doors} data-bg="#ffd9bd" data-rail="right" aria-label="Three doors: who we work for">
        {home.doors.map((d) => (
          <a key={d.href} href={d.href} className={`${styles.door} ${d.colour}`} data-bg={DOOR[d.colour]}>
            <span className={styles.doorTitle}>{d.title}</span>
            <span className={styles.doorText}>
              {d.text} <span className={styles.doorLink}>{d.link}</span>
            </span>
          </a>
        ))}
      </section>

      <section className="section white" data-bg="#ffffff" data-rail="left">
        <div className="wrap">
          <h2 className="sectionTitle">{home.what.title}</h2>
          <p className="lead">{home.what.text}</p>
          <ul className={styles.what}>
            {services
              .filter((s) => s.slug !== "agencies")
              .map((s) => (
                <li key={s.slug}>
                  <a href={`/${s.slug}/`}>
                    <strong>{s.name}</strong>
                    <span>{s.line}</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className={`section navy ${styles.how}`} data-bg="#1e356a" data-tone="dark" data-rail="stops">
        <div className="wrap">
          <h2 className="sectionTitle">{home.how.title}</h2>
          <ol className={styles.stops} data-stops>
            {home.how.stops.map((s) => (
              <li key={s.name} data-stop>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Proof />

      <section className={`section peach ${styles.which}`} data-bg="#ffd9bd" data-rail="right">
        <div className="wrap">
          <h2 className="sectionTitle">{home.which.title}</h2>
          <div className={styles.answers}>
            {home.which.answers.map((a) => (
              <details key={a.name} name="which">
                <summary>{a.name}</summary>
                <p>
                  <strong>{a.name}</strong> {a.text}{" "}
                  <a href={a.href} className="textLink">
                    {a.link}
                  </a>
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="section white" data-bg="#ffffff" data-rail="left">
          <div className="wrap">
            <h2 className="sectionTitle">Products</h2>
            <ProductList />
          </div>
        </section>
      )}
      {work.length > 0 && (
        <section className="section honey" data-bg="#ffe9a8" data-rail="right">
          <div className="wrap">
            <h2 className="sectionTitle">Work</h2>
            <WorkList projects={work} />
          </div>
        </section>
      )}

      <LastScreen />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${site.url}/#website`,
          name: site.name,
          url: `${site.url}/`,
          description: site.description,
          inLanguage: "en",
          publisher: { "@id": organizationId },
        }}
      />
    </>
  );
}
