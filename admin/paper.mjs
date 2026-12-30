// The quotation and the invoice as they are printed, laid out after the owner's own two papers.
// The same markup is shown in the admin and sent to the printer or saved as a PDF.

import { html } from "./http.mjs";
import { longDate, money, qty, round, slashDate, sums } from "./money.mjs";
import { lines, parseBody, parts, schedule } from "./texts.mjs";

const cut = (text) => lines(text);

function letterhead(s, named = false) {
  return html`<header class="letterhead">
    <img src="/wc/logo.webp" alt="${s.business_name}" width="862" height="197" />
    <p>
      ${named ? html`<b>${s.business_name}</b>` : ""} ${cut(s.business_address).map((l) => html`<span>${l}</span>`)}
      ${s.business_phone ? html`<span>${s.business_phone}</span>` : ""}
      ${s.business_email && !named ? html`<span>${s.business_email}</span>` : ""}
    </p>
  </header>`;
}

/** Fills the few words a text may borrow from its quotation, such as {valid}. */
function filler(doc, first) {
  const words = {
    number: doc.number,
    date: longDate(doc.date),
    valid: longDate(doc.due),
    total: `${doc.currency} ${round(doc.total)}`,
    first: first ? `${doc.currency} ${round(first.amount)}` : "",
  };
  return (text) => String(text).replace(/\{(number|date|valid|total|first)\}/g, (_, key) => words[key]);
}

const pairs = (text, fill) => cut(text).map((line) => parts(fill(line), 2));

