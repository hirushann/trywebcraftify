// The frame around every admin page, and the small parts the pages are built from.

import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { get } from "./db.mjs";
import { fontsStamp } from "./fonts.mjs";
import { html, Safe } from "./http.mjs";

/** Changes whenever the stylesheet or script changes, so the browser never shows an old one. */
const stamp = ["admin.css", "admin.js"]
  .map((name) => Math.round(statSync(fileURLToPath(new URL(`./static/${name}`, import.meta.url))).mtimeMs))
  .reduce((a, b) => Math.max(a, b), 0)
  .toString(36);

const head = (title) => html`<meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#12234b" />
    <meta name="robots" content="noindex, nofollow" />
    <title>${title} | WebCraftify admin</title>
    <link rel="icon" href="/icon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/admin/assets/fonts.css?v=${fontsStamp}" />
    <link rel="stylesheet" href="/admin/assets/admin.css?v=${stamp}" />
    <script src="/admin/assets/admin.js?v=${stamp}" defer></script>`;

const menu = [
  ["/admin/", "Overview"],
  ["/admin/submissions", "Submissions"],
  ["/admin/clients", "Clients"],
  ["/admin/quotes", "Quotations"],
  ["/admin/projects", "Projects"],
  ["/admin/invoices", "Invoices"],
  ["/admin/payments", "Payments"],
  ["/admin/tasks", "Tasks"],
  ["/admin/settings", "Settings"],
];

/** On a phone the menu is a bar at the bottom: these four, and "More" for the rest. */
const tabs = ["/admin/", "/admin/projects", "/admin/tasks", "/admin/invoices"];

/**
 * On a phone a wide table is shown as a list, each value under the name of its column.
 * This writes that name on every cell, taken from the table's own head, so no page has to.
 */
