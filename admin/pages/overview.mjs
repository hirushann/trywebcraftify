// The overview: what needs the owner today.

import { all, settings } from "../db.mjs";
import { html } from "../http.mjs";
import { date, money, round } from "../money.mjs";
import { badge, page, who } from "../view.mjs";
import { amounts, byCurrency, received, waiting } from "./payments.mjs";
import { progress, projectRows } from "./projects.mjs";
import { fresh } from "./submissions.mjs";
import { openTasks, taskLine } from "./tasks.mjs";

export default function overview(on) {
  on("GET", "/", (ctx) => {
    const s = settings();
    const open = waiting(ctx.today);
    const late = open.filter((d) => d.state === "overdue");
    const todo = openTasks(8);
    const count = all("SELECT COUNT(*) n FROM tasks WHERE done = 0")[0].n;
    const plans = fresh(5);
    const running = projectRows(ctx.today, "WHERE p.status = 'active'");
    const out = all(
      `SELECT d.*, c.name, c.company FROM docs d JOIN clients c ON c.id = d.client_id
       WHERE d.kind = 'quote' AND d.status = 'sent' ORDER BY d.due = '', d.due LIMIT 8`,
    );
    const setup = [!s.business_address && "your address", !s.prepared_name && "your name", !s.bank_number && "your bank details"].filter(Boolean);

    return page(ctx, {
      title: "Overview",
      active: "/admin/",
      actions: html`<a class="btn" href="/admin/quotes/new">New quotation</a><a class="btn" href="/admin/invoices/new">New invoice</a>`,
      body: html`${setup.length
          ? html`<p class="notice warn">Still empty: ${setup.join(", ")}. Quotations and invoices print without them. <a href="/admin/settings">Fill them in under Settings</a></p>`
          : ""}
        <div class="tiles">
          <a class="card tile" href="/admin/payments"><h2>Still to come</h2><p class="big">${amounts(byCurrency(open, "open"))}</p><p>${open.length} open ${open.length === 1 ? "invoice" : "invoices"}</p></a>
          <a class="card tile ${late.length ? "alert" : ""}" href="/admin/invoices?show=overdue"><h2>Overdue</h2><p class="big">${amounts(byCurrency(late, "open"))}</p><p>${late.length} ${late.length === 1 ? "invoice" : "invoices"}</p></a>
          <a class="card tile" href="/admin/payments"><h2>Came in this month</h2><p class="big">${amounts(received(ctx.today.slice(0, 8) + "01"))}</p><p>Since ${date(ctx.today.slice(0, 8) + "01")}</p></a>
        </div>

        <div class="cols">
          <section>
            <h2>New plans from the site <span class="n">${plans.length}</span></h2>
            ${plans.length
              ? html`<ul class="card lines">
                  ${plans.map((p) => html`<li><a href="/admin/submissions/${p.id}">${p.name || p.company || p.contact}</a><small>${[p.business, date(p.created)].filter(Boolean).join(" · ")}</small></li>`)}
                </ul>`
              : html`<p class="empty small">None waiting. <a href="/admin/submissions">See all</a></p>`}

            <h2>Quotations that are out <span class="n">${out.length}</span></h2>
            ${out.length
              ? html`<ul class="card lines">
                  ${out.map(
                    (d) =>
                      html`<li>
                        <a href="/admin/quotes/${d.id}">${d.number}</a> ${d.due && d.due < ctx.today ? badge("passed") : ""}
                        <small>${who(d)} · ${d.currency} ${round(d.total)}${d.due ? ` · valid until ${date(d.due)}` : ""}</small>
                      </li>`,
                  )}
                </ul>`
              : html`<p class="empty small">None waiting for an answer.</p>`}

            <h2>Running projects <span class="n">${running.length}</span></h2>
            ${running.length
              ? html`<ul class="card lines">
                  ${running.slice(0, 8).map(
                    (p) =>
                      html`<li>
                        <a href="/admin/projects/${p.id}">${p.name}</a>
                        <small>${progress(p)}${p.deadline ? html` · due ${date(p.deadline)}${p.deadline < ctx.today ? html` <span class="late">passed</span>` : ""}` : ""}</small>
                      </li>`,
                  )}
                </ul>
                ${running.length > 8 ? html`<p class="more"><a href="/admin/projects">All ${running.length} running projects</a></p>` : ""}`
              : html`<p class="empty small">None running. <a href="/admin/projects/new">Start a project</a></p>`}
          </section>
          <section>
            <h2>To do <span class="n">${count}</span></h2>
            ${todo.length
              ? html`<ul class="card tasks">${todo.map((t) => taskLine(ctx, t, "/admin/"))}</ul>
                  ${count > todo.length ? html`<p class="more"><a href="/admin/tasks">All ${count} tasks</a></p>` : ""}`
              : html`<p class="empty small">Nothing to do. <a href="/admin/tasks">Add a task</a></p>`}

            <h2>Overdue invoices <span class="n">${late.length}</span></h2>
            ${late.length
              ? html`<ul class="card lines">
                  ${late.slice(0, 8).map((d) => html`<li><a href="/admin/invoices/${d.id}">${d.number}</a><small>${who(d)} · ${money(d.open, d.currency)} · was due ${date(d.due)}</small></li>`)}
                </ul>`
              : html`<p class="empty small">None.</p>`}
          </section>
        </div>`,
    });
  });
}
