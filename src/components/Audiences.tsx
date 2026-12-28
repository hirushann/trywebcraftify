"use client";

import ServiceScreen from "./ServiceScreen";
import { audiences } from "@/data/audiences";
import { businesses, parts } from "@/data/plan";
import { seeLabel, service } from "@/data/services";
import { home } from "@/data/site";
import { useVisit, visit } from "@/lib/visit";
import styles from "./Audiences.module.css";

const words = home.you;
const list = audiences.map((a) => ({ ...a, label: businesses.find((b) => b.id === a.id)!.label }));

/**
 * "Built around your kind of business": the visitor picks what they run and sees what goes wrong there,
 * what we would build first and one piece of advice. The choice is already filled in under Get your plan.
 * Without scripts every kind of business stands open, one under the other.
 */
export default function Audiences() {
  const { business } = useVisit();
  // nothing picked yet: the first one shows as an example
  const on = list.find((a) => a.id === business) ?? list[0];

  return (
    <div className={styles.you}>
      <p className={styles.pick} id="you-pick">
        {words.pick}
      </p>
      <ul className={styles.chips} aria-labelledby="you-pick">
        {list.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              aria-pressed={a.id === on.id}
              aria-controls="you-panel"
              onClick={() => {
                visit.business(a.id);
                visit.done("you");
              }}
            >
              {a.label}
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.panels} id="you-panel">
        {list.map((a) => (
          <article key={a.id} className={`${styles.panel} ${a.id === on.id ? styles.on : ""}`} aria-live={a.id === on.id ? "polite" : undefined}>
            <div className={styles.text}>
              <h3>{a.label}</h3>
              {a.from && <p className={styles.from}>{a.from}</p>}

              <h4>{words.pains}</h4>
              <ul className={styles.pains}>
                {a.pains.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>

              <h4>{words.first}</h4>
              <ol className={styles.first}>
                {a.first.map((f) => (
                  <li key={f.part}>
                    <span>
                      <b>{parts[f.part].name}</b>
                      {f.text}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="actions">
                <a className="btn" href="#plan" onClick={() => visit.ask(a.id)}>
                  {words.plan}
                </a>
                <a className="btn line" href={`/${a.see}/`}>
                  {seeLabel(service(a.see))}
                </a>
              </div>
            </div>

            <div className={styles.side}>
              {a.id === on.id && (
                <div className={styles.view}>
                  <ServiceScreen kind={a.screen} />
                </div>
              )}
              <div className={styles.tip}>
                <p>{words.tipLabel}</p>
                <h4>{a.tip.title}</h4>
                <p>{a.tip.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
