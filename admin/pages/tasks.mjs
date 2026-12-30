// Tasks: a plain list of what to do, with a date when it matters.

import { all, get, now, run } from "../db.mjs";
import { clean, html, redirect } from "../http.mjs";
import { date, isDate } from "../money.mjs";
import { act, area, choice, csrf, field, missing, page, problems, who } from "../view.mjs";

const active = "/admin/tasks";

function read(form) {
  const task = {
    title: clean(form.get("title"), 200),
    notes: clean(form.get("notes"), 2000, true),
    due: clean(form.get("due"), 10),
    client_id: Number(form.get("client_id")) || null,
  };
  const errors = [];
  if (!task.title) errors.push("Write what there is to do.");
  if (task.due && !isDate(task.due)) errors.push("The date is not a date.");
  if (task.client_id && !get("SELECT id FROM clients WHERE id = ?", task.client_id)) task.client_id = null;
  return { task, errors };
}

const clientChoice = (value) => {
  const clients = all("SELECT id, name, company FROM clients ORDER BY name");
  return clients.length ? choice({ label: "For client", name: "client_id", value: value ?? "", empty: "No client", options: clients.map((c) => [c.id, who(c)]) }) : "";
};

export function taskLine(ctx, t, back = active) {
  const late = !t.done && t.due && t.due < ctx.today;
  return html`<li class="${t.done ? "done" : ""}">
    <form method="post" action="${active}/${t.id}/${t.done ? "open" : "done"}" class="inline">
      ${csrf(ctx)}<input type="hidden" name="back" value="${back}" />
      <button type="submit" class="tick" aria-label="${t.done ? "Open again" : "Mark as done"}: ${t.title}"></button>
    </form>
    <p>
      <a href="${active}/${t.id}">${t.title}</a>
      <small
        >${t.due ? html`<span class="${late ? "late" : ""}">${late ? "Was due" : t.due === ctx.today ? "Due today," : "Due"} ${date(t.due)}</span>` : ""}
        ${t.name ? html`<span>${who(t)}</span>` : ""}</small
      >
    </p>
  </li>`;
}

export const openTasks = (limit = 500) =>
  all(
    `SELECT t.*, c.name, c.company FROM tasks t LEFT JOIN clients c ON c.id = t.client_id
     WHERE t.done = 0 ORDER BY t.due = '', t.due, t.id LIMIT ${Math.trunc(limit) || 1}`,
  );

export default function tasks(on) {
  on("GET", "/tasks", (ctx) => {
    const open = openTasks();
    const done = all(
      `SELECT t.*, c.name, c.company FROM tasks t LEFT JOIN clients c ON c.id = t.client_id
       WHERE t.done = 1 ORDER BY t.done_at DESC LIMIT 30`,
    );
    return page(ctx, {
      title: "Tasks",
      active,
      body: html`<form method="post" action="${active}" class="card grid add">
          ${csrf(ctx)}
          ${field({ label: "New task", name: "title", required: true, max: 200, wide: true })}
          ${field({ label: "Due", name: "due", type: "date" })} ${clientChoice(Number(ctx.url.searchParams.get("client")) || "")}
          <div class="buttons wide"><button type="submit" class="btn">Add the task</button></div>
        </form>
        <h2>To do <span class="n">${open.length}</span></h2>
        ${open.length ? html`<ul class="card tasks">${open.map((t) => taskLine(ctx, t))}</ul>` : html`<p class="empty small">Nothing to do.</p>`}
        ${done.length ? html`<h2>Done</h2><ul class="card tasks">${done.map((t) => taskLine(ctx, t))}</ul>` : ""}`,
    });
  });

  on("POST", "/tasks", (ctx) => {
    const { task, errors } = read(ctx.form);
    if (errors.length) return { status: 422, body: page(ctx, { title: "Task not added", active, back: [active, "All tasks"], body: problems(errors) }) };
    run("INSERT INTO tasks (title, notes, due, client_id, created) VALUES (?, ?, ?, ?, ?)", task.title, task.notes, task.due, task.client_id, now());
    return redirect(`${active}?ok=task`);
  });

  const form = (ctx, task, errors) => html`${problems(errors)}
    <form method="post" action="${active}/${task.id}" class="card grid">
      ${csrf(ctx)}
      ${field({ label: "Task", name: "title", value: task.title, required: true, max: 200, wide: true })}
      ${field({ label: "Due", name: "due", type: "date", value: task.due })} ${clientChoice(task.client_id)}
      ${area({ label: "Notes", name: "notes", value: task.notes, rows: 5, max: 2000 })}
      <div class="buttons wide">
        <button type="submit" class="btn">Save</button>
        <a class="btn ghost" href="${active}">Cancel</a>
      </div>
    </form>
    <div class="danger">${act(ctx, `${active}/${task.id}/delete`, "Delete this task", { kind: "ghost bad", confirm: "Delete this task?" })}</div>`;

  on("GET", "/tasks/:id", (ctx) => {
    const task = get("SELECT * FROM tasks WHERE id = ?", ctx.ids[0]);
    if (!task) return missing(ctx, "This task");
    return page(ctx, { title: "Task", active, back: [active, "All tasks"], body: form(ctx, task, []) });
  });
  on("POST", "/tasks/:id", (ctx) => {
    const old = get("SELECT * FROM tasks WHERE id = ?", ctx.ids[0]);
    if (!old) return missing(ctx, "This task");
    const { task, errors } = read(ctx.form);
    if (errors.length) return { status: 422, body: page(ctx, { title: "Task", active, body: form(ctx, { ...task, id: old.id }, errors) }) };
    run("UPDATE tasks SET title = ?, notes = ?, due = ?, client_id = ? WHERE id = ?", task.title, task.notes, task.due, task.client_id, old.id);
    return redirect(`${active}?ok=saved`);
  });

  for (const [word, done] of [["done", 1], ["open", 0]]) {
    on("POST", `/tasks/:id/${word}`, (ctx) => {
      run("UPDATE tasks SET done = ?, done_at = ? WHERE id = ?", done, done ? now() : "", ctx.ids[0]);
      // back to the list the tick was on: the overview or the tasks page
      const back = ctx.form.get("back") === "/admin/" ? "/admin/" : active;
      return redirect(`${back}?ok=${done ? "done" : "undone"}`);
    });
  }
  on("POST", "/tasks/:id/delete", (ctx) => {
    run("DELETE FROM tasks WHERE id = ?", ctx.ids[0]);
    return redirect(`${active}?ok=deleted`);
  });
}
