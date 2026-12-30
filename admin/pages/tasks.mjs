// Tasks: what to do, with a deadline when it matters. A task can belong to a project.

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
    project_id: Number(form.get("project_id")) || null,
  };
  const errors = [];
  if (!task.title) errors.push("Write what there is to do.");
  if (task.due && !isDate(task.due)) errors.push("The deadline is not a date.");
  if (task.client_id && !get("SELECT id FROM clients WHERE id = ?", task.client_id)) task.client_id = null;
  const project = task.project_id ? get("SELECT id, client_id FROM projects WHERE id = ?", task.project_id) : null;
  if (!project) task.project_id = null;
  // a task of a project is for that project's client
  else if (project.client_id) task.client_id = project.client_id;
  return { task, errors };
}

/** Where a tick or a saved task goes back to: the overview, a project, or the tasks page. */
const backTo = (value) => (value === "/admin/" || /^\/admin\/projects\/\d{1,12}$/.test(value || "") ? value : active);

const clientChoice = (value) => {
  const clients = all("SELECT id, name, company FROM clients ORDER BY name");
  return clients.length ? choice({ label: "For client", name: "client_id", value: value ?? "", empty: "No client", options: clients.map((c) => [c.id, who(c)]) }) : "";
};
/** The projects that still run, and the one the task is in now. */
const projectChoice = (value) => {
  const projects = all("SELECT id, name FROM projects WHERE status <> 'done' OR id = ? ORDER BY name", value || 0);
  return projects.length ? choice({ label: "Project", name: "project_id", value: value ?? "", empty: "No project", options: projects.map((p) => [p.id, p.name]) }) : "";
};

export function taskLine(ctx, t, back = active) {
  const late = !t.done && t.due && t.due < ctx.today;
  // on a project's own page its name and its client are already above the list
  const own = t.project_id && back === `/admin/projects/${t.project_id}`;
  return html`<li class="${t.done ? "done" : ""}">
    <form method="post" action="${active}/${t.id}/${t.done ? "open" : "done"}" class="inline">
      ${csrf(ctx)}<input type="hidden" name="back" value="${back}" />
      <button type="submit" class="tick" aria-label="${t.done ? "Open again" : "Mark as done"}: ${t.title}"></button>
    </form>
    <p>
      <a href="${active}/${t.id}">${t.title}</a>
      <small
        >${t.due ? html`<span class="${late ? "late" : ""}">${late ? "Was due" : t.due === ctx.today ? "Due today," : "Due"} ${date(t.due)}</span>` : ""}
        ${t.project_id && !own ? html`<span><a href="/admin/projects/${t.project_id}">${t.project_name}</a></span>` : ""}
        ${t.name && !own ? html`<span>${who(t)}</span>` : ""}</small
      >
    </p>
  </li>`;
}

const taskRows = `SELECT t.*, c.name, c.company, p.name project_name FROM tasks t
  LEFT JOIN clients c ON c.id = t.client_id LEFT JOIN projects p ON p.id = t.project_id`;

export const openTasks = (limit = 500) => all(`${taskRows} WHERE t.done = 0 ORDER BY t.due = '', t.due, t.id LIMIT ${Math.trunc(limit) || 1}`);

/** The tasks of one project: the open ones by deadline, then the finished ones. */
export const projectTasks = (id) => ({
  open: all(`${taskRows} WHERE t.project_id = ? AND t.done = 0 ORDER BY t.due = '', t.due, t.id`, id),
  done: all(`${taskRows} WHERE t.project_id = ? AND t.done = 1 ORDER BY t.done_at DESC, t.id DESC`, id),
});

export default function tasks(on) {
  on("GET", "/tasks", (ctx) => {
    const open = openTasks();
    const done = all(`${taskRows} WHERE t.done = 1 ORDER BY t.done_at DESC LIMIT 30`);
    return page(ctx, {
      title: "Tasks",
      active,
      body: html`<form method="post" action="${active}" class="card grid add">
          ${csrf(ctx)}
          ${field({ label: "New task", name: "title", required: true, max: 200, wide: true })}
          ${field({ label: "Deadline", name: "due", type: "date" })} ${projectChoice(Number(ctx.url.searchParams.get("project")) || "")}
          ${clientChoice(Number(ctx.url.searchParams.get("client")) || "")}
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
    run("INSERT INTO tasks (title, notes, due, client_id, project_id, created) VALUES (?, ?, ?, ?, ?, ?)", task.title, task.notes, task.due, task.client_id, task.project_id, now());
    return redirect(`${backTo(ctx.form.get("back"))}?ok=task`);
  });

  /** A task of a project is opened from, and goes back to, that project. */
  const home = (task) => (task.project_id ? `/admin/projects/${task.project_id}` : active);
  const backLine = (task) => (task.project_id ? [home(task), "The project"] : [active, "All tasks"]);

  const form = (ctx, task, errors) => html`${problems(errors)}
    <form method="post" action="${active}/${task.id}" class="card grid">
      ${csrf(ctx)}
      ${field({ label: "Task", name: "title", value: task.title, required: true, max: 200, wide: true })}
      ${field({ label: "Deadline", name: "due", type: "date", value: task.due })} ${projectChoice(task.project_id)} ${clientChoice(task.client_id)}
      ${area({ label: "Notes", name: "notes", value: task.notes, rows: 5, max: 2000 })}
      <div class="buttons wide">
        <button type="submit" class="btn">Save</button>
        <a class="btn ghost" href="${home(task)}">Cancel</a>
      </div>
    </form>
    <div class="danger">${act(ctx, `${active}/${task.id}/delete`, "Delete this task", { kind: "ghost bad", confirm: "Delete this task?" })}</div>`;

  on("GET", "/tasks/:id", (ctx) => {
    const task = get("SELECT * FROM tasks WHERE id = ?", ctx.ids[0]);
    if (!task) return missing(ctx, "This task");
    return page(ctx, { title: "Task", active, back: backLine(task), body: form(ctx, task, []) });
  });
  on("POST", "/tasks/:id", (ctx) => {
    const old = get("SELECT * FROM tasks WHERE id = ?", ctx.ids[0]);
    if (!old) return missing(ctx, "This task");
    const { task, errors } = read(ctx.form);
    if (errors.length) return { status: 422, body: page(ctx, { title: "Task", active, body: form(ctx, { ...task, id: old.id }, errors) }) };
    run("UPDATE tasks SET title = ?, notes = ?, due = ?, client_id = ?, project_id = ? WHERE id = ?", task.title, task.notes, task.due, task.client_id, task.project_id, old.id);
    return redirect(`${home(task)}?ok=saved`);
  });

  for (const [word, done] of [["done", 1], ["open", 0]]) {
    on("POST", `/tasks/:id/${word}`, (ctx) => {
      run("UPDATE tasks SET done = ?, done_at = ? WHERE id = ?", done, done ? now() : "", ctx.ids[0]);
      // back to the list the tick was on: the overview, a project or the tasks page
      return redirect(`${backTo(ctx.form.get("back"))}?ok=${done ? "done" : "undone"}`);
    });
  }
  on("POST", "/tasks/:id/delete", (ctx) => {
    const task = get("SELECT project_id FROM tasks WHERE id = ?", ctx.ids[0]);
    run("DELETE FROM tasks WHERE id = ?", ctx.ids[0]);
    return redirect(`${task ? home(task) : active}?ok=deleted`);
  });
}
