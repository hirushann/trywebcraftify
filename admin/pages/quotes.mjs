// Quotations: made after the owner's own two-page quotation. Each line of the payment
// schedule can become an invoice.

import { all, get, now, run, settings, together } from "../db.mjs";
import { clean, html, redirect } from "../http.mjs";
import { addDays, date, invoiceState, isDate, plain, round, toCents } from "../money.mjs";
import { nextNumber, numberUsed } from "../numbers.mjs";
import { quotePaper } from "../paper.mjs";
import { parseBody, readBodyTexts, schedule, starter } from "../texts.mjs";
import { act, area, badge, choice, csrf, field, missing, page, problems, who } from "../view.mjs";
import { projectsFor } from "./projects.mjs";

const active = "/admin/quotes";
const states = ["draft", "sent", "accepted", "declined"];

const find = (id) =>
  get("SELECT d.*, c.name client_name, c.company client_company FROM docs d JOIN clients c ON c.id = d.client_id WHERE d.id = ? AND d.kind = 'quote'", id);

function read(form, id = 0) {
  const doc = {
    id,
    client_id: Number(form.get("client_id")) || 0,
    number: clean(form.get("number"), 40),
    title: clean(form.get("title"), 160),
    date: clean(form.get("date"), 10),
    due: clean(form.get("due"), 10),
    currency: clean(form.get("currency"), 3).toUpperCase(),
    total: toCents(form.get("total")),
    totalText: clean(form.get("total"), 20),
    texts: readBodyTexts(form),
  };
  const errors = [];
  if (!get("SELECT id FROM clients WHERE id = ?", doc.client_id)) errors.push("Choose the client.");
  if (!doc.number) errors.push("Give the quotation a number.");
  else if (get("SELECT id FROM docs WHERE kind = 'quote' AND number = ? AND id <> ?", doc.number, id)) errors.push(`The number ${doc.number} is already used by another quotation.`);
  if (!isDate(doc.date)) errors.push("Choose the date.");
  if (doc.due && !isDate(doc.due)) errors.push("The valid-until date is not a date.");
  else if (doc.due && isDate(doc.date) && doc.due < doc.date) errors.push("Valid until is before the date of the quotation.");
  if (!/^[A-Z]{3}$/.test(doc.currency)) errors.push("Write the currency as three letters, such as LKR.");
  if (doc.total == null || doc.total < 0) errors.push("Write the total price as a number, such as 73000.");
  const plan = schedule(doc.texts.schedule, doc.total || 0);
  if (plan.rows.some((r) => !r.name || !r.percent)) errors.push("Each line of the payment schedule needs a name and a share, such as: Advance, on confirmation | 50");
  else if (plan.rows.length && plan.sum !== 100) errors.push(`The shares in the payment schedule add up to ${plan.sum}%, not 100%.`);
  return { doc, errors };
}