export function quotePaper(doc, client, s) {
  const b = parseBody(doc.body);
  const plan = schedule(b.schedule, doc.total);
  const fill = filler(doc, plan.rows[0]);
  const foot = (n) => html`<footer class="sheetfoot">
    <span>${s.business_name} · Quotation ${doc.number} · ${client.company || client.name}</span><span>Page ${n} of 2</span>
  </footer>`;
  const group = (title, text) =>
    cut(text).length
      ? html`<div>
          ${title ? html`<h4>${title}</h4>` : ""}
          <ul class="ticks">
            ${cut(text).map((l) => html`<li>${fill(l)}</li>`)}
          </ul>
        </div>`
      : "";
  const highlights = pairs(b.highlights, fill);
  const steps = pairs(b.steps, fill);
  const timeline = pairs(b.timeline, fill);
  const addons = cut(b.addons).map((line) => parts(fill(line), 3));
  const bank = s.bank_account || s.bank_number || s.bank_name || s.bank_branch;
  const by = [s.prepared_name, s.prepared_role].filter(Boolean).join(", ");
  const about = [client.email, ...cut(client.address)].filter(Boolean).join(" · ");

  return html`<article class="sheet quote">
      ${letterhead(s)}
      <div class="top">
        <div>
          <h2 class="doctitle">Quotation</h2>
          ${doc.title ? html`<p class="sub">${doc.title}</p>` : ""}
        </div>
        <dl class="meta">
          <div><dt>Quotation no.</dt><dd>${doc.number}</dd></div>
          <div><dt>Date</dt><dd>${longDate(doc.date)}</dd></div>
          ${doc.due ? html`<div><dt>Valid until</dt><dd>${longDate(doc.due)}</dd></div>` : ""}
        </dl>
      </div>
      <div class="parties">
        <div>
          <p class="label">Prepared for</p>
          <p class="name">${client.company || client.name}</p>
          ${client.company && client.name !== client.company ? html`<p>${client.name}</p>` : ""} ${about ? html`<p>${about}</p>` : ""}
        </div>
        <div>
          <p class="label">Prepared by</p>
          <p class="name">${by || s.business_name}</p>
          <p>${[by ? s.business_name : "", s.business_phone.replace(/\s*\(.*\)\s*$/, "")].filter(Boolean).join(" · ")}</p>
        </div>
      </div>

      ${b.overview
        ? html`<section>
            <h3>Project overview</h3>
            ${b.overview.split(/\n{2,}/).map((p) => html`<p class="overview">${fill(p)}</p>`)}
          </section>`
        : ""}

      <section>
        ${b.package_title ? html`<h3>${b.package_title}</h3>` : ""}
        <div class="package">
          <div class="included">${group(b.group1_title, b.group1)}${group(b.group2_title, b.group2)}</div>
          <div class="price">
            ${b.price_label ? html`<p class="pl">${b.price_label}</p>` : ""}
            <p class="amount">${doc.currency} ${round(doc.total)}</p>
            ${b.price_note ? html`<p class="pn">${fill(b.price_note)}</p>` : ""}
            ${b.price_extra ? html`<p class="px">${fill(b.price_extra)}</p>` : ""}
          </div>
        </div>
      </section>

      ${highlights.length
        ? html`<div class="highlights">
            ${highlights.map(([title, text]) => html`<div><h4>${title}</h4><p>${text}</p></div>`)}
          </div>`
        : ""}
      ${steps.length
        ? html`<section class="steps">
            <div class="stepshead">
              <h3>Next steps</h3>
              ${doc.due ? html`<p>Price held until ${longDate(doc.due)}</p>` : ""}
            </div>
            <ol>
              ${steps.map(([title, text]) => html`<li><b>${title}</b>${text ? html`<span>${text}</span>` : ""}</li>`)}
            </ol>
          </section>`
        : ""}
      ${foot(1)}
    </article>

    <article class="sheet quote">
      ${letterhead(s)}
      <h2 class="doctitle second">Payment, terms &amp; acceptance</h2>
      <div class="pay">
        ${plan.rows.length
          ? html`<section>
              <h3>Payment schedule</h3>
              <table class="schedule">
                <thead>
                  <tr>
                    <th>Milestone</th>
                    <th class="num">Share</th>
                    <th class="num">Amount (${doc.currency})</th>
                  </tr>
                </thead>
                <tbody>
                  ${plan.rows.map((r) => html`<tr><td>${r.name}</td><td class="num">${r.percent}%</td><td class="num">${round(r.amount)}</td></tr>`)}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <td class="num">${plan.sum}%</td>
                    <td class="num">${round(plan.rows.reduce((n, r) => n + r.amount, 0))}</td>
                  </tr>
                </tfoot>
              </table>
            </section>`
          : ""}
        ${bank
          ? html`<section class="bank">
              <h3>Bank details</h3>
              <dl>
                ${s.bank_account ? html`<div><dt>Account name</dt><dd>${s.bank_account}</dd></div>` : ""}
                ${s.bank_number ? html`<div><dt>Account no.</dt><dd>${s.bank_number}</dd></div>` : ""}
                ${s.bank_name ? html`<div><dt>Bank</dt><dd>${s.bank_name}</dd></div>` : ""}
                ${s.bank_branch ? html`<div><dt>Branch</dt><dd>${s.bank_branch}</dd></div>` : ""}
              </dl>
              <p>Please use ${doc.number} as the payment reference.</p>
            </section>`
          : ""}
      </div>

      ${timeline.length
        ? html`<section>
            <h3>Delivery timeline</h3>
            <ol class="timeline">
              ${timeline.map(([when, what]) => html`<li><b>${when}</b><span>${what}</span></li>`)}
            </ol>
          </section>`
        : ""}
      ${addons.length
        ? html`<section>
            <h3>Optional add-ons</h3>
            ${b.addons_note ? html`<p class="quiet">${b.addons_note}</p>` : ""}
            <table class="addons">
              <tbody>
                ${addons.map(([name, text, price]) => html`<tr><th>${name}</th><td>${text}</td><td class="num">${price}</td></tr>`)}
              </tbody>
            </table>
          </section>`
        : ""}

      <div class="two">
        ${cut(b.excluded).length
          ? html`<section>
              <h3>Not included</h3>
              <ul class="dots">
                ${cut(b.excluded).map((l) => html`<li>${fill(l)}</li>`)}
              </ul>
            </section>`
          : ""}
        ${cut(b.terms).length
          ? html`<section>
              <h3>Terms &amp; conditions</h3>
              <ol class="terms">
                ${cut(b.terms).map((l) => html`<li>${fill(l)}</li>`)}
              </ol>
            </section>`
          : ""}
      </div>

      <section class="accept">
        <h3>Acceptance</h3>
        <p>We accept this quotation and its terms.</p>
        <div class="signs">
          <div><b>For ${client.company || client.name}</b><span>Name, signature and date</span></div>
          <div><b>${[s.prepared_name, s.business_name].filter(Boolean).join(", ")}</b><span>Signature and date</span></div>
        </div>
      </section>
      ${foot(2)}
    </article>`;
}

