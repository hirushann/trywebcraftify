// Settings: what is printed on every paper, the next numbers, the password and the backup.

import { MIN_PASSWORD, checkPassword, sessionCount, setPassword, signIn, signOutOthers } from "../auth.mjs";
import { backup, setSetting, settingKeys, settings } from "../db.mjs";
import { clean, html, redirect } from "../http.mjs";
import { nextNumber } from "../numbers.mjs";
import { act, area, csrf, field, page, problems } from "../view.mjs";

const active = "/admin/settings";
const long = new Set(["business_address"]);

function form(ctx, s, errors = []) {
  return html`${problems(errors)}
    <form method="post" action="${active}" class="stack">
      ${csrf(ctx)}
      <fieldset class="card grid">
        <legend>On every paper</legend>
        ${field({ label: "Business name", name: "business_name", value: s.business_name, required: true, max: 80 })}
        ${field({ label: "Phone", name: "business_phone", value: s.business_phone, max: 80, hint: "As you want it printed." })}
        ${field({ label: "Email", name: "business_email", type: "email", value: s.business_email, max: 160 })}
        ${area({ label: "Address", name: "business_address", value: s.business_address, rows: 3, max: 400, hint: "One line under the other, as on your invoice." })}
        ${field({ label: "Your name", name: "prepared_name", value: s.prepared_name, max: 80, hint: "Printed as Prepared by, and under the signature line." })}
        ${field({ label: "Your role", name: "prepared_role", value: s.prepared_role, max: 80, hint: "For example: Director" })}
      </fieldset>

      <fieldset class="card grid">
        <legend>Bank details</legend>
        ${field({ label: "Account name", name: "bank_account", value: s.bank_account, max: 80 })}
        ${field({ label: "Account no.", name: "bank_number", value: s.bank_number, max: 40 })}
        ${field({ label: "Bank", name: "bank_name", value: s.bank_name, max: 80 })}
        ${field({ label: "Branch", name: "bank_branch", value: s.bank_branch, max: 80 })}
        <p class="hint wide">Printed on page 2 of every quotation. They are kept on your server only, not in the code of the site.</p>
        <div class="field wide check">
          <input type="checkbox" id="f-invoice_bank" name="invoice_bank" value="yes" ${s.invoice_bank === "yes" ? html`checked` : ""} />
          <label for="f-invoice_bank">Print the bank details on invoices too</label>
        </div>
      </fieldset>

      <fieldset class="card grid">
        <legend>Numbers and money</legend>
        ${field({ label: "Quotation numbers start with", name: "quote_prefix", value: s.quote_prefix, max: 30, hint: "{year} becomes the year of the quotation." })}
        ${field({ label: "Next quotation number", name: "quote_next", value: s.quote_next, required: true, mode: "numeric", pattern: "[0-9]{1,9}", hint: `The next one will be ${nextNumber("quote", s, ctx.today)}.` })}
        ${field({ label: "Invoice numbers start with", name: "invoice_prefix", value: s.invoice_prefix, max: 30 })}
        ${field({ label: "Next invoice number", name: "invoice_next", value: s.invoice_next, required: true, mode: "numeric", pattern: "[0-9]{1,9}", hint: `The next one will be ${nextNumber("invoice", s, ctx.today)}.` })}
        ${field({ label: "A quotation is valid for (days)", name: "quote_days", value: s.quote_days, mode: "numeric", pattern: "[0-9]{0,3}" })}
        ${field({ label: "An invoice is due after (days)", name: "invoice_days", value: s.invoice_days, mode: "numeric", pattern: "[0-9]{0,3}" })}
        ${field({ label: "Currency", name: "currency", value: s.currency, required: true, max: 3, pattern: "[A-Za-z]{3}", hint: "Three letters. You can change it on each paper." })}
        ${field({ label: "Name of the tax", name: "tax_label", value: s.tax_label, max: 30, hint: "Only printed on an invoice that has a tax percentage." })}
        ${field({ label: "Time zone", name: "timezone", value: s.timezone, required: true, max: 60, hint: "Decides what today is. For example: Asia/Colombo" })}
      </fieldset>

      <div class="buttons"><button type="submit" class="btn">Save</button></div>
    </form>`;
}

