// Clients: the people and companies that quotations and invoices are made for.

import { all, get, now, run } from "../db.mjs";
import { clean, html, redirect } from "../http.mjs";
import { date, invoiceState, money, round } from "../money.mjs";
import { act, area, badge, csrf, field, missing, page, problems, who } from "../view.mjs";
import { progress, projectRows } from "./projects.mjs";

const active = "/admin/clients";

function read(form) {
  const client = {
    name: clean(form.get("name"), 120),
    company: clean(form.get("company"), 120),
    email: clean(form.get("email"), 160),
    phone: clean(form.get("phone"), 60),
    address: clean(form.get("address"), 600, true),
    notes: clean(form.get("notes"), 4000, true),
  };
  const errors = [];
  if (!client.name) errors.push("Write the client's name.");
  if (client.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) errors.push("That email address does not look right.");
  return { client, errors };
}

const nextOf = (value) => (value === "quotes" || value === "invoices" ? value : "");

const form = (ctx, client, errors, action, next = "") => html`${problems(errors)}
  <form method="post" action="${action}" class="card grid">
    ${csrf(ctx)} ${next ? html`<input type="hidden" name="next" value="${next}" />` : ""}
    ${field({ label: "Name", name: "name", value: client.name, required: true, max: 120 })}
    ${field({ label: "Company", name: "company", value: client.company, max: 120 })}
    ${field({ label: "Email", name: "email", type: "email", value: client.email, max: 160 })}
    ${field({ label: "Phone or WhatsApp", name: "phone", value: client.phone, max: 60, mode: "tel" })}
    ${area({ label: "Address", name: "address", value: client.address, rows: 3, max: 600, hint: "Printed on quotations and invoices, one line under the other." })}
    ${area({ label: "Notes", name: "notes", value: client.notes, rows: 4, max: 4000, hint: "Only you see these." })}
    <div class="buttons wide">
      <button type="submit" class="btn">Save</button>
      <a class="btn ghost" href="${client.id ? `${active}/${client.id}` : active}">Cancel</a>
    </div>
  </form>`;

