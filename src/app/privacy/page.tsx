import styles from "@/components/Page.module.css";
import JsonLd from "@/components/JsonLd";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/privacy/", "Privacy", "No cookies, no tracking, and nothing you type is saved.");

export default function PrivacyPage() {
  return (
    <>
      <section className={`section white ${styles.top}`} data-bg="#ffffff" data-rail="left">
        <div className="wrap">
          <h1 className={styles.title}>Privacy</h1>
          <div className={styles.prose}>
            <p>This site uses no cookies and no tracking. It has no accounts, and it does not save what you type.</p>
            <p>
              Build your track runs in your own browser. What you type there goes nowhere until you send it yourself.
            </p>
            <p>What you send us by WhatsApp or email arrives with us, and we use it to answer you.</p>
            <p>
              The server that sends you these pages sees technical details such as your IP address, as every web server
              does, and keeps them in its log for a short time.
            </p>
          </div>
          <a href="/" className="textLink">
            Back to Home
          </a>
        </div>
      </section>
      <JsonLd data={crumbs("/privacy/", "Privacy")} />
    </>
  );
}
