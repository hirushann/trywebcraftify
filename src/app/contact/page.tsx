import { contactLinks } from "@/components/Contact";
import JsonLd from "@/components/JsonLd";
import styles from "@/components/Page.module.css";
import PlanBand from "@/components/PlanBand";
import { home } from "@/data/site";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/contact/", "Contact", "Reach WebCraftify about software, ERP, a website, a Shopify store or marketing, or make your plan first with Get your plan.");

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
      <section className={styles.top}>
        <div className="wrap">
          <h1>{home.end.title}</h1>
          {reach.length ? (
            <>
              <p className="lead">{home.end.text}</p>
              <ul className={styles.reach}>
                {reach.map((c) => (
                  <li key={c.label}>
                    <span>{c.label}</span>
                    {c.href ? <a href={c.href}>{breakable(c.value)}</a> : <strong>{c.value}</strong>}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="lead">Make your plan with two questions, then copy it. It says in your own words what you need.</p>
          )}
        </div>
      </section>
      <PlanBand title="Not sure what to ask for?" text="Answer five short questions and see what we would build first. Nothing is stored until you send it." whatsapp={false} />
      <JsonLd data={crumbs("/contact/", "Contact")} />
    </>
  );
}
