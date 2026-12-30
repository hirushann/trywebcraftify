// The private admin of the site: clients, quotations, invoices, payments, tasks and the plans
// that visitors send. server.mjs hands every request here first; `handle` answers true when
// the request was for the admin (or for /api/plan) and has been answered.

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { checkPassword, hasPassword, sameToken, session, signIn, signOut } from "./auth.mjs";
import { today } from "./db.mjs";
import { fontsCss } from "./fonts.mjs";
import { addressOf, guard, html, limiter, readBody, sendHtml, sendJson, sendRedirect } from "./http.mjs";
import { plan } from "./plan.mjs";
import { bare, missing, page } from "./view.mjs";
import overview from "./pages/overview.mjs";
import submissions from "./pages/submissions.mjs";
import clients from "./pages/clients.mjs";
import quotes from "./pages/quotes.mjs";
import projects from "./pages/projects.mjs";
import invoices from "./pages/invoices.mjs";
import payments from "./pages/payments.mjs";
import tasks from "./pages/tasks.mjs";
import settings from "./pages/settings.mjs";

const routes = [];
/** `/invoices/:id/edit` → a page. Every `:id` is a number and arrives in `ctx.ids`. */
const on = (method, pattern, fn) =>
  routes.push({ method, test: new RegExp("^/admin" + pattern.replace(/:id/g, "(\\d{1,12})").replace(/\/$/, "") + "/?$"), fn });
for (const add of [overview, submissions, clients, quotes, projects, invoices, payments, tasks, settings]) add(on);

const assets = {
  "fonts.css": "text/css; charset=utf-8",
  "admin.css": "text/css; charset=utf-8",
  "admin.js": "text/javascript; charset=utf-8",
};

const tries = limiter(5, 15);
let checking = 0;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const loginPage = (message = "") =>
  bare(
    "Sign in",
    hasPassword()
      ? html`<h1>Sign in</h1>
          ${message ? html`<p class="notice bad" role="alert">${message}</p>` : ""}
          <form method="post" action="/admin/login" class="stack">
            <div class="field wide">
              <label for="f-password">Password</label>
              <input id="f-password" name="password" type="password" autocomplete="current-password" required autofocus />
            </div>
            <button type="submit" class="btn">Sign in</button>
          </form>`
      : html`<h1>Not set up yet</h1>
          <p>No password has been set. On the server, in the site's folder, run:</p>
          <pre><code>npm run admin:password</code></pre>
          <p>Then open this page again.</p>`,
  );

async function login(req, res) {
  if (req.method === "GET") return sendHtml(res, 200, loginPage());
  const address = addressOf(req);
  if (!tries.open(address)) return sendHtml(res, 429, loginPage("Too many tries. Wait 15 minutes, then try again."));
  // checking a password is slow on purpose; only a few at once, so the site itself stays quick
  if (checking >= 2) return sendHtml(res, 429, loginPage("Busy for a moment. Try again."));
  const form = new URLSearchParams(await readBody(req, 4000));
  const password = form.get("password") || "";
  checking++;
  let right = false;
  try {
    right = hasPassword() && password.length <= 500 && (await checkPassword(password));
  } finally {
    checking--;
  }
  if (!right) {
    tries.add(address);
    await wait(400);
    return sendHtml(res, 401, loginPage("That password is not right."));
  }
  tries.clear(address);
  sendRedirect(res, "/admin/", { "set-cookie": signIn(req) });
}

async function admin(req, res, url) {
  const path = url.pathname;
  if (req.method !== "GET" && req.method !== "POST") {
    res.writeHead(405, { ...guard, allow: "GET, POST" });
    return res.end();
  }
  if (path === "/admin") return sendRedirect(res, "/admin/");

  const asset = path.startsWith("/admin/assets/") && path.slice("/admin/assets/".length);
  if (asset) {
    if (!Object.hasOwn(assets, asset) || req.method !== "GET") return sendHtml(res, 404, bare("Not found", html`<h1>Not found</h1>`));
    const body = asset === "fonts.css" ? Buffer.from(fontsCss) : await readFile(fileURLToPath(new URL(`./static/${asset}`, import.meta.url)));
    res.writeHead(200, {
      ...guard,
      "content-type": assets[asset],
      "content-length": body.length,
      // the address carries a stamp that changes with the file
      "cache-control": url.searchParams.has("v") ? "private, max-age=31536000, immutable" : "no-cache",
    });
    return res.end(body);
  }

  const current = session(req);
  if (path === "/admin/login" || path === "/admin/login/") {
    if (current && req.method === "GET") return sendRedirect(res, "/admin/");
    return login(req, res);
  }
  if (!current) {
    if (req.method === "GET") return sendRedirect(res, "/admin/login");
    return sendHtml(res, 403, bare("Signed out", html`<h1>You are signed out</h1><p><a href="/admin/login">Sign in again</a></p>`));
  }

  const ctx = { req, res, url, path, session: current, form: null, ids: [], today: today() };
  if (req.method === "POST") {
    ctx.form = new URLSearchParams(await readBody(req));
    if (!sameToken(current, ctx.form.get("_csrf"))) {
      return sendHtml(res, 403, page(ctx, { title: "Try again", body: html`<p class="empty">This form was open too long. Go back, reload the page and send it again.</p>` }));
    }
    if (path === "/admin/logout") return sendRedirect(res, "/admin/login", { "set-cookie": signOut(req, current) });
  }

  let result = null;
  for (const route of routes) {
    const hit = route.method === req.method && route.test.exec(path);
    if (!hit) continue;
    ctx.ids = hit.slice(1).map(Number);
    result = await route.fn(ctx);
    break;
  }
  result ??= missing(ctx);

  if (result?.redirect) return sendRedirect(res, result.redirect, result.extra);
  if (result?.download != null) {
    // text made for this one download: the backup
    const body = Buffer.from(result.download);
    res.writeHead(200, {
      ...guard,
      "content-type": "application/octet-stream",
      "content-length": body.length,
      "content-disposition": `attachment; filename="${result.name}"`,
    });
    return res.end(body);
  }
  sendHtml(res, result?.status || 200, result?.body ?? result, result?.extra);
}

export async function handle(req, res) {
  const url = new URL(req.url, "http://site");
  const path = url.pathname;
  const mine = path === "/admin" || path.startsWith("/admin/");
  if (!mine && path !== "/api/plan") return false;
  try {
    if (mine) await admin(req, res, url);
    else await plan(req, res);
  } catch (error) {
    // the database is away or not set up: db.mjs has written the reason to the log already
    if (error?.down) {
      if (res.headersSent) res.end();
      else if (!mine) sendJson(res, 503, { ok: false });
      else {
        sendHtml(
          res,
          503,
          bare("No database", html`<h1>The admin cannot reach its database</h1>
            <p>Nothing was changed. On the server, check the database name, user and password in the <code>.env</code> file in the site's folder, then restart the site.</p>
            <p>The reason is in the log: <code>pm2 logs webcraftify</code></p>`),
        );
      }
      return true;
    }
    if (error?.status !== 413) console.error(error);
    if (!res.headersSent) {
      const large = error?.status === 413;
      sendHtml(
        res,
        large ? 413 : 500,
        bare(large ? "Too large" : "Something went wrong", html`<h1>${large ? "That was too much text" : "Something went wrong"}</h1>
          <p>${large ? "Go back and make it shorter." : "Nothing was changed. Go back and try again."}</p>
          <p><a href="/admin/">Go to the overview</a></p>`),
      );
    } else res.end();
  }
  return true;
}
