import { BallShape } from "./Ball";
import Glyph from "./Glyph";
import { parts, type PartId } from "@/data/track";
import styles from "./Service.module.css";

const ORDER: PartId[] = ["bowl", "window", "awning", "wheel", "beam", "bars"];
const PAGE: Record<PartId, string> = {
  bowl: "/marketing/",
  window: "/websites/",
  awning: "/shopify/",
  wheel: "/software/",
  beam: "/erp/",
  bars: "/erp/",
};

/** The whole loop, small, with one part standing out: how this service connects to the others. */
export default function TrackMap({ here, page }: { here: PartId | null; page: string }) {
  return (
    <div className={styles.map}>
      <ol>
        {ORDER.map((id) => {
          const on = here === null || here === id;
          return (
            <li key={id} data-on={on}>
              <a href={PAGE[id]} aria-current={PAGE[id] === page ? "page" : undefined}>
                <svg viewBox="-90 -160 180 186" aria-hidden="true">
                  <path d="M-90 8 H90" stroke="var(--white)" strokeWidth="22" strokeDasharray="6 14" />
                  <path d="M-90 8 H90" stroke="var(--navy)" strokeWidth="13" />
                  <path d="M-90 8 H90" stroke="var(--ice)" strokeWidth="5" />
                  <Glyph part={id} />
                  {here === id && (
                    <g transform="translate(-72 -7) scale(0.8)">
                      <BallShape />
                    </g>
                  )}
                </svg>
                <span>{parts[id].name}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <p>Round again: every customer who comes back begins at the bowl.</p>
    </div>
  );
}