function form(ctx, doc, errors, action) {
  const clients = all("SELECT id, name, company FROM clients ORDER BY name");
  if (!clients.length) {
    return html`<p class="empty">A quotation is made for a client. <a href="/admin/clients/new?next=quotes">Add the client first</a></p>`;
  }
  const t = doc.texts;
  return html`${problems(errors)}
    <form method="post" action="${action}" class="stack">
      ${csrf(ctx)}
      <fieldset class="card grid">
        <legend>The basics</legend>
        ${choice({ label: "Client", name: "client_id", value: doc.client_id, required: true, empty: "Choose a client", options: clients.map((c) => [c.id, who(c)]) })}
        ${field({ label: "Quotation no.", name: "number", value: doc.number, required: true, max: 40 })}
        ${field({ label: "What it is for", name: "title", value: doc.title, max: 160, wide: true, hint: "Printed under the word Quotation. For example: Website design and development" })}
        ${field({ label: "Date", name: "date", type: "date", value: doc.date, required: true })}
        ${field({ label: "Valid until", name: "due", type: "date", value: doc.due })}
        ${field({ label: "Currency", name: "currency", value: doc.currency, required: true, max: 3, pattern: "[A-Za-z]{3}" })}
        ${field({ label: "Total price", name: "total", value: doc.totalText ?? "", required: true, mode: "decimal", max: 20, hint: "The one price of the whole package." })}
      </fieldset>

      <fieldset class="card grid">
        <legend>Page 1: the offer</legend>
        ${area({ label: "Project overview", name: "overview", value: t.overview, rows: 4, max: 1500 })}
        ${field({ label: "Heading above the package", name: "package_title", value: t.package_title, max: 80, wide: true })}
        ${field({ label: "First list, heading", name: "group1_title", value: t.group1_title, max: 60 })}
        ${field({ label: "Second list, heading", name: "group2_title", value: t.group2_title, max: 60 })}
        <div class="pairs wide">
          ${area({ label: "First list", name: "group1", value: t.group1, rows: 7, max: 800, hint: "One per line. Each line gets a tick." })}
          ${area({ label: "Second list", name: "group2", value: t.group2, rows: 7, max: 800, hint: "One per line." })}
        </div>
        ${field({ label: "Word above the price", name: "price_label", value: t.price_label, max: 60 })}
        ${field({ label: "Line under the price", name: "price_note", value: t.price_note, max: 80 })}
        ${field({ label: "Last line in the price box", name: "price_extra", value: t.price_extra, max: 120, wide: true })}
        ${area({ label: "Three strong points", name: "highlights", value: t.highlights, rows: 3, max: 800, hint: "One per line, as: title | text" })}
        ${area({ label: "Next steps", name: "steps", value: t.steps, rows: 3, max: 600, hint: "One per line, as: title | text. {first} becomes the first payment of the schedule." })}
      </fieldset>

      <fieldset class="card grid">
        <legend>Page 2: payment and terms</legend>
        ${area({ label: "Payment schedule", name: "schedule", value: t.schedule, rows: 3, max: 600, hint: "One per line, as: milestone | share in percent. The shares must add up to 100. Each line can become an invoice later." })}
        ${area({ label: "Delivery timeline", name: "timeline", value: t.timeline, rows: 4, max: 600, hint: "One per line, as: when | what. For example: Week 1 | Discovery & planning" })}
        ${field({ label: "Line above the add-ons", name: "addons_note", value: t.addons_note, max: 160, wide: true })}
        ${area({ label: "Optional add-ons", name: "addons", value: t.addons, rows: 5, max: 2000, hint: "One per line, as: name | what it is | price" })}
        ${area({ label: "Not included", name: "excluded", value: t.excluded, rows: 4, max: 1200, hint: "One per line." })}
        ${area({ label: "Terms & conditions", name: "terms", value: t.terms, rows: 5, max: 2000, hint: "One per line. {valid} becomes the valid-until date." })}
      </fieldset>

      <div class="buttons">
        <button type="submit" class="btn">Save</button>
        <a class="btn ghost" href="${doc.id ? `${active}/${doc.id}` : active}">Cancel</a>
      </div>
    </form>`;
}

const save = (doc) => [doc.number, doc.client_id, doc.title, doc.date, doc.due, doc.currency, doc.total, JSON.stringify(doc.texts)];

