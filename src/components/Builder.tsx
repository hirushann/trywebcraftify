"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { waLink } from "./Contact";
import { audience } from "@/data/audiences";
import { contact } from "@/data/site";
import { businesses, MAX_PROBLEMS, parts, plan as words, problems, timing, today, type PartId } from "@/data/plan";
import { useVisit, visit } from "@/lib/visit";
import styles from "./Builder.module.css";

/** The number of questions. The step after the last one shows the finished plan. */
const QUESTIONS = 5;

/**
 * Get your plan: five questions, one at a time, and a paper beside them that writes itself.
 * Nothing is stored unless the visitor sends the plan from the page itself. Without scripts all
 * questions stand under each other as one plain form.
 */
export default function Builder() {
  const { business, asked } = useVisit();
  const [step, setStep] = useState(0);
  const [back, setBack] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [have, setHave] = useState("");
  const [when, setWhen] = useState("");
  const [fields, setFields] = useState({ name: "", company: "", about: "" });
  const [note, setNote] = useState("");
  const [fallback, setFallback] = useState("");
  /** Sending from the page itself: where to answer, and how far the sending is. */
  const [reachAt, setReachAt] = useState("");
  const [sending, setSending] = useState<"" | "busy" | "sent">("");
  /** A field people never see. Only a program fills it in, and then nothing is kept. */
  const trap = useRef<HTMLInputElement>(null);

  const stage = useRef<HTMLDivElement>(null);
  /** true once the visitor has moved between questions: only then does a question take the focus. */
  const [moved, setMoved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // "Make this my plan" higher on the page: the first question is answered, so open the second
  const [seen, setSeen] = useState(asked);
  if (asked !== seen) {
    setSeen(asked);
    setBack(false);
    setStep(1);
    setMoved(true);
  }

  // a service page can send the visitor here with one problem already ticked
  useEffect(() => {
    // "/#plan-<problem>"; "/?pick=<problem>" is the older form and still works
    const pick = window.location.hash.startsWith("#plan-")
      ? window.location.hash.slice(6)
      : new URLSearchParams(window.location.search).get("pick");
    if (!pick || !problems.some((p) => p.id === pick)) return;
    const id = requestAnimationFrame(() => {
      setPicked([pick]);
      if (pick === "too-much-work") visit.business("agency");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // a new question takes the focus, so a screen reader reads it and the keyboard starts there
  useEffect(() => {
    if (!moved) return;
    stage.current?.querySelector<HTMLElement>("[data-on] [data-title]")?.focus({ preventScroll: true });
  }, [step, moved]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const shop = businesses.find((b) => b.id === business);
  const plan = useMemo(() => {
    const chosen = problems.filter((p) => picked.includes(p.id));
    // nothing ticked yet: the usual first steps for this kind of business
    if (!chosen.length) {
      const first = shop ? (audience(shop.id)?.first ?? [{ part: shop.part, text: shop.start }]) : [];
      return first.map((f) => ({ id: f.part, ...parts[f.part], lines: [f.text] }));
    }
    const ids: PartId[] = [...new Set(chosen.map((p) => p.part))];
    return ids
      .sort((a, b) => parts[a].order - parts[b].order)
      .map((id) => ({ id, ...parts[id], lines: chosen.filter((p) => p.part === id).map((p) => p.build) }));
  }, [picked, shop]);

  const text = [
    `${words.subject} (from trywebcraftify.com)`,
    "",
    shop && `${words.q1} ${shop.label}`,
    picked.length > 0 && `${words.q2} ${problems.filter((p) => picked.includes(p.id)).map((p) => p.label).join(", ")}`,
    have && `${words.q3} ${have}`,
    when && `${words.q4} ${when}`,
    "",
    `${words.listTitle}:`,
    ...plan.map((p, i) => `${i + 1}. ${p.name}: ${p.lines.join(" ")}`),
    "",
    fields.name && `${words.fields.name}: ${fields.name}`,
    fields.company && `${words.fields.company}: ${fields.company}`,
    fields.about && `${words.fields.line}: ${fields.about}`,
  ]
    .filter((l) => typeof l === "string")
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const go = (to: number) => {
    clearTimeout(timer.current);
    setNote("");
    setFallback("");
    setSending((s) => (s === "sent" ? "" : s));
    // a plan with nothing on it is not a plan: back to the first question
    if (to >= QUESTIONS && !plan.length) {
      setBack(true);
      setStep(0);
      setNote(words.chooseFirst);
      setMoved(true);
      return;
    }
    if (to >= QUESTIONS) visit.done("plan");
    setBack(to < step);
    setStep(Math.max(0, Math.min(QUESTIONS, to)));
    setMoved(true);
  };

  /** A question with one answer moves on by itself after a tap. With the keyboard the visitor presses Next. */
  const tapped = (e: React.MouseEvent) => {
    if (e.detail === 0 || !(e.target as Element).closest("label")) return;
    const next = step + 1;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(next), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320);
  };

  /** The two send buttons are links, so the message can be read before it is sent. An empty plan is not sent. */
  const check = (e: React.MouseEvent) => {
    setFallback("");
    setNote("");
    if (plan.length) return;
    e.preventDefault();
    setNote(words.chooseFirst);
  };

  /** The third way: the plan goes from this page to our own server. Only then is anything kept. */
  const sendHere = async () => {
    setFallback("");
    if (!plan.length) return setNote(words.chooseFirst);
    const to = reachAt.trim();
    const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to);
    const phone = /^[+()\d\s.-]+$/.test(to) && to.replace(/\D/g, "").length >= 7;
    if (!mail && !phone) return setNote(words.here.bad);
    setNote("");
    setSending("busy");
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contact: to,
          name: fields.name,
          company: fields.company,
          about: fields.about,
          business: shop?.label ?? "",
          problems: problems.filter((p) => picked.includes(p.id)).map((p) => p.label),
          today: have,
          timing: when,
          plan: text,
          website: trap.current?.value ?? "",
        }),
      });
      if (res.ok) return setSending("sent");
      setNote(res.status === 422 ? words.here.bad : res.status === 429 ? words.here.tooMany : words.here.failed);
    } catch {
      setNote(words.here.failed);
    }
    setSending("");
  };

  const copy = async (e: React.MouseEvent) => {
    check(e);
    if (!plan.length) return;
    try {
      await navigator.clipboard.writeText(text);
      setNote(words.copied);
    } catch {
      setNote(words.copyFailed);
      setFallback(text);
    }
  };

  const toggle = (id: string) => {
    setNote("");
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_PROBLEMS ? [...p, id] : p));
  };
  const full = picked.length >= MAX_PROBLEMS;
  const none = !contact.email && !contact.whatsapp;
  const done = step >= QUESTIONS;
  const answered = [!!shop, picked.length > 0, !!have, !!when, !!(fields.name || fields.company || fields.about)];
  const on = (n: number) => (step === n ? { "data-on": "", className: styles.on } : {});
  const input = (key: "name" | "company" | "about", placeholder: string) => (
    <input
      type="text"
      name={key}
      value={fields[key]}
      placeholder={placeholder}
      aria-label={key === "about" ? words.fields.line : words.fields[key]}
      maxLength={key === "about" ? 160 : 80}
      autoComplete={key === "name" ? "name" : key === "company" ? "organization" : "off"}
      onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
      // Enter in a text line moves on; it never sends anything
      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), go(QUESTIONS))}
    />
  );

  return (
    <section id="plan" tabIndex={-1} className={`sec navy ${styles.plan}`}>
      {/* the old name of this section, so links to it still arrive here */}
      <span id="build" className={styles.old} />
      {/* where the service pages land: one mark for each problem they can tick */}
      {problems.map((p) => (
        <span key={p.id} id={`plan-${p.id}`} className={styles.old} />
      ))}
      <div className="wrap">
        <h2>{words.title}</h2>
        <p className="lead">{words.intro}</p>
        <noscript>
          <p className={styles.noscript}>{words.noscript}</p>
        </noscript>

        <form className={`${styles.grid} ${done ? styles.final : ""}`} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.ask}>
            <div className={styles.progress}>
              <p aria-live="polite">{done ? words.ready : words.count(step + 1, QUESTIONS)}</p>
              <ol aria-hidden="true">
                {answered.map((a, i) => (
                  <li key={i} className={i === step ? styles.now : i < step || done ? styles.past : undefined} />
                ))}
              </ol>
            </div>

            <div ref={stage} className={`${styles.stage} ${back ? styles.back : ""}`}>
              <fieldset {...on(0)}>
                <legend tabIndex={-1} data-title>
                  {words.q1}
                </legend>
                <div className={styles.opts} onClick={tapped}>
                  {businesses.map((b) => (
                    <label key={b.id}>
                      <input
                        type="radio"
                        name="business"
                        value={b.label}
                        checked={business === b.id}
                        onChange={() => {
                          visit.business(b.id);
                          visit.done("you");
                          setNote("");
                        }}
                      />
                      {b.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset {...on(1)}>
                <legend tabIndex={-1} data-title>
                  {words.q2}{" "}
                  <small id="q2hint" aria-live="polite">
                    {full ? words.full : words.q2hint}
                  </small>
                </legend>
                <div className={styles.opts}>
                  {problems.map((p) => (
                    <label key={p.id}>
                      <input
                        type="checkbox"
                        name="problem"
                        value={p.label}
                        checked={picked.includes(p.id)}
                        disabled={full && !picked.includes(p.id)}
                        onChange={() => toggle(p.id)}
                        aria-describedby="q2hint"
                      />
                      {p.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset {...on(2)}>
                <legend tabIndex={-1} data-title>
                  {words.q3}
                </legend>
                <div className={styles.opts} onClick={tapped}>
                  {today.map((t) => (
                    <label key={t}>
                      <input type="radio" name="today" value={t} checked={have === t} onChange={() => setHave(t)} />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset {...on(3)}>
                <legend tabIndex={-1} data-title>
                  {words.q4}
                </legend>
                <div className={`${styles.opts} ${styles.one}`} onClick={tapped}>
                  {timing.map((t) => (
                    <label key={t}>
                      <input type="radio" name="start" value={t} checked={when === t} onChange={() => setWhen(t)} />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset {...on(4)}>
                <legend tabIndex={-1} data-title>
                  {words.q5} <small>{words.q5hint}</small>
                </legend>
                <p className={styles.sentence}>
                  <span>
                    {words.sentence.a} {input("name", "your name")}
                  </span>{" "}
                  <span>
                    {words.sentence.b} {input("company", "your company")}
                  </span>
                </p>
                <p className={styles.sentence}>
                  <span className={styles.wide}>
                    {words.sentence.c} {input("about", "write it here")}
                  </span>
                </p>
              </fieldset>

              <div {...on(QUESTIONS)} className={`${styles.ready} ${done ? styles.on : ""}`}>
                <h3 tabIndex={-1} data-title>
                  {words.ready}
                </h3>
                <p>{words.readyText}</p>
                <div className={styles.send}>
                  {contact.whatsapp && (
                    <a className="btn" href={waLink(contact.whatsapp, text)} target="_blank" rel="noopener" onClick={check}>
                      {words.whatsapp}
                    </a>
                  )}
                  {contact.email && (
                    <a
                      className={`btn ${contact.whatsapp ? "ghost" : ""}`}
                      href={`mailto:${contact.email}?subject=${encodeURIComponent(words.subject)}&body=${encodeURIComponent(text)}`}
                      onClick={check}
                    >
                      {words.email}
                    </a>
                  )}
                  {none && (
                    <button type="button" className="btn" onClick={copy}>
                      {words.copy}
                    </button>
                  )}
                </div>
                {fallback && (
                  <textarea className={styles.fallback} readOnly value={fallback} rows={10} aria-label="Your plan" onFocus={(e) => e.target.select()} />
                )}
                <div className={styles.here}>
                  {sending === "sent" ? (
                    <p className={styles.sent} role="status">
                      {words.here.sent(reachAt.trim())}
                    </p>
                  ) : (
                    <>
                      <label htmlFor="plan-reach">{words.here.title}</label>
                      <div className={styles.hereRow}>
                        <input
                          id="plan-reach"
                          type="text"
                          inputMode="email"
                          autoComplete="email"
                          maxLength={120}
                          placeholder={words.here.field}
                          value={reachAt}
                          onChange={(e) => setReachAt(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), sendHere())}
                        />
                        <button type="button" className="btn ghost" disabled={sending === "busy"} onClick={sendHere}>
                          {sending === "busy" ? words.here.busy : words.here.button}
                        </button>
                      </div>
                      <p className={styles.kept}>
                        {words.here.kept} <a href="/privacy/">{words.here.privacy}</a>
                      </p>
                      <input ref={trap} type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.trap} />
                    </>
                  )}
                </div>
              </div>
            </div>

            <p className={styles.note} role="status">
              {note}
            </p>

            <div className={styles.nav}>
              {step > 0 && (
                <button type="button" className={styles.prev} onClick={() => go(done ? 0 : step - 1)}>
                  {done ? words.change : words.back}
                </button>
              )}
              {!done && (
                <button type="button" className={`btn ${step === QUESTIONS - 1 || answered[step] ? "" : "ghost"}`} onClick={() => go(step + 1)}>
                  {step === QUESTIONS - 1 ? words.see : answered[step] ? words.next : words.skip}
                </button>
              )}
            </div>

            {contact.email && (
              // Without scripts the form itself goes to the mail program. The address sits on this button
              // and not on the form, because a browser reads a form that posts to "mailto:" as not secure.
              <noscript>
                <button type="submit" className="btn" formAction={`mailto:${contact.email}`} formMethod="post" formEncType="text/plain">
                  {words.email}
                </button>
              </noscript>
            )}
          </div>

          <aside className={styles.paper} aria-live="polite">
            <h3>{words.paper}</h3>
            <p className={styles.for}>
              {shop ? `For ${shop.label.replace(/^A/, "a")}` : words.listTitle}
              {(fields.name || fields.company) && <b>{[fields.name, fields.company].filter(Boolean).join(", ")}</b>}
            </p>
            {plan.length ? (
              <ol>
                {plan.map((p) => (
                  <li key={`${p.id} ${p.lines.join()}`}>
                    <span>
                      <b>{p.name}</b>
                      {p.lines.join(" ")}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={styles.empty}>{words.empty}</p>
            )}
            {(have || when || fields.about) && (
              <dl className={styles.facts}>
                {have && (
                  <div>
                    <dt>{words.todayLabel}</dt>
                    <dd>{have}</dd>
                  </div>
                )}
                {when && (
                  <div>
                    <dt>{words.timingLabel}</dt>
                    <dd>{when}</dd>
                  </div>
                )}
                {fields.about && (
                  <div>
                    <dt>{words.noteLabel}</dt>
                    <dd>{fields.about}</dd>
                  </div>
                )}
              </dl>
            )}
          </aside>
        </form>
      </div>
    </section>
  );
}