export function invoicePaper(doc, client, items, paid, s) {
  const t = sums(doc, items, paid);
  const cash = (cents) => money(cents, doc.currency);
  const bank = s.invoice_bank === "yes" && (s.bank_account || s.bank_number || s.bank_name || s.bank_branch);
  return html`<article class="sheet invoice">
    ${letterhead(s, true)}
    <div class="top">
      <div class="billto">
        <p class="label">Bill to,</p>
        <p class="name">${client.company || client.name}</p>
        ${client.company && client.name !== client.company ? html`<p>${client.name}</p>` : ""} ${cut(client.address).map((l) => html`<p>${l}</p>`)}
        ${client.phone ? html`<p>${client.phone}</p>` : ""}
      </div>
      <dl class="meta">
        <div><dt>Invoice Number</dt><dd>${doc.number}</dd></div>
        <div><dt>Invoice Date</dt><dd>${slashDate(doc.date)}</dd></div>
        ${doc.due ? html`<div><dt>Due date</dt><dd>${slashDate(doc.due)}</dd></div>` : ""}
      </dl>
    </div>

    <table class="items">
      <thead>
        <tr>
          <th class="n">#</th>
          <th>Items</th>
          <th class="num">Quantity</th>
          <th class="num">Price</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${items.map(
          (item, i) =>
            html`<tr>
              <td class="n">${i + 1}</td>
              <td>${item.description}${item.detail ? html`<small>${item.detail}</small>` : ""}</td>
              <td class="num">${qty(item.qty)}${item.unit ? ` ${item.unit}` : ""}</td>
              <td class="num">${cash(item.price)}</td>
              <td class="num">${cash(item.amount)}</td>
            </tr>`,
        )}
      </tbody>
    </table>

    <div class="under">
      <div class="notes">
        ${doc.notes ? html`<h3>Notes</h3><p class="pre">${doc.notes}</p>` : ""}
        ${bank
          ? html`<h3>Bank details</h3>
              <p>
                ${[
                  s.bank_account && `Account name: ${s.bank_account}`,
                  s.bank_number && `Account no.: ${s.bank_number}`,
                  s.bank_name && `Bank: ${s.bank_name}`,
                  s.bank_branch && `Branch: ${s.bank_branch}`,
                ]
                  .filter(Boolean)
                  .map((l) => html`<span class="line">${l}</span>`)}
                <span class="line">Please use ${doc.number} as the payment reference.</span>
              </p>`
          : ""}
      </div>
      <dl class="sums">
        <div><dt>Subtotal</dt><dd>${cash(t.sub)}</dd></div>
        ${t.discount ? html`<div><dt>Discount</dt><dd>- ${cash(t.discount)}</dd></div>` : ""}
        ${t.tax ? html`<div><dt>${s.tax_label || "Tax"} ${qty(doc.tax_rate)}%</dt><dd>${cash(t.tax)}</dd></div>` : ""}
        <div class="total"><dt>Total</dt><dd>${cash(t.total)}</dd></div>
        ${paid ? html`<div><dt>Paid</dt><dd>${cash(paid)}</dd></div><div class="open"><dt>Balance due</dt><dd>${cash(t.balance)}</dd></div>` : ""}
      </dl>
    </div>
  </article>`;
}
