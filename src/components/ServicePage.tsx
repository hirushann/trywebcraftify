import { waLink } from "./Contact";
import JsonLd from "./JsonLd";
import OrderDemo from "./OrderDemo";
import PlanBand from "./PlanBand";
import ServiceScreen from "./ServiceScreen";
import { service, services, type Service } from "@/data/services";
import { contact, home, reach, site } from "@/data/site";
import { photoSet, photoSrc } from "@/lib/img";
import { crumbs, organizationId } from "@/lib/meta";
import styles from "./Service.module.css";

const six = services.filter((s) => s.slug !== "agencies");

export default function ServicePage({ slug }: { slug: Service["slug"] }) {
  const s = service(slug);
  // the answer travels after the #, so this stays one address for search engines: the home page
  const plan = `/#plan-${s.pick}`;

  return (
    <>
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div>
            <p className={styles.kind}>{s.name}</p>
            <h1>{s.question}</h1>
            <p className="lead">{s.intro}</p>
            <div className="actions">
              <a href={plan} className="btn">
                Get your plan
              </a>
              {contact.whatsapp && (
                <a href={waLink(contact.whatsapp)} className="btn line">
                  WhatsApp us
                </a>
              )}
            </div>
          </div>
          {s.screen ? (
            <div className={styles.panel}>
              <ServiceScreen kind={s.screen} />
            </div>
          ) : (
            <div className={styles.photo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoSrc("warehouse", 960)}
                srcSet={photoSet("warehouse")}
                sizes="(max-width: 1080px) 100vw, 50vw"
                alt={home.proof.photoAlt}
                width={2400}
                height={1597}
                fetchPriority="high"
              />
            </div>
          )}
        </div>
      </section>

      <section className="sec mist">
        <div className={`wrap ${styles.two}`}>
          <div>
            <h2 className={styles.title}>{s.makesTitle}</h2>
            <ul className={styles.lines}>
              {s.makes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={styles.title}>{s.fitsTitle}</h2>
            <ul className={styles.lines}>
              {s.fits.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className={`wrap ${styles.about}`}>
          <h2 className={styles.title}>{s.about.title}</h2>
          <div className={styles.parts}>
            {s.about.parts.map((p) => (
              <div key={p.title}>
                <h3>{p.title}</h3>
                {p.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                {p.link && (
                  <p>
                    {p.link.text}{" "}
                    <a href={p.link.href} className="link">
                      {p.link.label}
                    </a>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {slug === "erp" && (
        <section className="sec mist">
          <div className="wrap">
            <h2 className={styles.title}>Try it: {home.demo.title.toLowerCase()}</h2>
            <p className="lead">{home.demo.caption}</p>
            <div className={styles.demo}>
              <OrderDemo title="Working demo" hint="Try it. All figures are example data." />
            </div>
          </div>
        </section>
      )}

      <section className={`sec ${slug === "erp" ? "" : "ruled"}`}>
        <div className="wrap">
          <h2 className={styles.title}>{s.withTitle}</h2>
          <p className="lead">{s.fitsWith}</p>
          <ul className={styles.six}>
            {six.map((o) => (
              <li key={o.slug}>
                <a href={`/${o.slug}/`} aria-current={o.slug === slug ? "page" : undefined}>
                  {o.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec mist">
        <div className={`wrap ${styles.about}`}>
          <h2 className={styles.title}>{s.answersTitle}</h2>
          <dl className={styles.answers}>
            {s.answers.map((a) => (
              <div key={a.q}>
                <dt>{a.q}</dt>
                <dd>{a.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <PlanBand title={s.planTitle} text="Two questions, one minute. Your first answer is already chosen." href={plan} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.name === "For agencies" ? "White-label development for agencies" : s.name,
          serviceType: s.name === "For agencies" ? "White-label development" : s.name,
          description: s.meta.description,
          url: `${site.url}/${s.slug}/`,
          provider: { "@type": "Organization", "@id": organizationId, name: site.name, url: `${site.url}/` },
          areaServed: [{ "@type": "Country", name: reach.country }, ...(reach.worldwide ? ["Worldwide"] : [])],
        }}
      />
      <JsonLd data={crumbs(`/${s.slug}/`, s.name)} />
    </>
  );
}
