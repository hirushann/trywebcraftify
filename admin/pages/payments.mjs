// Payments: what came in, and which invoices are still waiting.

import { all } from "../db.mjs";
import { html } from "../http.mjs";
import { date, invoiceState, money } from "../money.mjs";
import { badge, page, who } from "../view.mjs";

const active = "/admin/payments";

/** [{currency, sum}] → "LKR 40,000.00" lines, or a dash when there is nothing. */
export const amounts = (rows) => (rows.length ? rows.map((r) => html`<span>${money(r.sum, r.currency)}</span>`) : html`<span class="none">Nothing</span>`);

export const received = (from, to = "9999-12-31") =>
  all(
    `SELECT d.currency, SUM(p.amount) sum FROM payments p JOIN docs d ON d.id = p.invoice_id
     WHERE p.date >= ? AND p.date <= ? GROUP BY d.currency ORDER BY d.currency`,
    from,
    to,
  );

/** Every sent invoice with money still to come, the oldest due date first. */
export const waiting = (today) =>
  all(
    `SELECT d.*, c.name, c.company, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = d.id) paid
     FROM docs d JOIN clients c ON c.id = d.client_id WHERE d.kind = 'invoice' AND d.status = 'sent'
     ORDER BY d.due = '', d.due, d.id`,
  )
    .filter((d) => d.paid < d.total)
    .map((d) => ({ ...d, state: invoiceState(d, d.paid, today), open: d.total - d.paid }));

export function byCurrency(rows, key) {
  const out = new Map();
  for (const row of rows) out.set(row.currency, (out.get(row.currency) || 0) + row[key]);
  return [...out].map(([currency, sum]) => ({ currency, sum }));
}

export default function payments(on) {
  on("GET", "/payments", (ctx) => {
    const open = waiting(ctx.today);
    const rows = all(
      `SELECT p.*, d.number, d.currency, d.client_id, c.name, c.company
       FROM payments p JOIN docs d ON d.id = p.invoice_id JOIN clients c ON c.id = d.client_id
       ORDER BY p.date DESC, p.id DESC LIMIT 500`,
    );
    return page(ctx, {
      title: "Payments",
      active,
      body: html`<div class="tiles">
          <div class="card tile"><h2>Still to come</h2><p class="big">${amounts(byCurrency(open, "open"))}</p></div>
          <div class="card tile"><h2>Came in this month</h2><p class="big">${amounts(received(ctx.today.slice(0, 8) + "01"))}</p></div>
          <div class="card tile"><h2>Came in this year</h2><p class="big">${amounts(received(ctx.today.slice(0, 5) + "01-01"))}</p></div>
        </div>

        <h2>Waiting for payment</h2>
        ${open.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Client</th>
                    <th>Due</th>
                    <th>Status</th>
                    <th class="num">Open</th>
                    <th><span class="sr">Add</span></th>
                  </tr>
                </thead>
                <tbody>
                  ${open.map(
                    (d) =>
                      html`<tr>
                        <td><a href="/admin/invoices/${d.id}">${d.number}</a></td>
                        <td><a href="/admin/clients/${d.client_id}">${who(d)}</a></td>
                        <td>${date(d.due)}</td>
                        <td>${badge(d.state)}</td>
                        <td class="num">${money(d.open, d.currency)}</td>
                        <td class="num"><a href="/admin/invoices/${d.id}#payments">Add a payment</a></td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty small">No invoice is waiting for money.</p>`}

        <h2>What came in</h2>
        ${rows.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Invoice</th>
                    <th>Client</th>
                    <th>How</th>
                    <th class="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(
                    (p) =>
                      html`<tr>
                        <td>${date(p.date)}</td>
                        <td><a href="/admin/invoices/${p.invoice_id}">${p.number}</a></td>
                        <td><a href="/admin/clients/${p.client_id}">${who(p)}</a></td>
                        <td>${p.method}${p.reference ? html`<small>${p.reference}</small>` : ""}</td>
                        <td class="num">${money(p.amount, p.currency)}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty small">No payments yet. Add one on the page of its invoice.</p>`}`,
    });
  });
}
