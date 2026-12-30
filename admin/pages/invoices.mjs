// Invoices, laid out after the owner's own invoice, and the payments that come in for them.

import { all, get, now, run, settings, together } from "../db.mjs";
import { clean, html, redirect } from "../http.mjs";
import { addDays, date, invoiceState, isDate, money, plain, qty, sums, toCents } from "../money.mjs";
import { nextNumber, numberUsed } from "../numbers.mjs";
import { invoicePaper } from "../paper.mjs";
import { act, area, badge, choice, csrf, field, missing, page, problems, who } from "../view.mjs";

const active = "/admin/invoices";
export const methods = ["Bank transfer", "Cash", "Card", "Cheque", "Online payment", "Other"];
const MAX_LINES = 40;

const find = (id) =>
  get(
    `SELECT d.*, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = d.id) paid
     FROM docs d WHERE d.id = ? AND d.kind = 'invoice'`,
    id,
  );
const linesOf = (id) => all("SELECT * FROM items WHERE doc_id = ? ORDER BY position, id", id);

function read(form, id = 0) {
  const doc = {
    id,
    client_id: Number(form.get("client_id")) || 0,
    number: clean(form.get("number"), 40),
    title: clean(form.get("title"), 160),
    date: clean(form.get("date"), 10),
    due: clean(form.get("due"), 10),
    currency: clean(form.get("currency"), 3).toUpperCase(),
    notes: clean(form.get("notes"), 2000, true),
    discountText: clean(form.get("discount"), 20),
    taxText: clean(form.get("tax_rate"), 8),
  };
  const errors = [];
  if (!get("SELECT id FROM clients WHERE id = ?", doc.client_id)) errors.push("Choose the client.");
  if (!doc.number) errors.push("Give the invoice a number.");
  else if (get("SELECT id FROM docs WHERE kind = 'invoice' AND number = ? AND id <> ?", doc.number, id)) errors.push(`The number ${doc.number} is already used by another invoice.`);
  if (!isDate(doc.date)) errors.push("Choose the invoice date.");
  if (doc.due && !isDate(doc.due)) errors.push("The due date is not a date.");
  else if (doc.due && isDate(doc.date) && doc.due < doc.date) errors.push("The due date is before the invoice date.");
  if (!/^[A-Z]{3}$/.test(doc.currency)) errors.push("Write the currency as three letters, such as LKR.");

  doc.discount = doc.discountText ? toCents(doc.discountText) : 0;
  if (doc.discount == null || doc.discount < 0) {
    errors.push("Write the discount as an amount, such as 5000.");
    doc.discount = 0;
  }
  doc.tax_rate = doc.taxText ? Number(doc.taxText.replace("%", "")) : 0;
  if (!Number.isFinite(doc.tax_rate) || doc.tax_rate < 0 || doc.tax_rate > 100) {
    errors.push("Write the tax as a percentage, such as 18.");
    doc.tax_rate = 0;
  }

  const names = form.getAll("item_desc");
  const details = form.getAll("item_detail");
  const counts = form.getAll("item_qty");
  const units = form.getAll("item_unit");
  const prices = form.getAll("item_price");
  const items = [];
  for (let i = 0; i < Math.min(names.length, MAX_LINES); i++) {
    const item = {
      description: clean(names[i], 200),
      detail: clean(details[i], 400),
      qtyText: clean(counts[i], 12),
      unit: clean(units[i], 20),
      priceText: clean(prices[i], 20),
    };
    // a line left empty is simply not there
    if (!item.description && !item.detail && !item.priceText) continue;
    const n = item.qtyText ? Number(item.qtyText.replace(",", ".")) : 1;
    const price = toCents(item.priceText);
    const row = items.length + 1;
    if (!item.description) errors.push(`Line ${row} has no name.`);
    if (!Number.isFinite(n) || n <= 0 || n > 1_000_000) errors.push(`Line ${row}: the quantity is not a number.`);
    if (price == null) errors.push(`Line ${row}: write the price as a number, such as 40000.`);
    item.qty = Number.isFinite(n) && n > 0 ? n : 1;
    item.price = price ?? 0;
    item.amount = Math.round(item.qty * item.price);
    items.push(item);
  }
  if (!items.length) errors.push("Add at least one line.");
  doc.total = sums(doc, items).total;
  if (items.length && doc.total < 0) errors.push("The total is below zero.");
  return { doc, items, errors };
}

