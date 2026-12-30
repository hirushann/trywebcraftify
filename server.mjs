// Serves the built site (./out) as a Node.js app, for hosts such as CloudPanel.
// Build first with `npm run build`, then run `npm start`. Uses only Node's own modules.
//
//   PORT  the port to listen on (default 3011)
//   HOST  the address to listen on (default 127.0.0.1, where the host's proxy reaches it)

import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";

const root = resolve(fileURLToPath(new URL("./out", import.meta.url)));
const port = Number(process.env.PORT) || 3011;
const host = process.env.HOST || "127.0.0.1";

if (!existsSync(join(root, "index.html"))) {
  console.error("There is no built site in ./out yet. Run `npm run build` first.");
  process.exit(1);
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const text = new Set([".html", ".css", ".js", ".json", ".txt", ".xml", ".svg"]);

// public/_headers holds the "do not index" line while the site is not live.
// The same file decides it here, so going live is one change for every host.
// Every answer also says how much of the address other sites may see when a visitor follows a link:
// the domain only, and nothing at all over plain HTTP. (The admin sends its own, stricter line.)
const extra = {
  // browsers that have been here once come back over HTTPS only, for a year. This name only: no "includeSubDomains",
  // so other names under the domain are not touched. A browser takes this line over HTTPS only, so it does nothing on a local run.
  "strict-transport-security": "max-age=31536000",
  "referrer-policy": "strict-origin-when-cross-origin",
  // a file that is not a page (an image, a script, the sitemap) loads nothing when it is opened by itself
  "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'",
};
try {
  let all = false;
  for (const line of readFileSync(join(root, "_headers"), "utf8").split("\n")) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) all = line.trim() === "/*";
    else if (all) {
      const at = line.indexOf(":");
      if (at > 0) extra[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
    }
  }
} catch {
  // no file: nothing to add
}

/** Compressed copies, made once per file. */
const packed = new Map();
function pack(file, body, modified, how) {
  const key = `${how}:${file}`;
  const have = packed.get(key);
  if (have && have.modified === modified) return have.body;
  const out = how === "br" ? brotliCompressSync(body) : gzipSync(body);
  packed.set(key, { modified, body: out });
  return out;
}

/**
 * What a page may load: files from this site only, and the scripts that are written into the page itself.
 * Each of those is named by its fingerprint, so a script that someone slips into the page does not run.
 * Styles in the page are allowed as they are: the pages carry their own CSS and a few style attributes.
 * Worked out once per file.
 */
const allowed = new Map();
async function policy(file, modified) {
  const have = allowed.get(file);
  if (have && have.modified === modified) return have.policy;
  const html = await readFile(file, "utf8");
  const prints = new Set();
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    // a script with an address is one of our own files; JSON in a script tag is data and never runs
    if (/\ssrc=/.test(attrs) || /\stype="application\/(ld\+)?json"/.test(attrs)) continue;
    prints.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  }
  const made = [
    "default-src 'none'",
    ["script-src 'self'", ...prints].join(" "),
    "style-src 'self' 'unsafe-inline'",
    // "data:" is for the small marks the CSS draws itself, such as the tick in a ticked box
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'self'",
  ].join("; ");
  allowed.set(file, { modified, policy: made });
  return made;
}

async function find(path) {
  const file = resolve(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) return null;
  try {
    const info = await stat(file);
    return { file, info };
  } catch {
    return null;
  }
}

// The private admin and the address that takes in a sent plan live in ./admin.
// If they cannot start, the site itself still runs.
let admin = null;
try {
  admin = (await import("./admin/index.mjs")).handle;
} catch (error) {
  console.error("The admin did not start. The site runs without it.", error);
}

const server = createServer(async (req, res) => {
  try {
    if (admin && (await admin(req, res))) return;
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { allow: "GET, HEAD" });
      return res.end();
    }
    const url = new URL(req.url, "http://site");
    let path;
    try {
      path = decodeURIComponent(url.pathname);
    } catch {
      path = "/";
    }
    if (path.includes("\0")) path = "/";

    let status = 200;
    let hit = path === "/_headers" ? null : await find(path);
    if (hit?.info.isDirectory()) {
      // every page lives at an address that ends in a slash
      if (!path.endsWith("/")) {
        res.writeHead(308, { location: path + "/" + url.search, ...extra });
        return res.end();
      }
      hit = await find(join(path, "index.html"));
    }
    if (!hit || !hit.info.isFile()) {
      status = 404;
      hit = await find("/404.html");
    }
    if (!hit) {
      res.writeHead(404, { "content-type": types[".txt"], ...extra });
      return res.end("Not found");
    }

    const { file, info } = hit;
    const ext = extname(file);
    const modified = info.mtime.toUTCString();
    const headers = {
      "content-type": types[ext] || "application/octet-stream",
      // files under /_next/static/ have their content in their name, so they never change
      "cache-control": path.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
      "last-modified": modified,
      "x-content-type-options": "nosniff",
      ...extra,
    };
    if (text.has(ext)) headers.vary = "Accept-Encoding";
    if (ext === ".html") headers["content-security-policy"] = await policy(file, modified);

    if (status === 200 && req.headers["if-modified-since"] === modified) {
      res.writeHead(304, headers);
      return res.end();
    }

    let body = await readFile(file);
    if (text.has(ext) && body.length > 1024) {
      const accepts = String(req.headers["accept-encoding"] || "");
      const how = /\bbr\b/.test(accepts) ? "br" : /\bgzip\b/.test(accepts) ? "gzip" : "";
      if (how) {
        body = pack(file, body, modified, how);
        headers["content-encoding"] = how;
      }
    }
    headers["content-length"] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === "HEAD" ? undefined : body);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500, { "content-type": types[".txt"] });
    res.end("Something went wrong.");
  }
});

server.listen(port, host, () => {
  console.log(`WebCraftify is running at http://${host}:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
