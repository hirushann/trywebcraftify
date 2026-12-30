import type { ScreenKind } from "@/data/services";
import styles from "./ServiceScreen.module.css";

// One example screen per service. They are real HTML, so they stay sharp at every size.
// Everything on them is example data.

const HOURS = ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
const VISIT = "Service visit";
const CHECK = "Site check";
const DELIVERY = "Delivery";
const REQUEST = "New request";
/** The week: one row per hour, Monday to Friday. */
const WEEK = [
  [VISIT, "", CHECK, "", VISIT],
  ["", REQUEST, "", DELIVERY, ""],
  [DELIVERY, "", "", REQUEST, ""],
  ["", "", "", "", ""],
  ["", CHECK, REQUEST, "", DELIVERY],
  [VISIT, "", DELIVERY, CHECK, ""],
  ["", DELIVERY, "", "", ""],
];

const ROLES = [
  ["Sales", "Change", "See", "See"],
  ["Purchasing", "Change", "Change", "See"],
  ["Stock", "Change", "Change", "No access"],
  ["Finance", "Change", "No access", "Change"],
  ["People", "Change", "No access", "No access"],
  ["Reports", "See", "See", "See"],
];

/** Posting days of the example month: p is a planned post, q a notice. */
const POSTS: [number, string?, ("p" | "q")?][] = [
  [1, "New stock", "p"],
  [2],
  [3, "Opening hours", "q"],
  [4],
  [5, "How it is made", "p"],
  [8],
  [9, "Customer question", "p"],
  [10],
  [11, "Behind the counter", "p"],
  [12],
  [15, "Holiday notice", "q"],
  [16],
  [17, "Product close up", "p"],
  [18],
  [19, "Weekend offer", "p"],
];

function Software() {
  return (
    <>
      <p className={styles.h}>
        Bookings <small>example screen</small>
      </p>
      <div className={styles.cal}>
        <span className={styles.hour} />
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
          <span key={d} className={`${styles.day} ${i > 2 ? styles.x : ""}`}>
            {d}
          </span>
        ))}
        {HOURS.map((h, r) => [
          <span key={h} className={styles.hour}>
            {h}
          </span>,
          ...WEEK[r].map((e, i) => (
            <span key={`${h}-${i}`} className={`${e ? (e === REQUEST ? styles.o : styles.e) : ""} ${i > 2 ? styles.x : ""}`}>
              {e}
            </span>
          )),
        ])}
      </div>
      <p className={styles.note}>Requests from the website land in the calendar by themselves.</p>
    </>
  );
}

function Erp() {
  return (
    <>
      <p className={styles.h}>
        Roles and permissions <small>example screen</small>
      </p>
      <table>
        <thead>
          <tr>
            {["Part", "Owner", "Store", "Accounts"].map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROLES.map(([part, ...cells]) => (
            <tr key={part}>
              <td>{part}</td>
              {cells.map((c, i) => (
                <td key={i} className={c === "Change" ? styles.yes : c === "No access" ? styles.no : undefined}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>You decide who sees and changes what. The history shows who changed a figure, and when.</p>
    </>
  );
}

function Websites() {
  return (
    <>
      <div className={styles.bar}>
        <b>Example Storage</b>
        <span>Space</span>
        <span>Prices</span>
        <span>Contact</span>
      </div>
      <div className={styles.pic}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/wc/warehouse-960.webp" alt="Boxes on high shelves in a warehouse" width={960} height={639} loading="lazy" decoding="async" />
        <p>Room for your stock, from one pallet up.</p>
      </div>
      <div className={styles.cols}>
        <p>
          <b>Find</b>Clear titles that search engines can read.
        </p>
        <p>
          <b>Load</b>Light pages for a weak phone connection.
        </p>
        <p>
          <b>Edit</b>Change the text yourself, any day.
        </p>
      </div>
    </>
  );
}

function Shopify() {
  return (
    <div className={styles.pay}>
      <div>
        <p className={styles.h}>Checkout</p>
        <div className={styles.fld}>
          <small>Deliver to</small>Galle Road, Colombo
        </div>
        <div className={styles.fld}>
          <small>Delivery</small>Standard
        </div>
        <div className={styles.fld}>
          <small>Payment</small>Card or cash on delivery
        </div>
        <span className={`btn ${styles.payBtn}`}>Pay Rs 6,150</span>
      </div>
      <div className={styles.sum}>
        <p className={styles.h}>
          Your order <small>example</small>
        </p>
        <p>
          <span>Black tea 250 g, 2</span>
          <span>3,700</span>
        </p>
        <p>
          <span>Green tea 100 g, 1</span>
          <span>2,100</span>
        </p>
        <p>
          <span>Delivery</span>
          <span>350</span>
        </p>
        <p className={styles.sumTotal}>
          <span>Total</span>
          <span>Rs 6,150</span>
        </p>
      </div>
    </div>
  );
}

function Marketing() {
  return (
    <>
      <p className={styles.h}>
        Monthly report <small>example data</small>
      </p>
      <svg viewBox="0 0 560 210" role="img" aria-label="Example chart: visits from search rising over six months" className={styles.chart}>
        <g stroke="#d3dcea">
          <path d="M0 20H560M0 75H560M0 130H560M0 185H560" />
        </g>
        <path d="M20 160L124 150 228 156 332 118 436 96 540 52" fill="none" stroke="#1e356a" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M20 172L124 168 228 150 332 152 436 138 540 130" fill="none" stroke="#f26a21" strokeWidth="3.5" strokeLinejoin="round" />
        <g fontSize="14" fill="#46536f" textAnchor="middle">
          <text x="24" y="205">Jul</text>
          <text x="124" y="205">Aug</text>
          <text x="228" y="205">Sep</text>
          <text x="332" y="205">Oct</text>
          <text x="436" y="205">Nov</text>
          <text x="536" y="205">Dec</text>
        </g>
        <g fontSize="15" fontWeight="600" textAnchor="end">
          <text x="520" y="42" fill="#1e356a">
            Search
          </text>
          <text x="540" y="120" fill="#c44c0b">
            Ads
          </text>
        </g>
      </svg>
      <p className={styles.note}>
        <b>What we did.</b> Rewrote four pages around questions people search for.
      </p>
      <p className={styles.note}>
        <b>What we do next.</b> Pause the ad that brings visits but no requests.
      </p>
    </>
  );
}

function Social() {
  return (
    <>
      <p className={styles.h}>
        Posting plan <small>example month</small>
      </p>
      <div className={styles.month}>
        {POSTS.map(([day, post, kind]) => (
          <div key={day} className={kind ? styles[kind] : undefined}>
            <b>{day}</b>
            {post}
          </div>
        ))}
      </div>
      <p className={styles.note}>You see the plan before the first post goes out.</p>
    </>
  );
}

const SCREENS = { software: Software, erp: Erp, websites: Websites, shopify: Shopify, marketing: Marketing, social: Social };

export default function ServiceScreen({ kind }: { kind: ScreenKind }) {
  const Screen = SCREENS[kind];
  return (
    <div className={`${styles.scr} ${kind === "websites" ? styles.site : ""}`}>
      <Screen />
    </div>
  );
}