const passwordForm = (ctx, errors = []) => html`${problems(errors)}
  <form method="post" action="${active}/password" class="card grid">
    ${csrf(ctx)}
    ${field({ label: "Password now", name: "current", type: "password", required: true, auto: "current-password", wide: true })}
    ${field({ label: "New password", name: "new", type: "password", required: true, auto: "new-password", minlength: MIN_PASSWORD, hint: `At least ${MIN_PASSWORD} characters. A few words in a row work well.` })}
    ${field({ label: "New password again", name: "again", type: "password", required: true, auto: "new-password", minlength: MIN_PASSWORD })}
    <div class="buttons wide"><button type="submit" class="btn">Change the password</button></div>
  </form>`;

const rest = (ctx) => {
  const others = sessionCount() - 1;
  return html`<h2>Password</h2>
    ${passwordForm(ctx)}
    <h2>Signed-in browsers</h2>
    <div class="card pad">
      <p>${others > 0 ? `${others} other ${others === 1 ? "browser is" : "browsers are"} signed in.` : "Only this browser is signed in."} A sign-in lasts 7 days.</p>
      ${others > 0 ? act(ctx, `${active}/sessions`, "Sign out every other browser") : ""}
    </div>
    <h2>Backup</h2>
    <div class="card pad">
      <p>Everything in this admin lives in your MySQL database. Download a copy now and then, and keep it somewhere safe. The file holds your clients, papers and bank details.</p>
      ${act(ctx, `${active}/backup`, "Download a backup")}
    </div>`;
};

export default function settingsPages(on) {
  on("GET", "/settings", (ctx) => page(ctx, { title: "Settings", active, body: html`${form(ctx, settings())}${rest(ctx)}` }));

  on("POST", "/settings", (ctx) => {
    const s = settings();
    for (const key of settingKeys) {
      if (key === "invoice_bank") s[key] = ctx.form.get(key) === "yes" ? "yes" : "";
      else s[key] = clean(ctx.form.get(key), 400, long.has(key));
    }
    s.currency = s.currency.toUpperCase();
    const errors = [];
    if (!s.business_name) errors.push("Write the business name.");
    if (!/^[A-Z]{3}$/.test(s.currency)) errors.push("Write the currency as three letters, such as LKR.");
    for (const [key, label] of [["quote_next", "next quotation number"], ["invoice_next", "next invoice number"]]) {
      if (!/^\d{1,9}$/.test(s[key]) || Number(s[key]) < 1) errors.push(`The ${label} must be a whole number from 1.`);
    }
    for (const key of ["quote_days", "invoice_days"]) if (!/^\d{0,3}$/.test(s[key])) errors.push("Write the days as a whole number, or leave them empty.");
    try {
      new Intl.DateTimeFormat("en", { timeZone: s.timezone });
    } catch {
      errors.push("That time zone is not known. Write one such as Asia/Colombo.");
    }
    if (errors.length) return { status: 422, body: page(ctx, { title: "Settings", active, body: html`${form(ctx, s, errors)}${rest(ctx)}` }) };
    for (const key of settingKeys) setSetting(key, s[key]);
    return redirect(`${active}?ok=saved`);
  });

  on("POST", "/settings/password", async (ctx) => {
    const current = ctx.form.get("current") || "";
    const next = ctx.form.get("new") || "";
    const errors = [];
    if (next.length < MIN_PASSWORD) errors.push(`The new password needs at least ${MIN_PASSWORD} characters.`);
    else if (next.length > 200) errors.push("The new password is too long.");
    else if (next !== ctx.form.get("again")) errors.push("The two new passwords are not the same.");
    else if (current.length > 500 || !(await checkPassword(current))) errors.push("The password now is not right.");
    if (errors.length) {
      return { status: 422, body: page(ctx, { title: "Settings", active, body: html`${form(ctx, settings())}<h2>Password</h2>${passwordForm(ctx, errors)}` }) };
    }
    // a new password signs every browser out; this one gets a fresh sign-in
    await setPassword(next);
    return redirect(`${active}?ok=password`, { "set-cookie": signIn(ctx.req) });
  });

  on("POST", "/settings/sessions", (ctx) => {
    signOutOthers(ctx.session);
    return redirect(`${active}?ok=others`);
  });

  on("POST", "/settings/backup", (ctx) => {
    // every table and row as SQL text, to read back into an empty MySQL database
    return { download: backup(), name: `webcraftify-admin-${ctx.today}.sql` };
  });
}
