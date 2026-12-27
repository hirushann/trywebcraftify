import { waLink } from "./Contact";
import { contact } from "@/data/site";
import styles from "./PlanBand.module.css";

/** The navy band that closes a page: one line and the way to the plan. */
export default function PlanBand({ title, text, href = "/#plan", whatsapp = true }: { title: string; text?: string; href?: string; whatsapp?: boolean }) {
  return (
    <section className={`sec navy ${styles.band}`}>
      <div className={`wrap ${styles.row}`}>
        <div>
          <h2>{title}</h2>
          {text && <p className="lead">{text}</p>}
        </div>
        <div className="actions">
          <a href={href} className="btn">
            Get your plan
          </a>
          {whatsapp && contact.whatsapp && (
            <a href={waLink(contact.whatsapp)} className="btn ghost">
              WhatsApp us
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