/** Makes the invoice for one line of a quotation's payment schedule. Gives back its id. */
function invoiceFor(quote, part, row, today) {
  const s = settings();
  const number = nextNumber("invoice", s, today);
  const days = parseInt(s.invoice_days, 10);
  const id = run(
    `INSERT INTO docs (kind, number, client_id, title, date, due, currency, total, from_id, from_part, created)
     VALUES ('invoice', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    number,
    quote.client_id,
    quote.title,
    today,
    days > 0 ? addDays(today, days) : "",
    quote.currency,
    row.amount,
    quote.id,
    part,
    now(),
  );
  run(
    "INSERT INTO items (doc_id, position, description, detail, qty, unit, price, amount) VALUES (?, 0, ?, ?, 1, '', ?, ?)",
    id,
    quote.title || `Quotation ${quote.number}`,
    `${row.name} (${row.percent}%) · Quotation ${quote.number}`,
    row.amount,
    row.amount,
  );
  numberUsed("invoice", number, s, today);
  return id;
}

export default function quotes(on) {
  on("GET", "/quotes", (ctx) => {
    const show = ctx.url.searchParams.get("show") || "all";
    const rows = all(
      `SELECT d.*, c.name, c.company FROM docs d JOIN clients c ON c.id = d.client_id
       WHERE d.kind = 'quote' ORDER BY d.date DESC, d.id DESC LIMIT 500`,
    );
    const seen = states.includes(show) ? rows.filter((d) => d.status === show) : rows;
    return page(ctx, {
      title: "Quotations",
      active,
      actions: html`<a class="btn" href="${active}/new">New quotation</a>`,
      body: html`<nav class="tabs" aria-label="Show">
          ${["all", ...states].map(
            (s) =>
              html`<a href="${active}${s === "all" ? "" : `?show=${s}`}" ${s === show || (s === "all" && !states.includes(show)) ? html`aria-current="true"` : ""}
                >${s[0].toUpperCase() + s.slice(1)} <span>${s === "all" ? rows.length : rows.filter((d) => d.status === s).length}</span></a
              >`,
          )}
        </nav>
        ${seen.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>Number</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Valid until</th>
                    <th>Status</th>
                    <th class="num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${seen.map(
                    (d) =>
                      html`<tr>
                        <td><a href="${active}/${d.id}">${d.number}</a>${d.title ? html`<small>${d.title}</small>` : ""}</td>
                        <td><a href="/admin/clients/${d.client_id}">${who(d)}</a></td>
                        <td>${date(d.date)}</td>
                        <td>${date(d.due)}${d.status === "sent" && d.due && d.due < ctx.today ? html`<small class="late">Passed</small>` : ""}</td>
                        <td>${badge(d.status)}</td>
                        <td class="num">${d.currency} ${round(d.total)}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty">${rows.length ? "None with this status." : html`No quotations yet. <a href="${active}/new">Make the first one</a>`}</p>`}`,
    });
  });

  on("GET", "/quotes/new", (ctx) => {
    const s = settings();
    const days = parseInt(s.quote_days, 10);
    const doc = {
      client_id: Number(ctx.url.searchParams.get("client")) || 0,
      number: nextNumber("quote", s, ctx.today),
      title: "",
      date: ctx.today,
      due: days > 0 ? addDays(ctx.today, days) : "",
      currency: s.currency,
      texts: { ...starter },
    };
    return page(ctx, { title: "New quotation", active, back: [active, "All quotations"], body: form(ctx, doc, [], `${active}/new`) });
  });
  on("POST", "/quotes/new", (ctx) => {
    const { doc, errors } = read(ctx.form);
    if (errors.length) return { status: 422, body: page(ctx, { title: "New quotation", active, body: form(ctx, doc, errors, `${active}/new`) }) };
    const id = together(() => {
      const made = run("INSERT INTO docs (kind, number, client_id, title, date, due, currency, total, body, created) VALUES ('quote', ?, ?, ?, ?, ?, ?, ?, ?, ?)", ...save(doc), now());
      numberUsed("quote", doc.number, settings(), ctx.today);
      return made;
    });
    return redirect(`${active}/${id}?ok=saved`);
  });

  on("GET", "/quotes/:id", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This quotation");
    const client = get("SELECT * FROM clients WHERE id = ?", doc.client_id);
    const s = settings();
    const plan = schedule(parseBody(doc.body).schedule, doc.total);
    const invoices = all(
      "SELECT d.*, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = d.id) paid FROM docs d WHERE d.kind = 'invoice' AND d.from_id = ?",
      doc.id,
    );
    const mail = client.email
      ? `mailto:${client.email}?subject=${encodeURIComponent(`Quotation ${doc.number} from ${s.business_name}`)}&body=${encodeURIComponent(
          `Hello ${client.name},\n\nPlease find our quotation ${doc.number} attached.${doc.due ? `\nIt is valid until ${date(doc.due)}.` : ""}\n\n${s.prepared_name || s.business_name}`,
        )}`
      : "";
    const missingSetup = !s.business_address || !s.bank_number || !s.prepared_name;
    const project = doc.project_id ? get("SELECT id, name, status FROM projects WHERE id = ?", doc.project_id) : null;
    const open = project ? [] : projectsFor(doc);
    return page(ctx, {
      title: `Quotation ${doc.number}`,
      active,
      back: [active, "All quotations"],
      actions: html`<button type="button" class="btn" data-print>Print or save as PDF</button>
        <a class="btn ghost" href="${active}/${doc.id}/edit">Edit</a>`,
      body: html`<div class="doc">
        <p class="jump"><a href="#paper">See the quotation itself</a></p>
        <div class="sheets" id="paper">${quotePaper(doc, client, s)}</div>
        <aside class="panel">
          ${missingSetup
            ? html`<p class="notice warn">Your address, your name or your bank details are still empty, so they are missing on this paper. <a href="/admin/settings">Fill them in under Settings</a></p>`
            : ""}
          <section class="card">
            <h2>Status ${badge(doc.status)}</h2>
            <p class="for">For <a href="/admin/clients/${client.id}">${who(client)}</a></p>
            <div class="buttons col">
              ${doc.status === "draft" ? act(ctx, `${active}/${doc.id}/status`, "Mark as sent", { kind: "", fields: { status: "sent" } }) : ""}
              ${doc.status === "sent"
                ? html`${act(ctx, `${active}/${doc.id}/status`, "Mark as accepted", { kind: "", fields: { status: "accepted" } })}
                  ${act(ctx, `${active}/${doc.id}/status`, "Mark as declined", { fields: { status: "declined" } })}`
                : ""}
              ${doc.status !== "draft" ? act(ctx, `${active}/${doc.id}/status`, "Back to draft", { fields: { status: "draft" } }) : ""}
              ${mail ? html`<a class="btn ghost" href="${mail}">Write the email</a>` : ""}
            </div>
            ${mail ? html`<p class="hint">Save the PDF first and attach it to the email yourself.</p>` : ""}
          </section>
          <section class="card">
            <h2>Project ${project ? badge(project.status) : ""}</h2>
            ${project
              ? html`<p class="for"><a href="/admin/projects/${project.id}">${project.name}</a></p>
                  <p class="hint">Its tasks and deadlines are on the project's page.</p>`
              : html`${doc.status === "accepted"
                    ? html`<div class="buttons col">${act(ctx, `${active}/${doc.id}/project`, "Start the project", { kind: "" })}</div>
                        <p class="hint">Makes a project for ${who(client)} with this quotation on it.</p>`
                    : html`<p class="hint">Once this quotation is accepted, you can start its project here.</p>`}
                  ${open.length
                    ? html`<form method="post" action="${active}/${doc.id}/connect" class="stack tight">
                        ${csrf(ctx)}
                        ${choice({ label: "Or put it on a project you have", name: "project_id", required: true, wide: true, empty: "Choose a project", options: open.map((p) => [p.id, p.name]) })}
                        <button type="submit" class="btn ghost">Connect</button>
                      </form>`
                    : ""}`}
          </section>
          ${plan.rows.length
            ? html`<section class="card">
                <h2>Invoices from this quotation</h2>
                <ul class="parts">
                  ${plan.rows.map((row, i) => {
                    const made = invoices.find((d) => d.from_part === i);
                    return html`<li>
                      <p><b>${row.name}</b><span>${row.percent}% · ${doc.currency} ${round(row.amount)}</span></p>
                      ${made
                        ? html`<p><a href="/admin/invoices/${made.id}">${made.number}</a> ${badge(invoiceState(made, made.paid, ctx.today))}</p>`
                        : doc.status === "declined"
                          ? ""
                          : act(ctx, `${active}/${doc.id}/invoice`, "Make the invoice", { fields: { part: i } })}
                    </li>`;
                  })}
                </ul>
              </section>`
            : ""}
          <section class="card">
            <h2>More</h2>
            <div class="buttons col">
              ${act(ctx, `${active}/${doc.id}/copy`, "Make a copy")}
              ${act(ctx, `${active}/${doc.id}/delete`, "Delete", { kind: "ghost bad", confirm: `Delete quotation ${doc.number}? This cannot be undone.` })}
            </div>
            <p class="hint">A copy keeps every text, for the next client with the same kind of work.</p>
          </section>
        </aside>
      </div>`,
    });
  });

  on("GET", "/quotes/:id/edit", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This quotation");
    return page(ctx, {
      title: `Edit ${doc.number}`,
      active,
      back: [`${active}/${doc.id}`, `Quotation ${doc.number}`],
      body: form(ctx, { ...doc, totalText: plain(doc.total), texts: parseBody(doc.body) }, [], `${active}/${doc.id}/edit`),
    });
  });
  on("POST", "/quotes/:id/edit", (ctx) => {
    const old = find(ctx.ids[0]);
    if (!old) return missing(ctx, "This quotation");
    const { doc, errors } = read(ctx.form, old.id);
    if (errors.length) return { status: 422, body: page(ctx, { title: `Edit ${old.number}`, active, body: form(ctx, doc, errors, `${active}/${old.id}/edit`) }) };
    run("UPDATE docs SET number = ?, client_id = ?, title = ?, date = ?, due = ?, currency = ?, total = ?, body = ? WHERE id = ?", ...save(doc), old.id);
    return redirect(`${active}/${old.id}?ok=saved`);
  });

  on("POST", "/quotes/:id/status", (ctx) => {
    const doc = find(ctx.ids[0]);
    const status = ctx.form.get("status");
    if (!doc || !states.includes(status)) return missing(ctx, "This quotation");
    run("UPDATE docs SET status = ? WHERE id = ?", status, doc.id);
    return redirect(`${active}/${doc.id}?ok=${status === "sent" ? "sent" : status === "accepted" && !doc.project_id ? "accepted" : "status"}`);
  });

  on("POST", "/quotes/:id/copy", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This quotation");
    const s = settings();
    const days = parseInt(s.quote_days, 10);
    const number = nextNumber("quote", s, ctx.today);
    const id = together(() => {
      const made = run(
        "INSERT INTO docs (kind, number, client_id, title, date, due, currency, total, body, created) VALUES ('quote', ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        number,
        doc.client_id,
        doc.title,
        ctx.today,
        days > 0 ? addDays(ctx.today, days) : "",
        doc.currency,
        doc.total,
        doc.body,
        now(),
      );
      numberUsed("quote", number, s, ctx.today);
      return made;
    });
    return redirect(`${active}/${id}/edit`);
  });

  on("POST", "/quotes/:id/invoice", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This quotation");
    const part = Number(ctx.form.get("part"));
    const row = schedule(parseBody(doc.body).schedule, doc.total).rows[part];
    if (!row) return missing(ctx, "This line of the payment schedule");
    const have = get("SELECT id FROM docs WHERE kind = 'invoice' AND from_id = ? AND from_part = ?", doc.id, part);
    if (have) return redirect(`/admin/invoices/${have.id}`);
    const id = together(() => invoiceFor(doc, part, row, ctx.today));
    return redirect(`/admin/invoices/${id}?ok=invoice`);
  });

  on("POST", "/quotes/:id/delete", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This quotation");
    run("DELETE FROM docs WHERE id = ?", doc.id);
    return redirect(`${active}?ok=deleted`);
  });
}
