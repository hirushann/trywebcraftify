// One owner, one password. The password is set on the server with `npm run admin:password`
// and only its scrypt hash is kept. A login gives the browser a cookie for the admin alone.

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { all, get, run, setSetting, setting } from "./db.mjs";

export const MIN_PASSWORD = 12;
const COOKIE = "wc_admin";
const DAYS = 7;
const cost = { N: 32768, r: 8, p: 3, maxmem: 96 * 1024 * 1024 };

const derive = (password, salt, options) =>
  new Promise((resolve, reject) => scrypt(password.normalize("NFKC"), salt, 64, options, (error, key) => (error ? reject(error) : resolve(key))));

export async function setPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, cost);
  setSetting("password", ["scrypt", cost.N, cost.r, cost.p, salt.toString("base64url"), key.toString("base64url")].join("$"));
  run("DELETE FROM sessions");
}

export const hasPassword = () => !!setting("password");

export async function checkPassword(password) {
  const [kind, N, r, p, salt, key] = setting("password").split("$");
  if (kind !== "scrypt" || !key) return false;
  const want = Buffer.from(key, "base64url");
  const have = await derive(password, Buffer.from(salt, "base64url"), { N: Number(N), r: Number(r), p: Number(p), maxmem: cost.maxmem });
  return have.length === want.length && timingSafeEqual(have, want);
}

const hash = (token) => createHash("sha256").update(token).digest("hex");

function cookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const at = part.indexOf("=");
    if (at > 0) out[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return out;
}

/** On the owner's own computer the site runs without https, so the cookie cannot ask for it there. */
const local = (req) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(String(req.headers.host || ""));
const cookie = (req, value, seconds) =>
  `${COOKIE}=${value}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${seconds}${local(req) ? "" : "; Secure"}`;

/** Starts a session and gives back the cookie line for the browser. Only a hash of the token is kept. */
export function signIn(req) {
  const token = randomBytes(32).toString("base64url");
  const t = Date.now();
  run("DELETE FROM sessions WHERE expires < ?", t);
  run("INSERT INTO sessions (id, csrf, created, expires) VALUES (?, ?, ?, ?)", hash(token), randomBytes(24).toString("base64url"), t, t + DAYS * 86_400_000);
  return cookie(req, token, DAYS * 86_400);
}

export function session(req) {
  const token = cookies(req)[COOKIE];
  if (!token || token.length > 100) return null;
  return get("SELECT id, csrf, created, expires FROM sessions WHERE id = ? AND expires > ?", hash(token), Date.now()) || null;
}

export function signOut(req, current) {
  if (current) run("DELETE FROM sessions WHERE id = ?", current.id);
  return cookie(req, "", 0);
}

export const sessionCount = () => all("SELECT id FROM sessions WHERE expires > ?", Date.now()).length;
export const signOutOthers = (current) => run("DELETE FROM sessions WHERE id <> ?", current.id);

/** true when the form carries this session's own token. */
export function sameToken(current, sent) {
  const a = Buffer.from(String(sent || ""));
  const b = Buffer.from(current.csrf);
  return a.length === b.length && timingSafeEqual(a, b);
}
