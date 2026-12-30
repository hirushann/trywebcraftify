import JsonLd from "@/components/JsonLd";
import styles from "@/components/Page.module.css";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/privacy/", "Privacy", "No cookies for visitors, no tracking, and nothing is kept until you send it.");

export default function PrivacyPage() {
  return (
    <>
      <section className={styles.top}>
        <div className="wrap">
          <h1>Privacy</h1>
          <div className={styles.prose}>
            <p>This site sets no cookies when you visit it and does no tracking. It has no accounts for visitors.</p>
            <p>Get your plan runs in your own browser. What you type there goes nowhere until you send it yourself.</p>
            <p>What you send us by WhatsApp or email arrives with us, and we use it to answer you.</p>
            <p>
              If you send your plan from the page itself, we keep your answers and the email address or phone number
              you give, on our own server, and use them to answer you. We do not keep your IP address with them. Ask
              us and we delete them.
            </p>
            <p>
              The only cookie on this site keeps the owner signed in to the private pages we run the business with.
              Visitors never get it.
            </p>
            <p>
              The server that sends you these pages sees technical details such as your IP address, as every web server
              does, and keeps them in its log for a short time.
            </p>
          </div>
          <a href="/" className={`link ${styles.back}`}>
            Back to Home
          </a>
        </div>
      </section>
      <JsonLd data={crumbs("/privacy/", "Privacy")} />
    </>
  );
}
