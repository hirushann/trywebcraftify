import Builder from "@/components/Builder";
import { waLink } from "@/components/Contact";
import styles from "@/components/Home.module.css";
import JsonLd from "@/components/JsonLd";
import OrderDemo from "@/components/OrderDemo";
import ProductList from "@/components/ProductList";
import Services from "@/components/Services";
import WorkList from "@/components/WorkList";
import { products } from "@/data/products";
import { contact, home, site } from "@/data/site";
import { work } from "@/data/work";
import { photoSet, photoSrc } from "@/lib/img";
import { organizationId, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/", "WebCraftify | Custom software, ERP, websites and Shopify", site.description);

export default function Home() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc("colombo")}
            srcSet={photoSet("colombo")}
            sizes="(max-width: 760px) 130vw, 128vw"
            alt="The skyline of Colombo on a clear day"
            width={2400}
            height={1500}
            fetchPriority="high"
          />
        </div>
        <div className="wrap">
          <div className={styles.heroText}>
            <h1>{site.tagline}</h1>
            <p className="lead">{home.lead}</p>
            <div className="actions">
              <a className="btn" href="#plan">
                Get your plan
              </a>
              {contact.whatsapp && (
                <a className="btn line" href={waLink(contact.whatsapp)}>
                  WhatsApp us
                </a>
              )}
            </div>
          </div>
          <OrderDemo heading title={home.demo.title} hint={home.demo.hint} />
          <p className={styles.caption}>{home.demo.caption}</p>
        </div>
      </section>

      <section className="sec" id="services">
        <div className="wrap">
          <h2>{home.what.title}</h2>
          <p className="lead">{home.what.text}</p>
          <Services />
        </div>
      </section>

      <section className={styles.who} id="who">
        <div className={styles.whoGrid}>
          <div className={styles.whoPic}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc("warehouse", 960)}
              srcSet={photoSet("warehouse")}
              sizes="(max-width: 1080px) 100vw, 50vw"
              alt={home.who.photoAlt}
              width={2400}
              height={1597}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className={styles.whoText}>
            <h2>{home.who.title}</h2>
            <ul>
              {home.who.groups.map((g) => (
                <li key={g.href}>
                  <h3>{g.title}</h3>
                  <p>{g.text}</p>
                  <a className="link" href={g.href}>
                    {g.link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="sec" id="products">
          <div className="wrap">
            <h2>Products</h2>
            <ProductList />
          </div>
        </section>
      )}
      {work.length > 0 && (
        <section className={`sec ${products.length ? "mist" : ""}`} id="work">
          <div className="wrap">
            <h2>Work</h2>
            <WorkList projects={work} />
          </div>
        </section>
      )}

      <section className="sec" id="how">
        <div className="wrap">
          <h2>{home.how.title}</h2>
          <ol className={styles.steps}>
            {home.how.steps.map((s) => (
              <li key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`sec ${styles.which}`}>
        <div className={`wrap ${styles.whichGrid}`}>
          <div>
            <h2>{home.which.title}</h2>
            <p className="lead">{home.which.text}</p>
          </div>
          <table>
            <tbody>
              {home.which.answers.map((a) => (
                <tr key={a.name}>
                  <th scope="row">
                    <a href={a.href}>{a.name}</a>
                  </th>
                  <td>{a.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Builder />

      <section className="sec" id="contact">
        <div className={`wrap ${styles.end}`}>
          <div>
            <h2>{home.end.title}</h2>
            <p className="lead">{home.end.text}</p>
          </div>
          <div className="actions">
            {contact.whatsapp && (
              <a className="btn" href={waLink(contact.whatsapp)}>
                WhatsApp us
              </a>
            )}
            {contact.email && (
              <a className={`btn ${contact.whatsapp ? "line" : ""}`} href={`mailto:${contact.email}`}>
                Email us
              </a>
            )}
          </div>
        </div>
      </section>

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