export default function clients(on) {
  on("GET", "/clients", (ctx) => {
    const q = clean(ctx.url.searchParams.get("q"), 80);
    const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    const rows = all(
      `SELECT c.*, (SELECT COUNT(*) FROM docs WHERE client_id = c.id AND kind = 'invoice') invoices,
              (SELECT COUNT(*) FROM docs WHERE client_id = c.id AND kind = 'quote') quotes
       FROM clients c
       WHERE ? = '' OR c.name LIKE ? OR c.company LIKE ? OR c.email LIKE ?
       ORDER BY c.name LIMIT 500`,
      q,
      like,
      like,
      like,
    );
    return page(ctx, {
      title: "Clients",
      active,
      actions: html`<a class="btn" href="${active}/new">Add a client</a>`,
      body: html`<form method="get" action="${active}" class="search" role="search">
          <label for="q" class="sr">Search clients</label>
          <input id="q" name="q" type="search" value="${q}" placeholder="Search by name, company or email" />
          <button type="submit" class="btn ghost">Search</button>
        </form>
        ${rows.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th class="num">Quotations</th>
                    <th class="num">Invoices</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(
                    (c) =>
                      html`<tr>
                        <td><a href="${active}/${c.id}">${c.name}</a>${c.company ? html`<small>${c.company}</small>` : ""}</td>
                        <td>${c.email}${c.phone ? html`<small>${c.phone}</small>` : ""}</td>
                        <td class="num">${c.quotes}</td>
                        <td class="num">${c.invoices}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty">${q ? "No client matches that." : html`No clients yet. <a href="${active}/new">Add the first one</a>`}</p>`}`,
    });
  });

  on("GET", "/clients/new", (ctx) =>
    page(ctx, { title: "New client", active, back: [active, "All clients"], body: form(ctx, {}, [], `${active}/new`, nextOf(ctx.url.searchParams.get("next"))) }),
  );
  on("POST", "/clients/new", (ctx) => {
    const { client, errors } = read(ctx.form);
    const next = nextOf(ctx.form.get("next"));
    if (errors.length) return { status: 422, body: page(ctx, { title: "New client", active, body: form(ctx, client, errors, `${active}/new`, next) }) };
    const id = run(
      "INSERT INTO clients (name, company, email, phone, address, notes, created) VALUES (?, ?, ?, ?, ?, ?, ?)",
      client.name,
      client.company,
      client.email,
      client.phone,
      client.address,
      client.notes,
      now(),
    );
    // a quotation or an invoice was waiting for this client
    return redirect(next ? `/admin/${next}/new?client=${id}` : `${active}/${id}?ok=added`);
  });

  on("GET", "/clients/:id", (ctx) => {
    const client = get("SELECT * FROM clients WHERE id = ?", ctx.ids[0]);
    if (!client) return missing(ctx, "This client");
    const papers = all(
      `SELECT d.*, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = d.id) paid
       FROM docs d WHERE d.client_id = ? ORDER BY d.date DESC, d.id DESC`,
      client.id,
    );
    const todo = all("SELECT * FROM tasks WHERE client_id = ? AND done = 0 ORDER BY due = '', due, id", client.id);
    const work = projectRows(ctx.today, "WHERE p.client_id = ?", client.id);
    const list = (kind, path) => {
      const rows = papers.filter((d) => d.kind === kind);
      return rows.length
        ? html`<div class="card table">
            <table>
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th class="num">Total</th>
                  ${kind === "invoice" ? html`<th class="num">Open</th>` : ""}
                </tr>
              </thead>
              <tbody>
                ${rows.map(
                  (d) =>
                    html`<tr>
                      <td><a href="/admin/${path}/${d.id}">${d.number}</a>${d.title ? html`<small>${d.title}</small>` : ""}</td>
                      <td>${date(d.date)}</td>
                      <td>${badge(kind === "invoice" ? invoiceState(d, d.paid, ctx.today) : d.status)}</td>
                      <td class="num">${kind === "invoice" ? money(d.total, d.currency) : `${d.currency} ${round(d.total)}`}</td>
                      ${kind === "invoice" ? html`<td class="num">${d.status === "sent" ? money(d.total - d.paid, d.currency) : ""}</td>` : ""}
                    </tr>`,
                )}
              </tbody>
            </table>
          </div>`
        : html`<p class="empty small">None yet.</p>`;
    };
    return page(ctx, {
      title: who(client),
      active,
      back: [active, "All clients"],
      actions: html`<a class="btn" href="/admin/quotes/new?client=${client.id}">New quotation</a>
        <a class="btn" href="/admin/invoices/new?client=${client.id}">New invoice</a>
        <a class="btn ghost" href="/admin/projects/new?client=${client.id}">New project</a>
        <a class="btn ghost" href="${active}/${client.id}/edit">Edit</a>`,
      body: html`<div class="card facts">
          <dl>
            ${client.email ? html`<div><dt>Email</dt><dd><a href="mailto:${client.email}">${client.email}</a></dd></div>` : ""}
            ${client.phone ? html`<div><dt>Phone</dt><dd>${client.phone}</dd></div>` : ""}
            ${client.address ? html`<div><dt>Address</dt><dd class="pre">${client.address}</dd></div>` : ""}
            ${client.notes ? html`<div><dt>Notes</dt><dd class="pre">${client.notes}</dd></div>` : ""}
            <div><dt>Added</dt><dd>${date(client.created)}</dd></div>
          </dl>
        </div>
        <h2>Projects</h2>
        ${work.length
          ? html`<ul class="card lines">
              ${work.map(
                (p) =>
                  html`<li>
                    <a href="/admin/projects/${p.id}">${p.name}</a> ${badge(p.status)}
                    <small>${progress(p)}${p.deadline ? html` · due ${date(p.deadline)}` : ""}</small>
                  </li>`,
              )}
            </ul>`
          : html`<p class="empty small">None yet.</p>`}
        <h2>Invoices</h2>
        ${list("invoice", "invoices")}
        <h2>Quotations</h2>
        ${list("quote", "quotes")}
        <h2>Open tasks</h2>
        ${todo.length
          ? html`<ul class="card lines">
              ${todo.map((t) => html`<li><a href="/admin/tasks/${t.id}">${t.title}</a>${t.due ? html`<small>Due ${date(t.due)}</small>` : ""}</li>`)}
            </ul>`
          : html`<p class="empty small">None. <a href="/admin/tasks?client=${client.id}">Add a task for this client</a></p>`}
        <div class="danger">
          ${act(ctx, `${active}/${client.id}/delete`, "Delete this client", { kind: "ghost bad", confirm: `Delete ${client.name}? This cannot be undone.` })}
        </div>`,
    });
  });

  on("GET", "/clients/:id/edit", (ctx) => {
    const client = get("SELECT * FROM clients WHERE id = ?", ctx.ids[0]);
    if (!client) return missing(ctx, "This client");
    return page(ctx, { title: `Edit ${client.name}`, active, back: [`${active}/${client.id}`, who(client)], body: form(ctx, client, [], `${active}/${client.id}/edit`) });
  });
  on("POST", "/clients/:id/edit", (ctx) => {
    const old = get("SELECT * FROM clients WHERE id = ?", ctx.ids[0]);
    if (!old) return missing(ctx, "This client");
    const { client, errors } = read(ctx.form);
    client.id = old.id;
    if (errors.length) return { status: 422, body: page(ctx, { title: `Edit ${old.name}`, active, body: form(ctx, client, errors, `${active}/${old.id}/edit`) }) };
    run(
      "UPDATE clients SET name = ?, company = ?, email = ?, phone = ?, address = ?, notes = ? WHERE id = ?",
      client.name,
      client.company,
      client.email,
      client.phone,
      client.address,
      client.notes,
      old.id,
    );
    return redirect(`${active}/${old.id}?ok=saved`);
  });

  on("POST", "/clients/:id/delete", (ctx) => {
    const client = get("SELECT * FROM clients WHERE id = ?", ctx.ids[0]);
    if (!client) return missing(ctx, "This client");
    if (get("SELECT COUNT(*) n FROM docs WHERE client_id = ?", client.id).n || get("SELECT COUNT(*) n FROM projects WHERE client_id = ?", client.id).n) {
      return {
        status: 409,
        body: page(ctx, {
          title: "Not deleted",
          active,
          back: [`${active}/${client.id}`, who(client)],
          body: html`<p class="notice bad" role="alert">${client.name} has quotations, invoices or projects. Delete those first, or keep the client.</p>`,
        }),
      };
    }
    run("DELETE FROM clients WHERE id = ?", client.id);
    return redirect(`${active}?ok=deleted`);
  });
}