function labelled(text) {
  return text.replace(/<div class="card table">[\s\S]*?<\/table>/g, (block) => {
    const heads = [...block.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => (m[0].includes('class="sr"') ? "" : m[1].replace(/<[^>]*>/g, "").trim().replace(/"/g, "&quot;")));
    const [top, ...rows] = block.split(/(?=<tr\b)/);
    return (
      top +
      rows
        .map((row) => {
          let i = 0;
          return row.replace(/<td\b/g, () => {
            const name = heads[i++];
            return name ? `<td data-l="${name}"` : "<td";
          });
        })
        .join("")
    );
  });
}

const said = {
  saved: "Saved.",
  added: "Added.",
  deleted: "Deleted.",
  sent: "Marked as sent.",
  status: "Status changed.",
  accepted: "Marked as accepted. You can start the project for it now.",
  project: "The project is started. Give it a deadline and add its tasks.",
  connected: "Connected.",
  removed: "Taken off the project. The quotation itself is kept.",
  paid: "Payment added.",
  unpaid: "Payment removed.",
  invoice: "This invoice was made from the quotation. Check it, then mark it as sent.",
  client: "A client was made from this submission.",
  task: "Task added.",
  done: "Done.",
  undone: "Open again.",
  password: "Your password is changed. Every other browser is signed out.",
  others: "Every other browser is signed out.",
};

export const csrf = (ctx) => html`<input type="hidden" name="_csrf" value="${ctx.session.csrf}" />`;

/** A full page inside the admin. `active` is the address of its menu entry. */
export function page(ctx, { title, active, actions = "", body, back = null }) {
  const fresh = get("SELECT COUNT(*) n FROM submissions WHERE status = 'new'").n;
  const due = get("SELECT COUNT(*) n FROM tasks WHERE done = 0 AND due <> '' AND due <= ?", ctx.today).n;
  const counts = { "/admin/submissions": fresh, "/admin/tasks": due };
  const note = said[ctx.url.searchParams.get("ok")];
  const count = (href) => (counts[href] ? html` <b class="count">${counts[href]}<span class="sr"> waiting</span></b>` : "");
  const rest = menu.filter(([href]) => !tabs.includes(href));
  const waiting = rest.reduce((sum, [href]) => sum + (counts[href] || 0), 0);
  const inner = body instanceof Safe ? new Safe(labelled(body.text)) : body;
  return html`<html lang="en">
  <head>
    ${head(title)}
  </head>
  <body>
    <a class="skip" href="#main">Skip to the content</a>
    <header class="side">
      <a class="brand" href="/admin/">WebCraftify <span>Admin</span></a>
      <nav aria-label="Admin">
        <ul>
          ${menu.map(
            ([href, label]) =>
              html`<li>
                <a href="${href}" ${href === active ? html`aria-current="page"` : ""}
                  >${label}${counts[href] ? html` <b class="count">${counts[href]}<span class="sr"> waiting</span></b>` : ""}</a
                >
              </li>`,
          )}
        </ul>
      </nav>
      <div class="foot">
        <a href="/" target="_blank" rel="noopener">Open the site</a>
        <form method="post" action="/admin/logout">${csrf(ctx)}<button type="submit" class="plain">Sign out</button></form>
      </div>
    </header>
    <main id="main">
      ${back ? html`<p class="backline"><a href="${back[0]}">${back[1]}</a></p>` : ""}
      <div class="head">
        <h1>${title}</h1>
        ${actions ? html`<div class="actions">${actions}</div>` : ""}
      </div>
      ${note ? html`<p class="notice good" role="status">${note}</p>` : ""} ${inner}
    </main>
    <nav class="tabbar" aria-label="Admin menu">
      <ul>
        ${menu
          .filter(([href]) => tabs.includes(href))
          .map(([href, label]) => html`<li><a href="${href}" ${href === active ? html`aria-current="page"` : ""}>${label}${count(href)}</a></li>`)}
        <li>
          <details data-drawer>
            <summary class="${rest.some(([href]) => href === active) ? "here" : ""}"
              >More${waiting ? html` <b class="count">${waiting}<span class="sr"> waiting</span></b>` : ""}</summary
            >
            <div class="drawer">
              <ul>
                ${rest.map(([href, label]) => html`<li><a href="${href}" ${href === active ? html`aria-current="page"` : ""}>${label}${count(href)}</a></li>`)}
                <li><a href="/" target="_blank" rel="noopener">Open the site</a></li>
                <li>
                  <form method="post" action="/admin/logout">${csrf(ctx)}<button type="submit">Sign out</button></form>
                </li>
              </ul>
            </div>
          </details>
        </li>
      </ul>
    </nav>
  </body>
</html>`;
}

/** A page outside the frame: the login and the plain error pages. */
export function bare(title, body) {
  return html`<html lang="en">
  <head>
    ${head(title)}
  </head>
  <body class="bare">
    <main id="main" class="card login">
      <p class="brand">WebCraftify <span>Admin</span></p>
      ${body}
    </main>
  </body>
</html>`;
}

export const problems = (list) =>
  list.length
    ? html`<div class="notice bad" role="alert">
        <p>${list.length === 1 ? "One thing to fix:" : "A few things to fix:"}</p>
        <ul>
          ${list.map((e) => html`<li>${e}</li>`)}
        </ul>
      </div>`
    : "";

export const badge = (state) => html`<span class="badge b-${state.replace(/\s+/g, "-")}">${state[0].toUpperCase() + state.slice(1)}</span>`;

/** A button that posts one action, with its own small form. */
export function act(ctx, action, label, { kind = "ghost", confirm = "", fields = {} } = {}) {
  return html`<form method="post" action="${action}" class="inline" ${confirm ? html`data-confirm="${confirm}"` : ""}>
    ${csrf(ctx)}${Object.entries(fields).map(([name, value]) => html`<input type="hidden" name="${name}" value="${value}" />`)}
    <button type="submit" class="btn ${kind}">${label}</button>
  </form>`;
}

const mark = (f) => (f.required ? "" : html` <small>optional</small>`);
const hint = (f) => (f.hint ? html`<p class="hint" id="h-${f.name}">${f.hint}</p>` : "");
const common = (f) =>
  html`id="f-${f.name}" name="${f.name}" ${f.required ? html`required` : ""} ${f.max ? html`maxlength="${f.max}"` : ""}
  ${f.hint ? html`aria-describedby="h-${f.name}"` : ""}`;

export function field(f) {
  return html`<div class="field ${f.wide ? "wide" : ""}">
    <label for="f-${f.name}">${f.label}${mark(f)}</label>
    <input
      type="${f.type || "text"}"
      value="${f.value ?? ""}"
      ${common(f)}
      autocomplete="${f.auto || "off"}"
      ${f.mode ? html`inputmode="${f.mode}"` : ""}
      ${f.pattern ? html`pattern="${f.pattern}"` : ""}
      ${f.min != null ? html`min="${f.min}"` : ""}
      ${f.step ? html`step="${f.step}"` : ""}
      ${f.minlength ? html`minlength="${f.minlength}"` : ""}
    />
    ${hint(f)}
  </div>`;
}
export function area(f) {
  return html`<div class="field wide">
    <label for="f-${f.name}">${f.label}${mark(f)}</label>
    <textarea rows="${f.rows || 4}" ${common(f)}>${f.value ?? ""}</textarea>
    ${hint(f)}
  </div>`;
}
export function choice(f) {
  return html`<div class="field ${f.wide ? "wide" : ""}">
    <label for="f-${f.name}">${f.label}${mark(f)}</label>
    <select ${common(f)}>
      ${f.empty != null ? html`<option value="">${f.empty}</option>` : ""}
      ${f.options.map(([value, label]) => html`<option value="${value}" ${String(value) === String(f.value ?? "") ? html`selected` : ""}>${label}</option>`)}
    </select>
    ${hint(f)}
  </div>`;
}

export const who = (row) => (row.company ? `${row.name}, ${row.company}` : row.name);

/** A small page for "not found" and the like, inside the frame. */
export const missing = (ctx, what = "This page") => ({
  status: 404,
  body: page(ctx, { title: "Not found", body: html`<p class="empty">${what} does not exist, or it was deleted. <a href="/admin/">Go to the overview</a></p>` }),
});
