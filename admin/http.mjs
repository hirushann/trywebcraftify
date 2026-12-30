// Small helpers for the admin's pages: safe HTML, reading what was posted, sending an answer.

const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (value) => String(value).replace(/[&<>"']/g, (c) => map[c]);

/** HTML that is already safe to put on a page. Everything else is escaped by `html`. */
export class Safe {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

function show(value) {
  if (value == null || value === false || value === true) return "";
  if (value instanceof Safe) return value.text;
  if (Array.isArray(value)) return value.map(show).join("");
  return esc(value);
}

/** A template for HTML. Every value put into it is escaped, unless it was made by `html` itself. */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += show(values[i]) + strings[i + 1];
  return new Safe(out);
}

/** Reads the body of a request as text. Stops at `limit` bytes. */
export function readBody(req, limit = 200_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("The request is too large."), { status: 413 }));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

/** One posted value: trimmed, without control characters, and never longer than `max`. */
export function clean(value, max = 200, lines = false) {
  let text = String(value ?? "").replace(/\r\n?/g, "\n");
  text = lines ? text.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "") : text.replace(/[\u0000-\u001f\u007f]+/g, " ");
  return text.trim().slice(0, max);
}

/** Nothing here is ever cached, indexed, framed, or allowed to load anything from elsewhere. */
export const guard = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "strict-transport-security": "max-age=31536000",
  "content-security-policy":
    "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

export function sendHtml(res, status, body, extra = {}) {
  const out = Buffer.from("<!doctype html>" + String(body));
  res.writeHead(status, { ...guard, "content-type": "text/html; charset=utf-8", "content-length": out.length, ...extra });
  res.end(out);
}
export function sendJson(res, status, data, extra = {}) {
  const out = Buffer.from(JSON.stringify(data));
  res.writeHead(status, { ...guard, "content-type": "application/json; charset=utf-8", "content-length": out.length, ...extra });
  res.end(out);
}
export function sendRedirect(res, to, extra = {}) {
  res.writeHead(303, { ...guard, location: to, ...extra });
  res.end();
}

/** What a page hands back when the browser should go somewhere else. */
export const redirect = (to, extra) => ({ redirect: to, extra });

/** The visitor's address. Behind the host's proxy it is the last one the proxy added. */
export function addressOf(req) {
  const socket = req.socket.remoteAddress || "";
  const local = socket === "127.0.0.1" || socket === "::1" || socket === "::ffff:127.0.0.1";
  if (!local) return socket;
  const real = String(req.headers["x-real-ip"] || "").trim();
  if (real) return real;
  const list = String(req.headers["x-forwarded-for"] || "").split(",").map((s) => s.trim()).filter(Boolean);
  return list.at(-1) || socket;
}

/** Counts tries per key in memory, for a while. Nothing of it is stored. */
export function limiter(max, minutes) {
  const tries = new Map();
  const span = minutes * 60_000;
  const tidy = (t) => {
    if (tries.size > 5000) for (const [key, value] of tries) if (t - value.start > span) tries.delete(key);
  };
  return {
    /** true while `key` may still try. */
    open(key) {
      const have = tries.get(key);
      return !have || Date.now() - have.start > span || have.count < max;
    },
    add(key) {
      const t = Date.now();
      tidy(t);
      const have = tries.get(key);
      if (!have || t - have.start > span) tries.set(key, { start: t, count: 1 });
      else have.count++;
    },
    clear: (key) => tries.delete(key),
  };
}
