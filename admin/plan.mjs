// The one address on the public site that takes something in: a plan the visitor chose to send.
// It stores the answers and the contact the visitor gave, and nothing about the visitor's device.

import { get, now, run } from "./db.mjs";
import { addressOf, clean, limiter, readBody, sendJson } from "./http.mjs";

const perVisitor = limiter(5, 60);
const DAILY = 300;

export async function plan(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { ok: false }, { allow: "POST" });
  // a browser on another site cannot send JSON here without asking first, and we never say yes
  if (!String(req.headers["content-type"] || "").startsWith("application/json")) return sendJson(res, 415, { ok: false });
  const from = String(req.headers["sec-fetch-site"] || "");
  if (from && from !== "same-origin") return sendJson(res, 403, { ok: false });

  const address = addressOf(req);
  if (!perVisitor.open(address)) return sendJson(res, 429, { ok: false, why: "busy" });

  let data;
  try {
    data = JSON.parse(await readBody(req, 20_000));
  } catch (error) {
    return sendJson(res, error.status === 413 ? 413 : 400, { ok: false });
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return sendJson(res, 400, { ok: false });

  const contact = clean(data.contact, 120);
  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const phone = /^[+()\d\s.-]+$/.test(contact) && contact.replace(/\D/g, "").length >= 7;
  if (!mail && !phone) return sendJson(res, 422, { ok: false, why: "contact" });

  const text = clean(data.plan, 4000, true);
  if (!text) return sendJson(res, 422, { ok: false, why: "plan" });

  perVisitor.add(address);
  // a field people never see: only a program fills it in. It gets the same answer and nothing is kept.
  if (clean(data.website, 200)) return sendJson(res, 200, { ok: true });

  const since = new Date(Date.now() - 86_400_000).toISOString();
  if (get("SELECT COUNT(*) n FROM submissions WHERE created > ?", since).n >= DAILY) return sendJson(res, 429, { ok: false, why: "busy" });

  const list = Array.isArray(data.problems) ? data.problems.slice(0, 6).map((p) => clean(p, 120)).filter(Boolean) : [];
  run(
    "INSERT INTO submissions (created, contact, name, company, business, problems, today, timing, about, plan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    now(),
    contact,
    clean(data.name, 80),
    clean(data.company, 80),
    clean(data.business, 120),
    list.join("\n"),
    clean(data.today, 120),
    clean(data.timing, 120),
    clean(data.about, 200),
    text,
  );
  sendJson(res, 200, { ok: true });
}
