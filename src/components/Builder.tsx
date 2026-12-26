"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BallShape } from "./Ball";
import { waLink } from "./Contact";
import Glyph from "./Glyph";
import { contact } from "@/data/site";
import { businesses, MAX_PROBLEMS, parts, problems, track, type PartId } from "@/data/track";
import { reducedMotion } from "@/lib/scroll";
import styles from "./Builder.module.css";

/** Where the parts stand on the table, by how many there are, and the closed track they stand on. */
function layout(n: number) {
  if (n <= 2) {
    const xs = n === 1 ? [320] : [180, 460];
    return { slots: xs.map((x) => ({ x, y: 270 })), top: 270, bottom: 370 };
  }
  return {
    slots: [
      { x: 180, y: 185 },
      { x: 460, y: 185 },
      { x: 460, y: 385 },
      { x: 180, y: 385 },
    ].slice(0, n),
    top: 185,
    bottom: 385,
  };
}

const loop = (top: number, bottom: number) => {
  const r = Math.min(60, (bottom - top) / 2);
  return `M${50 + r} ${top} H${590 - r} A${r} ${r} 0 0 1 590 ${top + r} V${bottom - r} A${r} ${r} 0 0 1 ${590 - r} ${bottom} H${50 + r} A${r} ${r} 0 0 1 50 ${bottom - r} V${top + r} A${r} ${r} 0 0 1 ${50 + r} ${top} Z`;
};