const line = (item = {}) => html`<tr>
  <td data-l="Item">
    <input name="item_desc" value="${item.description ?? ""}" maxlength="200" aria-label="Item" placeholder="What it is" />
    <input name="item_detail" value="${item.detail ?? ""}" maxlength="400" aria-label="Details of the item" placeholder="Details, in small print" class="small" />
  </td>
  <td data-l="Quantity"><input name="item_qty" value="${item.qtyText ?? (item.qty != null ? qty(item.qty) : "")}" inputmode="decimal" maxlength="12" aria-label="Quantity" placeholder="1" class="num" /></td>
  <td data-l="Unit"><input name="item_unit" value="${item.unit ?? ""}" maxlength="20" aria-label="Unit" placeholder="Unit" /></td>
  <td data-l="Price"><input name="item_price" value="${item.priceText ?? (item.price != null ? plain(item.price) : "")}" inputmode="decimal" maxlength="20" aria-label="Price" placeholder="0.00" class="num" /></td>
  <td class="num" data-l="Amount"><output data-amount>${item.amount != null ? money(item.amount) : ""}</output></td>
</tr>`;

function form(ctx, doc, items, errors, action) {
  const clients = all("SELECT id, name, company FROM clients ORDER BY name");
  if (!clients.length) {
    return html`<p class="empty">An invoice is made for a client. <a href="/admin/clients/new?next=invoices">Add the client first</a></p>`;
  }
  const rows = [...items];
  while (rows.length < 3) rows.push({});
  return html`${problems(errors)}
    <form method="post" action="${action}" class="stack" data-invoice>
      ${csrf(ctx)}
      <fieldset class="card grid">
        <legend>The basics</legend>
        ${choice({ label: "Client", name: "client_id", value: doc.client_id, required: true, empty: "Choose a client", options: clients.map((c) => [c.id, who(c)]) })}
        ${field({ label: "Invoice number", name: "number", value: doc.number, required: true, max: 40 })}
        ${field({ label: "Invoice date", name: "date", type: "date", value: doc.date, required: true })}
        ${field({ label: "Due date", name: "due", type: "date", value: doc.due })}
        ${field({ label: "Currency", name: "currency", value: doc.currency, required: true, max: 3, pattern: "[A-Za-z]{3}" })}
        ${field({ label: "Your own name for it", name: "title", value: doc.title, max: 160, hint: "Only you see this, in the lists." })}
      </fieldset>

      <fieldset class="card">
        <legend>Items</legend>
        <div class="scroll">
          <table class="lines">
            <thead>
              <tr>
                <th>Item</th>
                <th class="num">Quantity</th>
                <th>Unit</th>
                <th class="num">Price</th>
                <th class="num">Amount</th>
              </tr>
            </thead>
            <tbody data-lines>
              ${rows.map(line)}
            </tbody>
          </table>
        </div>
        <template data-line>${line()}</template>
        <p class="addline"><button type="button" class="btn ghost" data-add hidden>Add a line</button><span class="hint">An empty line is left out. Save to get more lines.</span></p>
        <div class="grid extra">
          ${field({ label: "Discount", name: "discount", value: doc.discountText ?? (doc.discount ? plain(doc.discount) : ""), mode: "decimal", max: 20, hint: "An amount taken off the subtotal." })}
          ${field({ label: "Tax in percent", name: "tax_rate", value: doc.taxText ?? (doc.tax_rate ? qty(doc.tax_rate) : ""), mode: "decimal", max: 8, hint: "Leave empty when you charge no tax." })}
          <p class="sum wide" aria-live="polite">Total <b data-total>${money(doc.total || 0)}</b></p>
        </div>
      </fieldset>

      <fieldset class="card grid">
        <legend>Notes</legend>
        ${area({ label: "Notes on the invoice", name: "notes", value: doc.notes, rows: 3, max: 2000, hint: "Printed under the items. For example: Advance Payment Invoice." })}
      </fieldset>

      <div class="buttons">
        <button type="submit" class="btn">Save</button>
        <a class="btn ghost" href="${doc.id ? `${active}/${doc.id}` : active}">Cancel</a>
      </div>
    </form>`;
}

function saveLines(id, items) {
  run("DELETE FROM items WHERE doc_id = ?", id);
  items.forEach((item, i) =>
    run(
      "INSERT INTO items (doc_id, position, description, detail, qty, unit, price, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      id,
      i,
      item.description,
      item.detail,
      item.qty,
      item.unit,
      item.price,
      item.amount,
    ),
  );
}

const filters = {
  all: () => true,
  open: (state) => state === "sent" || state === "part paid" || state === "overdue",
  overdue: (state) => state === "overdue",
  paid: (state) => state === "paid",
  draft: (state) => state === "draft",
};

