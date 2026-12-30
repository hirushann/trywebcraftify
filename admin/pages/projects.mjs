// Projects: the work itself. A project starts from an accepted quotation or on its own,
// holds its tasks with their deadlines, and shows the quotations and invoices that belong to it.

import { all, get, now, run, together } from "../db.mjs";
import { clean, html, redirect } from "../http.mjs";
import { date, invoiceState, isDate, money, round } from "../money.mjs";
import { act, area, badge, choice, csrf, field, missing, page, problems, who } from "../view.mjs";
import { amounts, byCurrency } from "./payments.mjs";
import { projectTasks, taskLine } from "./tasks.mjs";

const active = "/admin/projects";
export const projectStates = ["active", "paused", "done"];

const find = (id) =>
  get("SELECT p.*, c.name client_name, c.company client_company FROM projects p LEFT JOIN clients c ON c.id = p.client_id WHERE p.id = ?", id);

/** The client of a project row, as "Name, Company". */
const clientOf = (p) => (p.client_name ? who({ name: p.client_name, company: p.client_company }) : "");

/** Projects with how far their tasks are. `where` is fixed text from this file, never from a form. */
export const projectRows = (today, where = "", ...values) =>
  all(
    `SELECT p.*, c.name client_name, c.company client_company,
            (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) tasks,
            (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND done = 1) tasks_done,
            (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND done = 0 AND due <> '' AND due < ?) tasks_late
     FROM projects p LEFT JOIN clients c ON c.id = p.client_id ${where}
     ORDER BY p.status = 'done', p.deadline = '', p.deadline, p.id DESC LIMIT 500`,
    today,
    ...values,
  );

/** "3 of 7 done", and how many are past their deadline. */
export const progress = (p) =>
  p.tasks
    ? html`${p.tasks_done} of ${p.tasks} done${p.tasks_late ? html`, <span class="late">${p.tasks_late} late</span>` : ""}`
    : "No tasks yet";

/** The deadline of a project, marked when it has passed and the project still runs. */
export const deadlineOf = (p, today) =>
  p.deadline ? html`${date(p.deadline)}${p.status !== "done" && p.deadline < today ? html`<small class="late">Passed</small>` : ""}` : "";

function read(form) {
  const project = {
    name: clean(form.get("name"), 160),
    client_id: Number(form.get("client_id")) || null,
    status: projectStates.includes(form.get("status")) ? form.get("status") : "active",
    started: clean(form.get("started"), 10),
    deadline: clean(form.get("deadline"), 10),
    notes: clean(form.get("notes"), 4000, true),
  };
  const errors = [];
  if (!project.name) errors.push("Give the project a name.");
  if (project.client_id && !get("SELECT id FROM clients WHERE id = ?", project.client_id)) project.client_id = null;
  if (project.started && !isDate(project.started)) errors.push("The start date is not a date.");
  if (project.deadline && !isDate(project.deadline)) errors.push("The deadline is not a date.");
  if (isDate(project.started) && isDate(project.deadline) && project.deadline < project.started) errors.push("The deadline is before the start date.");
  return { project, errors };
}

function form(ctx, project, errors, action, cancel) {
  const clients = all("SELECT id, name, company FROM clients ORDER BY name");
  return html`${problems(errors)}
    <form method="post" action="${action}" class="card grid">
      ${csrf(ctx)}
      ${field({ label: "Project name", name: "name", value: project.name, required: true, max: 160, wide: true })}
      ${clients.length
        ? choice({ label: "Client", name: "client_id", value: project.client_id ?? "", empty: "No client", options: clients.map((c) => [c.id, who(c)]) })
        : ""}
      ${choice({ label: "Status", name: "status", value: project.status || "active", required: true, options: projectStates.map((s) => [s, s[0].toUpperCase() + s.slice(1)]) })}
      ${field({ label: "Start date", name: "started", type: "date", value: project.started })}
      ${field({ label: "Deadline", name: "deadline", type: "date", value: project.deadline, hint: "When the whole project must be finished. Each task has its own deadline." })}
      ${area({ label: "Notes", name: "notes", value: project.notes, rows: 5, max: 4000 })}
      <div class="buttons wide">
        <button type="submit" class="btn">Save</button>
        <a class="btn ghost" href="${cancel}">Cancel</a>
      </div>
    </form>`;
}