export default function Builder() {
  const [business, setBusiness] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [fields, setFields] = useState({ name: "", company: "", about: "" });
  const [note, setNote] = useState("");
  const [fallback, setFallback] = useState("");
  const table = useRef<SVGSVGElement>(null);
  const run = useRef<SVGPathElement>(null);
  const ball = useRef<SVGGElement>(null);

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

  const { slots, top, bottom } = layout(plan.length);
  const d = loop(top, bottom);

  // the ball rolls over the visitor's own track, only while it is on screen
  useEffect(() => {
    const path = run.current!;
    const orb = ball.current!;
    let frame = 0;
    let visible = false;
    const length = path.getTotalLength();
    const put = (l: number) => {
      const p = path.getPointAtLength(l % length);
      orb.setAttribute("transform", `translate(${p.x} ${p.y - 16}) rotate(${(l / 16) * 57.3})`);
    };
    put(length * 0.04);
    if (reducedMotion() || !plan.length) return;
    const step = (now: number) => {
      put(now * 0.16);
      frame = requestAnimationFrame(step);
    };
    const see = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      if (visible) frame = requestAnimationFrame(step);
      else cancelAnimationFrame(frame);
    });
    see.observe(table.current!);
    return () => {
      see.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [d, plan.length]);

  const text = () =>
    [
      `${track.subject} (from trywebcraftify.com)`,
      "",
      shop && `${track.q1} ${shop.label}`,
      picked.length > 0 &&
        `${track.q2} ${problems.filter((p) => picked.includes(p.id)).map((p) => p.label).join(", ")}`,
      "",
      `${track.listTitle}:`,
      ...plan.map((p, i) => `${i + 1}. ${p.name}: ${p.lines.join(" ")}`),
      "",
      fields.name && `${track.fields.name}: ${fields.name}`,
      fields.company && `${track.fields.company}: ${fields.company}`,
      fields.about && `${track.fields.line}: ${fields.about}`,
    ]
      .filter((l) => typeof l === "string")
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const ready = () => {
    if (plan.length) return true;
    setNote("Choose what you run or what slows you down first.");
    return false;
  };

  const send = (how: "whatsapp" | "email" | "copy") => async () => {
    setFallback("");
    setNote("");
    if (!ready()) return;
    if (how === "whatsapp") window.open(waLink(contact.whatsapp!, text()), "_blank", "noopener");
    else if (how === "email")
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(track.subject)}&body=${encodeURIComponent(text())}`;
    else
      try {
        await navigator.clipboard.writeText(text());
        setNote(track.copied);
      } catch {
        setNote(track.copyFailed);
        setFallback(text());
      }
  };

  const toggle = (id: string) => {
    setNote("");
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_PROBLEMS ? [...p, id] : p));
  };
  const full = picked.length >= MAX_PROBLEMS;
  const none = !contact.email && !contact.whatsapp;

  return (
    <section id="build" tabIndex={-1} className={`section white ${styles.build}`} data-bg="#ffffff" data-rail="left">
      <div className="wrap">
        <h2 className="sectionTitle">{track.title}</h2>
        <p className="lead">{track.intro}</p>
        <noscript>
          <p className={styles.noscript}>{track.noscript}</p>
        </noscript>

        <form className={styles.layout} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.choose}>
            <fieldset className={styles.q1}>
              <legend>{track.q1}</legend>
              <div className={styles.pills}>
                {businesses.map((b) => (
                  <label key={b.id} className={styles.pill}>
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
                    <span>{b.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className={styles.tray}>
              <div className={styles.board}>
                <svg ref={table} viewBox="0 0 640 440" className={styles.table} role="img" aria-label={plan.length ? `Your track: ${plan.map((p) => p.name).join(", ")}` : track.emptyTable}>
                  <path d={d} fill="none" stroke="#fff" strokeWidth="26" strokeDasharray="6 16" />
                  <path d={d} fill="none" stroke="var(--navy)" strokeWidth="15" />
                  <path ref={run} d={d} fill="none" stroke="var(--ice)" strokeWidth="7" />
                  {plan.map((p, i) => (
                    <g key={p.id} className={styles.slot} style={{ transform: `translate(${slots[i].x}px, ${slots[i].y - 5}px)` }}>
                      <g className={styles.piece}>
                        <Glyph part={p.id} />
                        {/* the same number and name as in the list */}
                        <text y="44" textAnchor="middle" className={styles.pieceName}>
                          {i + 1}. {p.name}
                        </text>
                      </g>
                    </g>
                  ))}
                  <g ref={ball}>
                    <g transform="scale(0.8)">
                      <BallShape />
                    </g>
                  </g>
                </svg>
                {!plan.length && <p className={styles.empty}>{track.emptyTable}</p>}
              </div>
            </div>

            <fieldset className={styles.q2}>
              <legend>{track.q2}</legend>
              <p id="q2hint" className={styles.hint} aria-live="polite">
                {full ? track.full : track.q2hint}
              </p>
              <div className={styles.pieces}>
                {problems.map((p) => (
                  <label key={p.id} className={styles.loose}>
                    <input
                      type="checkbox"
                      name="problem"
                      value={p.label}
                      checked={picked.includes(p.id)}
                      disabled={full && !picked.includes(p.id)}
                      onChange={() => toggle(p.id)}
                      aria-describedby="q2hint"
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className={styles.list} aria-live="polite">
            <h3>{track.listTitle}</h3>
            {plan.length ? (
              <ol>
                {plan.map((p, i) => (
                  <li key={p.id}>
                    <span className={styles.number}>{i + 1}</span>
                    <div>
                      <h4>{p.name}</h4>
                      {p.lines.map((l) => (
                        <p key={l}>{l}</p>
                      ))}
                      <p className={styles.why}>{p.why}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p>{track.emptyList}</p>
            )}
          </div>

          <div className={styles.send}>
            {(["name", "company", "about"] as const).map((key) => (
              <label key={key} className={styles.field}>
                <span>{key === "about" ? track.fields.line : track.fields[key]}</span>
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
            <div className={styles.buttons}>
              {contact.whatsapp && (
                <button type="button" className="btn" onClick={send("whatsapp")}>
                  {track.whatsapp}
                </button>
              )}
              {contact.email && (
                <button type="button" className={`btn ${contact.whatsapp ? "btnNavy" : ""}`} onClick={send("email")}>
                  {track.email}
                </button>
              )}
              {none && (
                <button type="button" className="btn" onClick={send("copy")}>
                  {track.copy}
                </button>
              )}
            </div>
            {contact.email && (
              // Without scripts the form itself goes to the mail program. The address sits on this button
              // and not on the form, because a browser reads a form that posts to "mailto:" as not secure.
              <noscript>
                <button type="submit" className="btn" formAction={`mailto:${contact.email}`} formMethod="post" formEncType="text/plain">
                  {track.email}
                </button>
              </noscript>
            )}
            <p className={styles.note} role="status">
              {note}
            </p>
            {fallback && (
              <textarea className={styles.fallback} readOnly value={fallback} rows={10} aria-label="Your plan" onFocus={(e) => e.target.select()} />
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
