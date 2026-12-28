"use client";

import { useEffect, useRef, useState } from "react";
import { visit } from "@/lib/visit";
import styles from "./OrderDemo.module.css";

// The working system: a small shop with three items. All figures are example data.
const ITEMS = [
  { name: "Black tea, 250 g", price: 1850, stock: 42, reorder: 15 },
  { name: "Green tea, 100 g", price: 2100, stock: 17, reorder: 12 },
  { name: "Gift box", price: 4500, stock: 9, reorder: 6 },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"];
const STEPS = ["Order saved in sales", "Stock counted down", "Invoice made and sent", "Report up to date"];
/** The most of one item in one order. */
const MOST = 9;
/** Time between two departments showing the new order, in milliseconds. */
const GAP = 650;

type Order = { no: number; from: string; amount: number };
/** The one record that every department reads. */
type Rec = { orders: Order[]; left: number[]; due: number; week: number[] };

const startRec = (): Rec => ({
  orders: [
    { no: 1047, from: "Shop counter", amount: 6350 },
    { no: 1046, from: "Website", amount: 4500 },
    { no: 1045, from: "WhatsApp", amount: 3700 },
  ],
  left: ITEMS.map((i) => i.stock),
  due: 86400,
  week: [31200, 27800, 35400, 29900, 41300, 38600, 18500],
});
const startQty = [2, 1, 0];
const calm = { sales: 0, stock: [false, false, false], money: 0 };

const rs = (n: number) => "Rs " + n.toLocaleString("en-US");
const sum = (qty: number[]) => qty.reduce((t, q, i) => t + q * ITEMS[i].price, 0);

export default function OrderDemo({ title, hint, heading = false }: { title: string; hint: string; heading?: boolean }) {
  const [qty, setQty] = useState(startQty);
  // the record changes at once; each department shows it a moment after the one before
  const [rec, setRec] = useState(startRec);
  const [sales, setSales] = useState(rec);
  const [stock, setStock] = useState(rec);
  const [money, setMoney] = useState(rec);
  const [report, setReport] = useState(rec);
  const [lit, setLit] = useState(0);
  /** What changed last, so it can light up for a moment. */
  const [hot, setHot] = useState(calm);

  const form = useRef<HTMLFormElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const touched = useRef(false);
  const now = useRef({ qty, rec });
  useEffect(() => {
    now.current = { qty, rec };
  }, [qty, rec]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const place = () => {
    const { qty: q, rec: r } = now.current;
    const amount = sum(q);
    if (!amount) return;
    stop();
    setLit(0);
    const no = r.orders[0].no + 1;
    const next: Rec = {
      orders: [{ no, from: "Website", amount }, ...r.orders],
      left: r.left.map((l, i) => Math.max(0, l - q[i])),
      due: r.due + amount,
      week: r.week.map((w, i) => (i === 6 ? w + amount : w)),
    };
    const left = q.map((n, i) => Math.min(n, next.left[i]));
    now.current = { qty: left, rec: next };
    setRec(next);
    setQty(left);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = [
      () => (setSales(next), setHot((h) => ({ ...h, sales: no }))),
      () => (setStock(next), setHot((h) => ({ ...h, stock: q.map((n) => n > 0) }))),
      () => (setMoney(next), setHot((h) => ({ ...h, money: no }))),
      () => setReport(next),
    ];
    show.forEach((f, i) =>
      timers.current.push(
        setTimeout(
          () => {
            f();
            setLit(i + 1);
          },
          still ? 0 : 150 + i * GAP,
        ),
      ),
    );
  };

  const reset = () => {
    stop();
    const r = startRec();
    now.current = { qty: startQty, rec: r };
    setQty(startQty);
    for (const set of [setRec, setSales, setStock, setMoney, setReport]) set(r);
    setHot(calm);
    setLit(0);
  };

  // one order runs by itself, once, so visitors see what happens
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>;
    const see = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        see.disconnect();
        wait = setTimeout(() => touched.current || place(), 1200);
      },
      { threshold: 0.6 },
    );
    see.observe(form.current!);
    return () => {
      see.disconnect();
      clearTimeout(wait);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (i: number, d: 1 | -1) => (e: React.MouseEvent<HTMLButtonElement>) => {
    touched.current = true;
    const n = qty[i] + d;
    setQty(qty.map((q, k) => (k === i ? n : q)));
    // when this button switches off, the focus moves to the other one
    const other = e.currentTarget.parentElement!.querySelector<HTMLButtonElement>(d > 0 ? "button:first-child" : "button:last-child");
    if (d > 0 ? n >= Math.min(MOST, rec.left[i]) : n === 0) other?.focus();
  };

  const total = sum(qty);
  const latest = money.orders[0];
  const top = Math.max(48000, ...report.week);
  const Title = heading ? "h2" : "p";

  return (
    <section className={styles.system} aria-label="Working demo of a small business system">
      <div className={styles.sysHead}>
        <Title className={styles.sysTitle}>{title}</Title>
        <span>{hint}</span>
        <button
          type="button"
          onClick={() => {
            touched.current = true;
            reset();
          }}
        >
          Start again
        </button>
      </div>

      <div className={styles.sysBody}>
        <form
          ref={form}
          className={`${styles.pane} ${styles.order}`}
          onSubmit={(e) => {
            e.preventDefault();
            touched.current = true;
            visit.done("demo");
            place();
          }}
        >
          <h3>Online shop</h3>
          <div>
            {ITEMS.map((item, i) => (
              <div key={item.name} className={styles.item}>
                <b>{item.name}</b>
                <i>{rec.left[i] ? rs(item.price) : "Out of stock"}</i>
                <span className={styles.step}>
                  <button type="button" aria-label={`One less: ${item.name}`} disabled={!qty[i]} onClick={change(i, -1)}>
                    −
                  </button>
                  <output>{qty[i]}</output>
                  <button type="button" aria-label={`One more: ${item.name}`} disabled={qty[i] >= Math.min(MOST, rec.left[i])} onClick={change(i, 1)}>
                    +
                  </button>
                </span>
              </div>
            ))}
          </div>
          <div className={styles.total}>
            <span>Total</span>
            <span>{rs(total)}</span>
          </div>
          <button className="btn" type="submit" disabled={!total}>
            Place order
          </button>
        </form>

        <section className={styles.pane}>
          <h3>
            Sales <small>latest orders</small>
          </h3>
          <table>
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">From</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {sales.orders.slice(0, 3).map((o) => (
                <tr key={o.no} className={hot.sales === o.no ? styles.fresh : undefined}>
                  <td>{o.no}</td>
                  <td>{o.from}</td>
                  <td>{rs(o.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={styles.pane}>
          <h3>
            Stock <small>on the shelf</small>
          </h3>
          <table>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Left</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item, i) => {
                const low = stock.left[i] <= item.reorder;
                // a new key starts the light again when the same item is sold twice
                return (
                  <tr key={hot.stock[i] ? `${i}-${stock.orders[0].no}` : i} className={hot.stock[i] ? styles.fresh : undefined}>
                    <td>{item.name}</td>
                    <td>{stock.left[i]}</td>
                    <td>
                      <span className={`${styles.tag} ${low ? styles.w : ""}`}>{low ? "Reorder ready" : "Enough"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className={`${styles.pane} ${styles.b}`}>
          <h3>
            Finance <small>invoice {latest.no}</small>
          </h3>
          <dl className={styles.invoice}>
            <dt className="sr">Invoice amount</dt>
            <dd key={latest.no} className={`${styles.big} ${hot.money === latest.no ? styles.fresh : ""}`}>
              {rs(latest.amount)}
            </dd>
            <dt>Invoice status</dt>
            <dd>Sent</dd>
            <dt>Still to receive, all invoices</dt>
            <dd>{rs(money.due)}</dd>
          </dl>
        </section>

        <section className={`${styles.pane} ${styles.b}`}>
          <h3>
            Report <small>{rs(report.week[6])} today</small>
          </h3>
          <div className={styles.bars} role="img" aria-label="Sales per day this week">
            {DAYS.map((d, i) => (
              <div key={d} className={i === 6 ? styles.now : undefined}>
                <i style={{ height: `${(report.week[i] / top) * 100}px` }} />
                {d}
              </div>
            ))}
          </div>
        </section>
      </div>

      <ol className={styles.log} aria-live="polite">
        {STEPS.map((t, i) => (
          <li key={t} className={i < lit ? styles.on : undefined}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="9" />
              <path d="M5.8 10.4l2.8 2.8 5.6-6" />
            </svg>
            {t}
          </li>
        ))}
      </ol>
    </section>
  );
}
