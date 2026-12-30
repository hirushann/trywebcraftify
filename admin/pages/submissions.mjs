// Submissions: the plans that visitors sent from "Get your plan" on the site.

import { all, get, now, run, setting, together } from "../db.mjs";
import { html, redirect } from "../http.mjs";
import { date } from "../money.mjs";
import { act, badge, missing, page } from "../view.mjs";

const active = "/admin/submissions";
const states = ["new", "read", "done"];

const stamp = { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" };
/** A moment in the owner's time zone: "30 Dec 2026, 14:05". */
function when(iso) {
  try {
    return new Intl.DateTimeFormat("en-GB", { ...stamp, timeZone: setting("timezone") }).format(new Date(iso));
  } catch {
    return new Intl.DateTimeFormat("en-GB", stamp).format(new Date(iso));
  }
}

/** The contact a visitor left, as a link: an email address, or a number that opens WhatsApp. */
export function reach(contact) {
  if (contact.includes("@")) return html`<a href="mailto:${contact}">${contact}</a>`;
  let digits = contact.replace(/\D/g, "");
  // a local Sri Lankan number, 07x…, as WhatsApp wants it
  if (/^0\d{9}$/.test(digits)) digits = "94" + digits.slice(1);
  return html`${contact} <a href="https://wa.me/${digits}" target="_blank" rel="noopener noreferrer">Open in WhatsApp</a>`;
}

export const fresh = (limit) => all(`SELECT * FROM submissions WHERE status = 'new' ORDER BY id DESC LIMIT ${Math.trunc(limit) || 1}`);

export default function submissions(on) {
  on("GET", "/submissions", (ctx) => {
    const show = states.includes(ctx.url.searchParams.get("show")) ? ctx.url.searchParams.get("show") : "all";
    const rows = all("SELECT * FROM submissions ORDER BY id DESC LIMIT 500");
    const seen = show === "all" ? rows : rows.filter((r) => r.status === show);
    return page(ctx, {
      title: "Submissions",
      active,
      body: html`<nav class="tabs" aria-label="Show">
          ${["all", ...states].map(
            (s) =>
              html`<a href="${active}${s === "all" ? "" : `?show=${s}`}" ${s === show ? html`aria-current="true"` : ""}
                >${s[0].toUpperCase() + s.slice(1)} <span>${s === "all" ? rows.length : rows.filter((r) => r.status === s).length}</span></a
              >`,
          )}
        </nav>
        ${seen.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Business</th>
                    <th>Wants to start</th>
                    <th>Sent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${seen.map(
                    (r) =>
                      html`<tr>
                        <td><a href="${active}/${r.id}">${r.name || r.company || r.contact}</a><small>${r.name || r.company ? r.contact : ""}</small></td>
                        <td>${r.business}${r.company && r.name ? html`<small>${r.company}</small>` : ""}</td>
                        <td>${r.timing}</td>
                        <td>${date(r.created)}</td>
                        <td>${badge(r.status)}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty">${rows.length ? "None with this status." : "No plans have been sent yet. They arrive here when a visitor sends one from Get your plan on the site."}</p>`}`,
    });
  });

  on("GET", "/submissions/:id", (ctx) => {
    const row = get("SELECT * FROM submissions WHERE id = ?", ctx.ids[0]);
    if (!row) return missing(ctx, "This submission");
    // opening it is reading it
    if (row.status === "new") {
      run("UPDATE submissions SET status = 'read' WHERE id = ?", row.id);
      row.status = "read";
    }
    const client = row.client_id ? get("SELECT id, name FROM clients WHERE id = ?", row.client_id) : null;
    const fact = (label, value) => (value ? html`<div><dt>${label}</dt><dd class="pre">${value}</dd></div>` : "");
    return page(ctx, {
      title: row.name || row.company || "A sent plan",
      active,
      back: [active, "All submissions"],
      body: html`<div class="doc">
        <div>
          <div class="card facts">
            <dl>
              <div><dt>Reach them at</dt><dd>${reach(row.contact)}</dd></div>
              ${fact("Name", row.name)} ${fact("Company", row.company)} ${fact("Business", row.business)}
              ${fact("What goes wrong", row.problems.split("\n").join(", "))} ${fact("Has today", row.today)} ${fact("Wants to start", row.timing)}
              ${fact("One more thing", row.about)}
              <div><dt>Sent</dt><dd>${when(row.created)}</dd></div>
            </dl>
          </div>
          <h2>The plan they saw</h2>
          <pre class="card plan">${row.plan}</pre>
        </div>
        <aside class="panel">
          <section class="card">
            <h2>Status ${badge(row.status)}</h2>
            <div class="buttons col">
              ${row.status !== "done" ? act(ctx, `${active}/${row.id}/status`, "Mark as done", { kind: "", fields: { status: "done" } }) : act(ctx, `${active}/${row.id}/status`, "Open again", { fields: { status: "read" } })}
              ${client
                ? html`<a class="btn ghost" href="/admin/clients/${client.id}">Go to client ${client.name}</a>`
                : act(ctx, `${active}/${row.id}/client`, "Make a client from this")}
              ${act(ctx, `${active}/${row.id}/task`, "Add a task to answer")}
            </div>
          </section>
          <section class="card">
            <h2>More</h2>
            <div class="buttons col">
              ${act(ctx, `${active}/${row.id}/delete`, "Delete", { kind: "ghost bad", confirm: "Delete this submission? This cannot be undone." })}
            </div>
            <p class="hint">Delete it when the visitor asks you to. The privacy page of the site promises that.</p>
          </section>
        </aside>
      </div>`,
    });
  });

  on("POST", "/submissions/:id/status", (ctx) => {
    const status = ctx.form.get("status");
    if (!states.includes(status)) return missing(ctx);
    run("UPDATE submissions SET status = ? WHERE id = ?", status, ctx.ids[0]);
    return redirect(`${active}/${ctx.ids[0]}?ok=status`);
  });

  on("POST", "/submissions/:id/client", (ctx) => {
    const row = get("SELECT * FROM submissions WHERE id = ?", ctx.ids[0]);
    if (!row) return missing(ctx, "This submission");
    if (row.client_id && get("SELECT id FROM clients WHERE id = ?", row.client_id)) return redirect(`/admin/clients/${row.client_id}`);
    const mail = row.contact.includes("@");
    const id = together(() => {
      const made = run(
        "INSERT INTO clients (name, company, email, phone, notes, created) VALUES (?, ?, ?, ?, ?, ?)",
        row.name || row.company || row.contact,
        row.company,
        mail ? row.contact : "",
        mail ? "" : row.contact,
        [row.business && `Business: ${row.business}`, row.about && `Said: ${row.about}`, `From a plan sent on ${date(row.created)}.`].filter(Boolean).join("\n"),
        now(),
      );
      run("UPDATE submissions SET client_id = ? WHERE id = ?", made, row.id);
      return made;
    });
    return redirect(`/admin/clients/${id}?ok=client`);
  });

  on("POST", "/submissions/:id/task", (ctx) => {
    const row = get("SELECT * FROM submissions WHERE id = ?", ctx.ids[0]);
    if (!row) return missing(ctx, "This submission");
    run(
      "INSERT INTO tasks (title, notes, due, client_id, created) VALUES (?, ?, ?, ?, ?)",
      `Answer ${row.name || row.company || row.contact}`,
      `Reach them at ${row.contact}. Their plan is under Submissions.`,
      ctx.today,
      row.client_id,
      now(),
    );
    return redirect(`${active}/${row.id}?ok=task`);
  });

  on("POST", "/submissions/:id/delete", (ctx) => {
    run("DELETE FROM submissions WHERE id = ?", ctx.ids[0]);
    return redirect(`${active}?ok=deleted`);
  });
}
