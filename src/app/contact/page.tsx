import { contactLinks } from "@/components/Contact";
import JsonLd from "@/components/JsonLd";
import styles from "@/components/Page.module.css";
import PlanBand from "@/components/PlanBand";
import { services } from "@/data/services";
import { contact, home, reach as area } from "@/data/site";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/contact/", contact.whatsapp && contact.email ? "Contact us on WhatsApp or by email" : "Contact", "Reach WebCraftify about software, ERP, a website, a Shopify store or marketing, or make your plan first with Get your plan.");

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

          <div className={styles.more}>
            <div>
              <h2>What to write</h2>
              <p>A few lines are enough. Four things help us answer well:</p>
              <ul className={styles.lines}>
                <li>What you run: a shop, a clinic, a factory, a startup or an agency.</li>
                <li>What slows you down today.</li>
                <li>What you have now: a website, a store, a system, or nothing yet.</li>
                <li>When you would like to start.</li>
              </ul>
            </div>
            <div>
              <h2>What we can help with</h2>
              <p>Take one, or let them work together.</p>
              <ul className={styles.lines}>
                {services.map((s) => (
                  <li key={s.slug}>
                    <a href={`/${s.slug}/`}>{s.slug === "agencies" ? "White-label development for agencies" : s.name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2>What happens next</h2>
              <p>We read what you wrote and answer you. When we work together, it goes in four steps:</p>
              <ol className={styles.lines}>
                {home.how.steps.map((step) => (
                  <li key={step.name}>
                    <b>{step.name}.</b> {step.text}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2>Where we work</h2>
              <p>
                WebCraftify is in {area.country}. We work with businesses here, from a single shop to a factory or
                distributor, with startups anywhere, and with agencies that want development done under their own name.
              </p>
            </div>
          </div>
        </div>
      </section>
      <PlanBand title="Not sure what to ask for?" text="Answer five short questions and see what we would build first. Nothing is stored until you send it." whatsapp={false} />
      <JsonLd data={crumbs("/contact/", "Contact")} />
    </>
  );
}
