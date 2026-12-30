import JsonLd from "@/components/JsonLd";
import styles from "@/components/Page.module.css";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta(
  "/privacy/",
  "Privacy: no cookies, no tracking",
  "This site sets no cookies for visitors, does no tracking and loads nothing from other companies. Nothing is kept until you send it yourself.",
);

export default function PrivacyPage() {
  return (
    <>
      <section className={styles.top}>
        <div className="wrap">
          <h1>Privacy</h1>
          <div className={styles.prose}>
            <h2>When you visit</h2>
            <p>This site sets no cookies when you visit it and does no tracking. It has no accounts for visitors.</p>
            <p>
              Every file comes from this site itself: the fonts, the pictures and the scripts. Nothing is loaded from
              another company, so no other company learns that you were here. The pages are sent over a secure
              connection (HTTPS) only.
            </p>

            <h2>What you type in Get your plan</h2>
            <p>Get your plan runs in your own browser. What you type there goes nowhere until you send it yourself.</p>
            <p>It is not saved in your browser either. Close the page and it is gone.</p>

            <h2>When you write to us</h2>
            <p>What you send us by WhatsApp or email arrives with us, and we use it to answer you.</p>
            <p>WhatsApp and email are run by other companies. Their own rules apply to what you send through them.</p>

            <h2>When you send your plan from the page</h2>
            <p>
              If you send your plan from the page itself, we keep your answers and the email address or phone number
              you give, on our own server, and use them to answer you. We do not keep your IP address with them. Ask
              us and we delete them.
            </p>

            <h2>The one cookie on this site</h2>
            <p>
              The only cookie on this site keeps the owner signed in to the private pages we run the business with.
              Visitors never get it.
            </p>

            <h2>The server log</h2>
            <p>
              The server that sends you these pages sees technical details such as your IP address, as every web server
              does, and keeps them in its log for a short time.
            </p>

            <h2>Questions about your data</h2>
            <p>
              If you have a question about this page, or want us to delete what you sent, write to us.{" "}
              <a href="/contact/" className="link">
                Go to Contact
              </a>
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
