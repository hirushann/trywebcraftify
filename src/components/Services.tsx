"use client";

import { useState } from "react";
import ServiceScreen from "./ServiceScreen";
import { services } from "@/data/services";
import styles from "./Services.module.css";

const list = services.filter((s) => s.screen);
/** "Custom software" becomes "See custom software"; names such as ERP and Shopify keep their capital. */
const see = (name: string) => `See ${name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()).replace("shopify", "Shopify")}`;

/** The six services. Opening one shows its example screen: beside the list on a wide screen, inside the service on a narrow one. */
export default function Services() {
  const [open, setOpen] = useState(0);
  return (
    <div className={styles.services}>
      <ul className={styles.tabs}>
        {list.map((s, i) => (
          <li key={s.slug} className={open === i ? styles.on : undefined}>
            <h3>
              <button type="button" aria-expanded={open === i} aria-controls={`service-${s.slug}`} onClick={() => setOpen(i)}>
                {s.name}
              </button>
            </h3>
            <div className={styles.fold} id={`service-${s.slug}`}>
              <div>
                <p>{s.line}</p>
                <a className="link" href={`/${s.slug}/`}>
                  {see(s.name)}
                </a>
              </div>
            </div>
            {open === i && (
              <div className={`${styles.view} ${styles.inside}`}>
                <ServiceScreen kind={s.screen!} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className={`${styles.view} ${styles.beside}`}>
        {list.map((s, i) => (
          <div key={s.slug} className={`${styles.slot} ${open === i ? styles.on : ""}`}>
            <ServiceScreen kind={s.screen!} />
          </div>
        ))}
      </div>
    </div>
  );
}
