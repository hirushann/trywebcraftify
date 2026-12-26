import type { Metadata } from "next";
import { BallShape } from "@/components/Ball";
import styles from "@/components/Page.module.css";

export const metadata: Metadata = { title: { absolute: "Wrong track | WebCraftify" } };

export default function NotFound() {
  return (
    <section className={`section ice ${styles.lost}`} data-bg="#c4d6ff">
      <div className="wrap">
        <h1 className={styles.title}>Wrong track.</h1>
        <p className="lead">This rail ends here. The page you wanted is somewhere else.</p>
        <a href="/" className="btn">
          Back to Home
        </a>
      </div>
      {/* a rail that ends in the air; the ball rolls off it */}
      <svg className={styles.air} viewBox="0 0 800 420" aria-hidden="true" preserveAspectRatio="xMinYMid meet">
        <path d="M-600 110 H400" stroke="#fff" strokeWidth="34" strokeDasharray="8 24" />
        <path d="M-600 110 H430" stroke="var(--navy)" strokeWidth="20" />
        <path d="M-600 110 H430" stroke="var(--ice)" strokeWidth="9" />
        <path d="M120 120 V420 M320 120 V420" stroke="var(--navy)" strokeWidth="12" />
        <g className={styles.fall}>
          <g className={styles.spin}>
            <g transform="scale(1.7)">
              <BallShape />
            </g>
          </g>
        </g>
      </svg>
    </section>
  );
}
