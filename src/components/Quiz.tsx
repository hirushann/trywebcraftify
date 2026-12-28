"use client";

import { useRef, useState } from "react";
import { home } from "@/data/site";
import { visit } from "@/lib/visit";
import styles from "./Quiz.module.css";

const words = home.know;
const items = words.items;

/**
 * "True or not?": one sentence at a time. The visitor answers and sees at once what is really the case.
 * Without scripts all sentences stand under each other with their answers.
 */
export default function Quiz() {
  const [at, setAt] = useState(0);
  const [given, setGiven] = useState<(boolean | null)[]>(() => items.map(() => null));
  const [done, setDone] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  const item = items[at];
  const mine = given[at];
  const right = given.filter((g, i) => g === items[i].answer).length;

  /** After a step the new text takes the focus, so the keyboard and a screen reader go on from there. */
  const focus = () => requestAnimationFrame(() => card.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true }));

  const answer = (a: boolean) => {
    setGiven((g) => g.map((v, i) => (i === at ? a : v)));
    visit.done("know");
    focus();
  };
  const next = () => {
    if (at === items.length - 1) setDone(true);
    else setAt(at + 1);
    focus();
  };
  const again = () => {
    setGiven(items.map(() => null));
    setAt(0);
    setDone(false);
    focus();
  };

  return (
    <div className={styles.quiz}>
      <div className={styles.card} ref={card}>
        <ol className={styles.dots} aria-hidden="true">
          {items.map((it, i) => (
            <li
              key={it.say}
              className={[given[i] === null ? "" : given[i] === it.answer ? styles.good : styles.miss, !done && i === at ? styles.now : ""].join(" ")}
            />
          ))}
        </ol>

        {done ? (
          <div key="done" className={styles.step}>
            <p className={styles.say} tabIndex={-1} data-focus>
              {words.score(right, items.length)}
            </p>
            <p className={styles.why}>{words.doneText}</p>
            <div className={styles.row}>
              <a className="btn" href="#plan">
                {words.plan}
              </a>
              <button type="button" className="btn line" onClick={again}>
                {words.again}
              </button>
            </div>
          </div>
        ) : (
          <div key={at} className={styles.step}>
            <p className={styles.count}>{words.count(at + 1, items.length)}</p>
            <p className={styles.say} tabIndex={-1} data-focus={mine === null ? "" : undefined}>
              {item.say}
            </p>

            {mine === null ? (
              <div className={styles.row}>
                <button type="button" className={`btn line ${styles.pick}`} onClick={() => answer(true)}>
                  {words.yes}
                </button>
                <button type="button" className={`btn line ${styles.pick}`} onClick={() => answer(false)}>
                  {words.no}
                </button>
              </div>
            ) : (
              <div className={styles.result}>
                <p className={`${styles.verdict} ${mine === item.answer ? styles.good : styles.miss}`} tabIndex={-1} data-focus>
                  {mine === item.answer ? words.right : words.wrong} {item.answer ? words.isTrue : words.isNot}
                </p>
                <p className={styles.why}>{item.why}</p>
                <div className={styles.row}>
                  <button type="button" className="btn" onClick={next}>
                    {at === items.length - 1 ? words.last : words.next}
                  </button>
                  <a className="link" href={item.href}>
                    {item.link}
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* without scripts: every sentence with its answer */}
      <ol className={styles.all}>
        {items.map((it) => (
          <li key={it.say}>
            <h3>{it.say}</h3>
            <p>
              <b>{it.answer ? words.isTrue : words.isNot}</b> {it.why}{" "}
              <a className="link" href={it.href}>
                {it.link}
              </a>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
