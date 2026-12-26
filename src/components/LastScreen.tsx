import { waLink } from "./Contact";
import { contact, home } from "@/data/site";
import { stillSet } from "@/lib/img";
import styles from "./Home.module.css";

export default function LastScreen() {
  return (
    <section className={`section ice ${styles.last}`} data-bg="#c4d6ff" data-rail="drop">
      <div className="wrap">
        <h2 className="sectionTitle">{home.last.title}</h2>
        <div className={styles.lastActions}>
          <a href="/#build" className={`btn ${styles.catch}`} data-rail-target>
            Build your track
          </a>
          {contact.whatsapp && (
            <a href={waLink(contact.whatsapp)} className="textLink">
              WhatsApp
            </a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="textLink">
              Email
            </a>
          )}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.machine} src="/wc/still-all.webp" srcSet={stillSet("/wc/still-all.webp")} sizes="(max-width: 760px) 168vw, 100vw" alt="The whole machine running: bowl, website, shop, wheel, five lanes and rising bars, with many balls." width={1920} height={1080} loading="lazy" />
    </section>
  );
}
