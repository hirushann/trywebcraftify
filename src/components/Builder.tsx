"use client";

import { useEffect, useMemo, useState } from "react";
import { waLink } from "./Contact";
import { contact } from "@/data/site";
import { businesses, MAX_PROBLEMS, parts, plan as words, problems, type PartId } from "@/data/plan";
import styles from "./Builder.module.css";

/** Get your plan: two questions, and a paper beside them that writes itself. Nothing is stored. */
export default function Builder() {
  const [business, setBusiness] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [fields, setFields] = useState({ name: "", company: "", about: "" });
  const [note, setNote] = useState("");
  const [fallback, setFallback] = useState("");

  // a service page can send the visitor here with one problem already ticked
  useEffect(() => {
    const pick = new URLSearchParams(window.location.search).get("pick");
    if (!pick || !problems.some((p) => p.id === pick)) return;
    const id = requestAnimationFrame(() => {
      setPicked([pick]);
      if (pick === "too-much-work") setBusiness("agency");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const shop = businesses.find((b) => b.id === business);
  const plan = useMemo(() => {
    const chosen = problems.filter((p) => picked.includes(p.id));
    const ids: PartId[] = chosen.length ? [...new Set(chosen.map((p) => p.part))] : shop ? [shop.part] : [];
    return ids
      .sort((a, b) => parts[a].order - parts[b].order)
      .map((id) => {
        const lines = chosen.filter((p) => p.part === id).map((p) => p.build);
        return { id, ...parts[id], lines: lines.length ? lines : shop ? [shop.start] : [] };
      });
  }, [picked, shop]);

  const text = [
    `${words.subject} (from trywebcraftify.com)`,
    "",
    shop && `${words.q1} ${shop.label}`,
    picked.length > 0 && `${words.q2} ${problems.filter((p) => picked.includes(p.id)).map((p) => p.label).join(", ")}`,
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

  /** The two send buttons are links, so the message can be read before it is sent. An empty plan is not sent. */
  const check = (e: React.MouseEvent) => {
    setFallback("");
    setNote("");
    if (plan.length) return;
    e.preventDefault();
    setNote(words.chooseFirst);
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

  return (
    <section id="plan" tabIndex={-1} className={`sec navy ${styles.plan}`}>
      {/* the old name of this section, so links to it still arrive here */}
      <span id="build" className={styles.old} />
      <div className="wrap">
        <h2>{words.title}</h2>
        <p className="lead">{words.intro}</p>
        <noscript>
          <p className={styles.noscript}>{words.noscript}</p>
        </noscript>

        <form className={styles.grid} onSubmit={(e) => e.preventDefault()}>
          <div>
            <fieldset>
              <legend>{words.q1}</legend>
              <div className={styles.opts}>
                {businesses.map((b) => (
                  <label key={b.id}>
                    <input
                      type="radio"
                      name="business"
                      value={b.label}
                      checked={business === b.id}
                      onChange={() => {
                        setBusiness(b.id);
                        setNote("");
                      }}
                    />
                    {b.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className={styles.last}>
              <legend>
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
          </div>

          <aside className={styles.paper}>
            <div aria-live="polite">
              <h3>{words.paper}</h3>
              <p className={styles.for}>{shop ? `For ${shop.label.replace(/^A/, "a")}` : words.listTitle}</p>
              {plan.length ? (
                <ol>
                  {plan.map((p) => (
                    <li key={p.id}>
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
            </div>

            <div className={styles.fields}>
              {(["name", "company", "about"] as const).map((key) => (
                <label key={key}>
                  <span>
                    {key === "about" ? words.fields.line : words.fields[key]} <small>{words.optional}</small>
                  </span>
                  <input
                    type="text"
                    name={key}
                    value={fields[key]}
                    maxLength={key === "about" ? 160 : 80}
                    autoComplete={key === "name" ? "name" : key === "company" ? "organization" : "off"}
                    onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
                  />
                </label>
              ))}
            </div>

            <div className={styles.send}>
              {contact.whatsapp && (
                <a className="btn" href={waLink(contact.whatsapp, text)} target="_blank" rel="noopener" onClick={check}>
                  {words.whatsapp}
                </a>
              )}
              {contact.email && (
                <a
                  className={`btn ${contact.whatsapp ? "line" : ""}`}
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
            {contact.email && (
              // Without scripts the form itself goes to the mail program. The address sits on this button
              // and not on the form, because a browser reads a form that posts to "mailto:" as not secure.
              <noscript>
                <button type="submit" className="btn" formAction={`mailto:${contact.email}`} formMethod="post" formEncType="text/plain">
                  {words.email}
                </button>
              </noscript>
            )}
            <p className={styles.note} role="status">
              {note}
            </p>
            {fallback && (
              <textarea className={styles.fallback} readOnly value={fallback} rows={10} aria-label="Your plan" onFocus={(e) => e.target.select()} />
            )}
          </aside>
        </form>
      </div>
    </section>
  );
}