export default function invoices(on) {
  on("GET", "/invoices", (ctx) => {
    const show = Object.hasOwn(filters, ctx.url.searchParams.get("show")) ? ctx.url.searchParams.get("show") : "all";
    const rows = all(
      `SELECT d.*, c.name, c.company, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = d.id) paid
       FROM docs d JOIN clients c ON c.id = d.client_id WHERE d.kind = 'invoice' ORDER BY d.date DESC, d.id DESC LIMIT 500`,
    ).map((d) => ({ ...d, state: invoiceState(d, d.paid, ctx.today) }));
    const seen = rows.filter((d) => filters[show](d.state));
    return page(ctx, {
      title: "Invoices",
      active,
      actions: html`<a class="btn" href="${active}/new">New invoice</a>`,
      body: html`<nav class="tabs" aria-label="Show">
          ${Object.keys(filters).map(
            (f) =>
              html`<a href="${active}${f === "all" ? "" : `?show=${f}`}" ${f === show ? html`aria-current="true"` : ""}
                >${f[0].toUpperCase() + f.slice(1)} <span>${rows.filter((d) => filters[f](d.state)).length}</span></a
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
                    <th>Due</th>
                    <th>Status</th>
                    <th class="num">Total</th>
                    <th class="num">Open</th>
                  </tr>
                </thead>
                <tbody>
                  ${seen.map(
                    (d) =>
                      html`<tr>
                        <td><a href="${active}/${d.id}">${d.number}</a>${d.title ? html`<small>${d.title}</small>` : ""}</td>
                        <td><a href="/admin/clients/${d.client_id}">${who(d)}</a></td>
                        <td>${date(d.date)}</td>
                        <td>${date(d.due)}</td>
                        <td>${badge(d.state)}</td>
                        <td class="num">${money(d.total, d.currency)}</td>
                        <td class="num">${filters.open(d.state) ? money(d.total - d.paid, d.currency) : ""}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty">${rows.length ? "None here." : html`No invoices yet. <a href="${active}/new">Make the first one</a>`}</p>`}`,
    });
  });

  on("GET", "/invoices/new", (ctx) => {
    const s = settings();
    const days = parseInt(s.invoice_days, 10);
    const doc = {
      client_id: Number(ctx.url.searchParams.get("client")) || 0,
      number: nextNumber("invoice", s, ctx.today),
      title: "",
      date: ctx.today,
      due: days > 0 ? addDays(ctx.today, days) : "",
      currency: s.currency,
      notes: "",
    };
    return page(ctx, { title: "New invoice", active, back: [active, "All invoices"], body: form(ctx, doc, [], [], `${active}/new`) });
  });
  on("POST", "/invoices/new", (ctx) => {
    const { doc, items, errors } = read(ctx.form);
    if (errors.length) return { status: 422, body: page(ctx, { title: "New invoice", active, body: form(ctx, doc, items, errors, `${active}/new`) }) };
    const id = together(() => {
      const made = run(
        "INSERT INTO docs (kind, number, client_id, title, date, due, currency, tax_rate, discount, total, notes, created) VALUES ('invoice', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        doc.number,
        doc.client_id,
        doc.title,
        doc.date,
        doc.due,
        doc.currency,
        doc.tax_rate,
        doc.discount,
        doc.total,
        doc.notes,
        now(),
      );
      saveLines(made, items);
      numberUsed("invoice", doc.number, settings(), ctx.today);
      return made;
    });
    return redirect(`${active}/${id}?ok=saved`);
  });

  on("GET", "/invoices/:id", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This invoice");
    const client = get("SELECT * FROM clients WHERE id = ?", doc.client_id);
    const items = linesOf(doc.id);
    const s = settings();
    const state = invoiceState(doc, doc.paid, ctx.today);
    const balance = doc.total - doc.paid;
    const paid = all("SELECT * FROM payments WHERE invoice_id = ? ORDER BY date, id", doc.id);
    const quote = doc.from_id ? get("SELECT id, number FROM docs WHERE id = ?", doc.from_id) : null;
    const mail = client.email
      ? `mailto:${client.email}?subject=${encodeURIComponent(`Invoice ${doc.number} from ${s.business_name}`)}&body=${encodeURIComponent(
          `Hello ${client.name},\n\nPlease find invoice ${doc.number} attached.\nTotal: ${money(doc.total, doc.currency)}${doc.due ? `\nDue: ${date(doc.due)}` : ""}\n\n${s.prepared_name || s.business_name}`,
        )}`
      : "";
    return page(ctx, {
      title: `Invoice ${doc.number}`,
      active,
      back: [active, "All invoices"],
      actions: html`<button type="button" class="btn" data-print>Print or save as PDF</button>
        <a class="btn ghost" href="${active}/${doc.id}/edit">Edit</a>`,
      body: html`<div class="doc">
        <p class="jump"><a href="#paper">See the invoice itself</a></p>
        <div class="sheets" id="paper">${invoicePaper(doc, client, items, doc.paid, s)}</div>
        <aside class="panel">
          ${!s.business_address ? html`<p class="notice warn">Your address is still empty, so it is missing on this paper. <a href="/admin/settings">Fill it in under Settings</a></p>` : ""}
          <section class="card">
            <h2>Status ${badge(state)}</h2>
            <p class="for">For <a href="/admin/clients/${client.id}">${who(client)}</a>${quote ? html`, from quotation <a href="/admin/quotes/${quote.id}">${quote.number}</a>` : ""}</p>
            <div class="buttons col">
              ${doc.status === "draft" ? act(ctx, `${active}/${doc.id}/status`, "Mark as sent", { kind: "", fields: { status: "sent" } }) : ""}
              ${doc.status === "sent" && !doc.paid ? act(ctx, `${active}/${doc.id}/status`, "Back to draft", { fields: { status: "draft" } }) : ""}
              ${doc.status === "void" ? act(ctx, `${active}/${doc.id}/status`, "Open it again", { fields: { status: "sent" } }) : ""}
              ${mail ? html`<a class="btn ghost" href="${mail}">Write the email</a>` : ""}
            </div>
            ${mail ? html`<p class="hint">Save the PDF first and attach it to the email yourself.</p>` : ""}
          </section>

          <section class="card" id="payments">
            <h2>Payments</h2>
            <dl class="mini">
              <div><dt>Total</dt><dd>${money(doc.total, doc.currency)}</dd></div>
              <div><dt>Paid</dt><dd>${money(doc.paid, doc.currency)}</dd></div>
              <div class="strong"><dt>Still open</dt><dd>${money(Math.max(balance, 0), doc.currency)}</dd></div>
            </dl>
            ${paid.length
              ? html`<ul class="parts">
                  ${paid.map(
                    (p) =>
                      html`<li>
                        <p><b>${money(p.amount, doc.currency)}</b><span>${date(p.date)}${p.method ? ` · ${p.method}` : ""}${p.reference ? ` · ${p.reference}` : ""}</span></p>
                        ${act(ctx, `${active}/${doc.id}/payments/${p.id}/delete`, "Remove", { kind: "plain", confirm: `Remove this payment of ${money(p.amount, doc.currency)}?` })}
                      </li>`,
                  )}
                </ul>`
              : ""}
            ${doc.status !== "void" && balance > 0
              ? html`<form method="post" action="${active}/${doc.id}/payments" class="stack tight">
                  ${csrf(ctx)}
                  <h3>Add a payment</h3>
                  ${field({ label: `Amount in ${doc.currency}`, name: "amount", value: plain(balance), required: true, mode: "decimal", max: 20 })}
                  ${field({ label: "Date received", name: "date", type: "date", value: ctx.today, required: true })}
                  ${choice({ label: "How", name: "method", value: "Bank transfer", required: true, options: methods.map((m) => [m, m]) })}
                  ${field({ label: "Reference", name: "reference", max: 80 })}
                  <button type="submit" class="btn">Add the payment</button>
                </form>`
              : ""}
          </section>

          <section class="card">
            <h2>More</h2>
            <div class="buttons col">
              ${act(ctx, `${active}/${doc.id}/copy`, "Make a copy")}
              ${doc.status !== "void" && !doc.paid ? act(ctx, `${active}/${doc.id}/status`, "Cancel this invoice", { fields: { status: "void" }, confirm: `Cancel invoice ${doc.number}? It stays in the list, marked as void.` }) : ""}
              ${!doc.paid ? act(ctx, `${active}/${doc.id}/delete`, "Delete", { kind: "ghost bad", confirm: `Delete invoice ${doc.number}? This cannot be undone.` }) : ""}
            </div>
            ${doc.paid ? html`<p class="hint">An invoice with payments cannot be cancelled or deleted. Remove its payments first.</p>` : ""}
          </section>
        </aside>
      </div>`,
    });
  });

  on("GET", "/invoices/:id/edit", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This invoice");
    return page(ctx, {
      title: `Edit ${doc.number}`,
      active,
      back: [`${active}/${doc.id}`, `Invoice ${doc.number}`],
      body: form(ctx, doc, linesOf(doc.id), [], `${active}/${doc.id}/edit`),
    });
  });
  on("POST", "/invoices/:id/edit", (ctx) => {
    const old = find(ctx.ids[0]);
    if (!old) return missing(ctx, "This invoice");
    const { doc, items, errors } = read(ctx.form, old.id);
    if (!errors.length && doc.total < old.paid) errors.push(`${money(old.paid, old.currency)} is already paid on this invoice. The total cannot be lower than that.`);
    if (errors.length) return { status: 422, body: page(ctx, { title: `Edit ${old.number}`, active, body: form(ctx, doc, items, errors, `${active}/${old.id}/edit`) }) };
    together(() => {
      run(
        "UPDATE docs SET number = ?, client_id = ?, title = ?, date = ?, due = ?, currency = ?, tax_rate = ?, discount = ?, total = ?, notes = ? WHERE id = ?",
        doc.number,
        doc.client_id,
        doc.title,
        doc.date,
        doc.due,
        doc.currency,
        doc.tax_rate,
        doc.discount,
        doc.total,
        doc.notes,
        old.id,
      );
      saveLines(old.id, items);
    });
    return redirect(`${active}/${old.id}?ok=saved`);
  });

  on("POST", "/invoices/:id/status", (ctx) => {
    const doc = find(ctx.ids[0]);
    const status = ctx.form.get("status");
    if (!doc || !["draft", "sent", "void"].includes(status)) return missing(ctx, "This invoice");
    // money that came in stays on a sent invoice
    if (doc.paid && status !== "sent") return redirect(`${active}/${doc.id}`);
    run("UPDATE docs SET status = ? WHERE id = ?", status, doc.id);
    return redirect(`${active}/${doc.id}?ok=${status === "sent" ? "sent" : "status"}`);
  });

  on("POST", "/invoices/:id/copy", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This invoice");
    const s = settings();
    const days = parseInt(s.invoice_days, 10);
    const number = nextNumber("invoice", s, ctx.today);
    const id = together(() => {
      const made = run(
        "INSERT INTO docs (kind, number, client_id, title, date, due, currency, tax_rate, discount, total, notes, created) VALUES ('invoice', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        number,
        doc.client_id,
        doc.title,
        ctx.today,
        days > 0 ? addDays(ctx.today, days) : "",
        doc.currency,
        doc.tax_rate,
        doc.discount,
        doc.total,
        doc.notes,
        now(),
      );
      saveLines(made, linesOf(doc.id));
      numberUsed("invoice", number, s, ctx.today);
      return made;
    });
    return redirect(`${active}/${id}/edit`);
  });

  on("POST", "/invoices/:id/delete", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc) return missing(ctx, "This invoice");
    if (doc.paid) return redirect(`${active}/${doc.id}`);
    run("DELETE FROM docs WHERE id = ?", doc.id);
    return redirect(`${active}?ok=deleted`);
  });

  on("POST", "/invoices/:id/payments", (ctx) => {
    const doc = find(ctx.ids[0]);
    if (!doc || doc.status === "void") return missing(ctx, "This invoice");
    const amount = toCents(ctx.form.get("amount"));
    const day = clean(ctx.form.get("date"), 10);
    const method = clean(ctx.form.get("method"), 40);
    const balance = doc.total - doc.paid;
    const errors = [];
    if (amount == null || amount <= 0) errors.push("Write the amount as a number above zero.");
    else if (amount > balance) errors.push(`That is more than what is still open: ${money(balance, doc.currency)}.`);
    if (!isDate(day)) errors.push("Choose the date the money came in.");
    else if (day > ctx.today) errors.push("That date is in the future.");
    if (!methods.includes(method)) errors.push("Choose how it was paid.");
    if (errors.length) {
      return {
        status: 422,
        body: page(ctx, { title: "Payment not added", active, back: [`${active}/${doc.id}`, `Invoice ${doc.number}`], body: problems(errors) }),
      };
    }
    together(() => {
      run("INSERT INTO payments (invoice_id, date, amount, method, reference, created) VALUES (?, ?, ?, ?, ?, ?)", doc.id, day, amount, method, clean(ctx.form.get("reference"), 80), now());
      // an invoice that gets paid has been sent
      if (doc.status === "draft") run("UPDATE docs SET status = 'sent' WHERE id = ?", doc.id);
    });
    return redirect(`${active}/${doc.id}?ok=paid`);
  });

  on("POST", "/invoices/:id/payments/:id/delete", (ctx) => {
    const payment = get("SELECT * FROM payments WHERE id = ? AND invoice_id = ?", ctx.ids[1], ctx.ids[0]);
    if (!payment) return missing(ctx, "This payment");
    run("DELETE FROM payments WHERE id = ?", payment.id);
    return redirect(`${active}/${ctx.ids[0]}?ok=unpaid`);
  });
}