/** The quotations that can still be put on this project: not on a project yet, and of the same client if it has one. */
const freeQuotes = (project) =>
  all(
    `SELECT d.id, d.number, d.title, d.status, c.name, c.company FROM docs d JOIN clients c ON c.id = d.client_id
     WHERE d.kind = 'quote' AND d.project_id IS NULL AND (? = 0 OR d.client_id = ?) ORDER BY d.date DESC, d.id DESC LIMIT 200`,
    project.client_id || 0,
    project.client_id || 0,
  );

/** Puts a quotation on a project. A project without a client takes the client of its first quotation. */
function connect(project, quote) {
  together(() => {
    run("UPDATE docs SET project_id = ? WHERE id = ?", project.id, quote.id);
    if (!project.client_id) run("UPDATE projects SET client_id = ? WHERE id = ?", quote.client_id, project.id);
  });
}

export default function projects(on) {
  on("GET", "/projects", (ctx) => {
    const show = ctx.url.searchParams.get("show") || "active";
    const rows = projectRows(ctx.today);
    const seen = projectStates.includes(show) ? rows.filter((p) => p.status === show) : rows;
    return page(ctx, {
      title: "Projects",
      active,
      actions: html`<a class="btn" href="${active}/new">New project</a>`,
      body: html`<nav class="tabs" aria-label="Show">
          ${[...projectStates, "all"].map(
            (s) =>
              html`<a href="${active}?show=${s}" ${s === show || (s === "all" && !projectStates.includes(show)) ? html`aria-current="true"` : ""}
                >${s[0].toUpperCase() + s.slice(1)} <span>${s === "all" ? rows.length : rows.filter((p) => p.status === s).length}</span></a
              >`,
          )}
        </nav>
        ${seen.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Client</th>
                    <th>Deadline</th>
                    <th>Tasks</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${seen.map(
                    (p) =>
                      html`<tr>
                        <td><a href="${active}/${p.id}">${p.name}</a></td>
                        <td>${p.client_id ? html`<a href="/admin/clients/${p.client_id}">${clientOf(p)}</a>` : ""}</td>
                        <td>${deadlineOf(p, ctx.today)}</td>
                        <td>${progress(p)}</td>
                        <td>${badge(p.status)}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty">
              ${rows.length
                ? "None with this status."
                : html`No projects yet. <a href="${active}/new">Make the first one</a>, or start one from an accepted quotation.`}
            </p>`}`,
    });
  });

  on("GET", "/projects/new", (ctx) => {
    const client = Number(ctx.url.searchParams.get("client")) || null;
    return page(ctx, {
      title: "New project",
      active,
      back: [active, "All projects"],
      body: form(ctx, { client_id: client, started: ctx.today }, [], `${active}/new`, active),
    });
  });
  on("POST", "/projects/new", (ctx) => {
    const { project, errors } = read(ctx.form);
    if (errors.length) return { status: 422, body: page(ctx, { title: "New project", active, body: form(ctx, project, errors, `${active}/new`, active) }) };
    const id = run(
      "INSERT INTO projects (name, client_id, status, started, deadline, notes, created) VALUES (?, ?, ?, ?, ?, ?, ?)",
      project.name,
      project.client_id,
      project.status,
      project.started,
      project.deadline,
      project.notes,
      now(),
    );
    return redirect(`${active}/${id}?ok=saved`);
  });

  on("GET", "/projects/:id", (ctx) => {
    const project = find(ctx.ids[0]);
    if (!project) return missing(ctx, "This project");
    const here = `${active}/${project.id}`;
    const tasks = projectTasks(project.id);
    const quotes = all("SELECT * FROM docs WHERE kind = 'quote' AND project_id = ? ORDER BY date, id", project.id);
    const invoices = all(
      `SELECT d.*, (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = d.id) paid
       FROM docs d WHERE d.kind = 'invoice' AND d.from_id IN (SELECT id FROM docs WHERE kind = 'quote' AND project_id = ?)
       ORDER BY d.date, d.id`,
      project.id,
    );
    const free = freeQuotes(project);
    // what counts as money of this project: quotations that were not declined, and invoices that were not cancelled
    const counted = invoices.filter((d) => d.status !== "void").map((d) => ({ ...d, open: d.status === "sent" ? d.total - d.paid : 0 }));
    const late = project.status !== "done" && project.deadline && project.deadline < ctx.today;

    return page(ctx, {
      title: project.name,
      active,
      back: [active, "All projects"],
      actions: html`<a class="btn ghost" href="${here}/edit">Edit</a>`,
      body: html`<div class="card facts">
          <dl>
            <div><dt>Status</dt><dd>${badge(project.status)}</dd></div>
            ${project.client_id ? html`<div><dt>Client</dt><dd><a href="/admin/clients/${project.client_id}">${clientOf(project)}</a></dd></div>` : ""}
            ${project.started ? html`<div><dt>Started</dt><dd>${date(project.started)}</dd></div>` : ""}
            <div>
              <dt>Deadline</dt>
              <dd>${project.deadline ? html`${date(project.deadline)}${late ? html` <span class="late">Passed</span>` : ""}` : html`<a href="${here}/edit">Set a deadline</a>`}</dd>
            </div>
            ${project.notes ? html`<div><dt>Notes</dt><dd class="pre">${project.notes}</dd></div>` : ""}
          </dl>
          <div class="buttons">
            ${project.status !== "done" ? act(ctx, `${here}/status`, "Mark as done", { kind: "", fields: { status: "done" } }) : ""}
            ${project.status === "active" ? act(ctx, `${here}/status`, "Pause", { fields: { status: "paused" } }) : ""}
            ${project.status !== "active" ? act(ctx, `${here}/status`, project.status === "done" ? "Open again" : "Go on", { fields: { status: "active" } }) : ""}
          </div>
        </div>

        <h2>Tasks <span class="n">${tasks.open.length}</span></h2>
        <form method="post" action="/admin/tasks" class="card grid add">
          ${csrf(ctx)}<input type="hidden" name="project_id" value="${project.id}" /><input type="hidden" name="back" value="${here}" />
          ${field({ label: "New task", name: "title", required: true, max: 200, wide: true })}
          ${field({ label: "Deadline", name: "due", type: "date", hint: project.deadline ? `The project is due ${date(project.deadline)}.` : "" })}
          <div class="buttons wide"><button type="submit" class="btn">Add the task</button></div>
        </form>
        ${tasks.open.length
          ? html`<ul class="card tasks">${tasks.open.map((t) => taskLine(ctx, t, here))}</ul>`
          : html`<p class="empty small">${tasks.done.length ? "Every task is done." : "No tasks yet. Add the first one above."}</p>`}
        ${tasks.done.length ? html`<h3>Done <span class="n">${tasks.done.length}</span></h3><ul class="card tasks">${tasks.done.map((t) => taskLine(ctx, t, here))}</ul>` : ""}

        <h2>Quotations</h2>
        ${quotes.length
          ? html`<div class="card table">
              <table>
                <thead>
                  <tr>
                    <th>Number</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th class="num">Total</th>
                    <th><span class="sr">Take off</span></th>
                  </tr>
                </thead>
                <tbody>
                  ${quotes.map(
                    (d) =>
                      html`<tr>
                        <td><a href="/admin/quotes/${d.id}">${d.number}</a>${d.title ? html`<small>${d.title}</small>` : ""}</td>
                        <td>${date(d.date)}</td>
                        <td>${badge(d.status)}</td>
                        <td class="num">${d.currency} ${round(d.total)}</td>
                        <td class="num">${act(ctx, `${here}/quotes/${d.id}/remove`, "Take off", { kind: "plain", confirm: `Take ${d.number} off this project? The quotation itself stays.` })}</td>
                      </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="empty small">No quotation is connected to this project yet.</p>`}
        ${free.length
          ? html`<form method="post" action="${here}/quotes" class="card grid add">
              ${csrf(ctx)}
              ${choice({
                label: "Connect a quotation",
                name: "quote_id",
                required: true,
                wide: true,
                empty: "Choose a quotation",
                options: free.map((d) => [d.id, [d.number, who(d), d.title, d.status].filter(Boolean).join(" · ")]),
              })}
              <div class="buttons wide"><button type="submit" class="btn ghost">Connect</button></div>
            </form>`
          : ""}

        ${invoices.length
          ? html`<h2>Invoices</h2>
              <div class="tiles">
                <div class="card tile"><h3>Invoiced</h3><p class="big">${amounts(byCurrency(counted, "total"))}</p></div>
                <div class="card tile"><h3>Paid</h3><p class="big">${amounts(byCurrency(counted, "paid"))}</p></div>
                <div class="card tile"><h3>Still open</h3><p class="big">${amounts(byCurrency(counted, "open"))}</p></div>
              </div>
              <div class="card table">
                <table>
                  <thead>
                    <tr>
                      <th>Number</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th class="num">Total</th>
                      <th class="num">Open</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${invoices.map(
                      (d) =>
                        html`<tr>
                          <td><a href="/admin/invoices/${d.id}">${d.number}</a>${d.title ? html`<small>${d.title}</small>` : ""}</td>
                          <td>${date(d.date)}</td>
                          <td>${badge(invoiceState(d, d.paid, ctx.today))}</td>
                          <td class="num">${money(d.total, d.currency)}</td>
                          <td class="num">${d.status === "sent" ? money(d.total - d.paid, d.currency) : ""}</td>
                        </tr>`,
                    )}
                  </tbody>
                </table>
              </div>`
          : quotes.length
            ? html`<h2>Invoices</h2><p class="empty small">None yet. Make them on the quotation's page, one for each line of its payment schedule.</p>`
            : ""}

        <div class="danger">
          ${act(ctx, `${here}/delete`, "Delete this project", {
            kind: "ghost bad",
            confirm: `Delete ${project.name}? Its ${tasks.open.length + tasks.done.length} tasks are deleted with it. Quotations and invoices stay.`,
          })}
        </div>`,
    });
  });

  on("GET", "/projects/:id/edit", (ctx) => {
    const project = find(ctx.ids[0]);
    if (!project) return missing(ctx, "This project");
    const here = `${active}/${project.id}`;
    return page(ctx, { title: `Edit ${project.name}`, active, back: [here, project.name], body: form(ctx, project, [], `${here}/edit`, here) });
  });
  on("POST", "/projects/:id/edit", (ctx) => {
    const old = find(ctx.ids[0]);
    if (!old) return missing(ctx, "This project");
    const here = `${active}/${old.id}`;
    const { project, errors } = read(ctx.form);
    // the quotations on a project are for its client, so the client stays while they are connected
    if (project.client_id !== old.client_id && get("SELECT id FROM docs WHERE project_id = ? AND client_id <> ? LIMIT 1", old.id, project.client_id || 0)) {
      errors.push("This project has a quotation for its client now. Take the quotation off the project before you change the client.");
    }
    if (errors.length) return { status: 422, body: page(ctx, { title: `Edit ${old.name}`, active, body: form(ctx, project, errors, `${here}/edit`, here) }) };
    run(
      "UPDATE projects SET name = ?, client_id = ?, status = ?, started = ?, deadline = ?, notes = ? WHERE id = ?",
      project.name,
      project.client_id,
      project.status,
      project.started,
      project.deadline,
      project.notes,
      old.id,
    );
    return redirect(`${here}?ok=saved`);
  });

  on("POST", "/projects/:id/status", (ctx) => {
    const project = find(ctx.ids[0]);
    const status = ctx.form.get("status");
    if (!project || !projectStates.includes(status)) return missing(ctx, "This project");
    run("UPDATE projects SET status = ? WHERE id = ?", status, project.id);
    return redirect(`${active}/${project.id}?ok=status`);
  });

  on("POST", "/projects/:id/quotes", (ctx) => {
    const project = find(ctx.ids[0]);
    if (!project) return missing(ctx, "This project");
    const quote = get("SELECT * FROM docs WHERE id = ? AND kind = 'quote' AND project_id IS NULL", Number(ctx.form.get("quote_id")) || 0);
    if (!quote || (project.client_id && quote.client_id !== project.client_id)) return missing(ctx, "This quotation");
    connect(project, quote);
    return redirect(`${active}/${project.id}?ok=connected`);
  });
  on("POST", "/projects/:id/quotes/:id/remove", (ctx) => {
    run("UPDATE docs SET project_id = NULL WHERE id = ? AND project_id = ?", ctx.ids[1], ctx.ids[0]);
    return redirect(`${active}/${ctx.ids[0]}?ok=removed`);
  });

  on("POST", "/projects/:id/delete", (ctx) => {
    const project = find(ctx.ids[0]);
    if (!project) return missing(ctx, "This project");
    run("DELETE FROM projects WHERE id = ?", project.id);
    return redirect(`${active}?ok=deleted`);
  });

  // from a quotation's page: start a project for it, or put it on one that exists
  on("POST", "/quotes/:id/project", (ctx) => {
    const quote = get("SELECT d.*, c.name client_name, c.company client_company FROM docs d JOIN clients c ON c.id = d.client_id WHERE d.id = ? AND d.kind = 'quote'", ctx.ids[0]);
    if (!quote) return missing(ctx, "This quotation");
    if (quote.project_id) return redirect(`${active}/${quote.project_id}`);
    if (quote.status !== "accepted") {
      return {
        status: 409,
        body: page(ctx, {
          title: "Not started",
          active: "/admin/quotes",
          back: [`/admin/quotes/${quote.id}`, `Quotation ${quote.number}`],
          body: html`<p class="notice bad" role="alert">A project starts from an accepted quotation. Mark ${quote.number} as accepted first.</p>`,
        }),
      };
    }
    const id = together(() => {
      const made = run(
        "INSERT INTO projects (name, client_id, status, started, created) VALUES (?, ?, 'active', ?, ?)",
        clean(`${quote.client_company || quote.client_name}: ${quote.title || `Quotation ${quote.number}`}`, 160),
        quote.client_id,
        ctx.today,
        now(),
      );
      run("UPDATE docs SET project_id = ? WHERE id = ?", made, quote.id);
      return made;
    });
    return redirect(`${active}/${id}?ok=project`);
  });
  on("POST", "/quotes/:id/connect", (ctx) => {
    const quote = get("SELECT * FROM docs WHERE id = ? AND kind = 'quote'", ctx.ids[0]);
    if (!quote) return missing(ctx, "This quotation");
    if (quote.project_id) return redirect(`/admin/quotes/${quote.id}`);
    const project = find(Number(ctx.form.get("project_id")) || 0);
    if (!project || (project.client_id && project.client_id !== quote.client_id)) return missing(ctx, "This project");
    connect(project, quote);
    return redirect(`/admin/quotes/${quote.id}?ok=connected`);
  });
}

/** The projects a quotation can be put on: still running, and of the same client or of no client yet. */
export const projectsFor = (quote) =>
  all("SELECT id, name FROM projects WHERE status <> 'done' AND (client_id IS NULL OR client_id = ?) ORDER BY name LIMIT 200", quote.client_id);
