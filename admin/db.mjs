// The admin's own database: MySQL. The connection details come from the environment, or from a
// file named .env beside server.mjs (never in git):
//
//   DB_HOST      where MySQL runs (default 127.0.0.1)
//   DB_PORT      its port (default 3306)
//   DB_NAME      the database
//   DB_USER      the database user
//   DB_PASSWORD  that user's password
//   DB_SOCKET    instead of host and port: the path of MySQL's socket file
//   DB_SSL       set to 1 when MySQL runs on another machine: the connection is then encrypted
//
// The tables are made on the first connection. One helper thread (db-worker.mjs) holds the
// connection; each question waits for its answer, so the pages read from top to bottom.

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MessageChannel, Worker, receiveMessageOnPort } from "node:worker_threads";

const envFile = fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile); // what is already set in the environment stays

const env = process.env;
const config = env.DB_SOCKET
  ? { socketPath: env.DB_SOCKET }
  : { host: env.DB_HOST || "127.0.0.1", port: Number(env.DB_PORT) || 3306 };
Object.assign(config, { user: env.DB_USER || "", password: env.DB_PASSWORD || "", database: env.DB_NAME || "" });
const sameMachine = !!config.socketPath || /^(127\.0\.0\.1|::1|localhost)$/.test(config.host);
if (env.DB_SSL === "1" || env.DB_SSL === "true") config.ssl = {};
// MySQL 8 and later prove the password with the server's public key. Fetching that key without
// encryption is only safe when nobody can sit in between: when MySQL runs on this same machine.
else if (sameMachine) config.allowPublicKeyRetrieval = true;
const ready = !!(config.database && config.user);

/** Where the database is, for messages. Never the password. */
export const dbPlace = `${config.database || "(no DB_NAME)"} on ${config.socketPath || `${config.host}:${config.port}`}`;

/** An error from the database itself being away or not set up, as opposed to one wrong question. */
export class DatabaseDown extends Error {
  constructor(message, code = "") {
    super(message);
    this.name = "DatabaseDown";
    this.code = code;
    this.down = true;
  }
}

const WAIT = 15_000; // the longest one question may take
const REST = 10_000; // after a failed connection: answer "down" at once for this long, so nothing queues up

let worker = null;
let port = null;
let flag = null;
let asked = 0;
let downUntil = 0;
let downWith = null;

function start() {
  const shared = new SharedArrayBuffer(4);
  const channel = new MessageChannel();
  flag = new Int32Array(shared);
  port = channel.port1;
  worker = new Worker(new URL("./db-worker.mjs", import.meta.url), { workerData: { config, shared, port: channel.port2 }, transferList: [channel.port2] });
  const mine = worker;
  worker.on("error", (error) => console.error("The database thread stopped.", error));
  worker.on("exit", () => {
    if (worker === mine) worker = null;
  });
  return mine;
}

if (ready) {
  // start the thread now and let it load before the first question waits on it
  const first = start();
  await new Promise((resolve) => {
    first.once("online", resolve);
    first.once("error", resolve);
    first.once("exit", resolve);
  });
  // from here on the thread never keeps the program alive by itself
  first.unref();
}

function stop() {
  worker?.terminate();
  worker = null;
}

function down(error) {
  downUntil = Date.now() + REST;
  downWith = error;
  console.error(`The admin cannot reach its database (${dbPlace}): ${error.code || ""} ${error.message}`);
  return error;
}

/** Asks the database thread one question and waits here for the answer. */
function ask(message) {
  if (!ready) throw new DatabaseDown("DB_NAME and DB_USER are not set. Put them in the .env file beside server.mjs.", "DB_NOT_SET");
  if (Date.now() < downUntil) throw downWith;
  if (!worker) start().unref();

  const id = ++asked;
  Atomics.store(flag, 0, 0);
  port.postMessage({ ...message, id });
  if (Atomics.wait(flag, 0, 0, WAIT) === "timed-out") {
    stop();
    throw down(new DatabaseDown("The database did not answer in time.", "DB_TIMEOUT"));
  }
  let reply;
  do reply = receiveMessageOnPort(port)?.message;
  while (reply && reply.id !== id);
  if (!reply) {
    stop();
    throw down(new DatabaseDown("The database thread gave no answer.", "DB_NO_ANSWER"));
  }
  if (reply.error) {
    const { message: text, code, errno, down: away } = reply.error;
    if (away) throw down(new DatabaseDown(text, code));
    throw Object.assign(new Error(text), { code, errno });
  }
  return reply.ok;
}

/** Only text, numbers and "nothing" go into a question; anything else is a mistake in the code. */
function plain(values) {
  return values.map((value) => {
    if (value === null || value === undefined) return null;
    if (typeof value === "boolean") return value ? 1 : 0;
    if (typeof value === "string" || (typeof value === "number" && Number.isFinite(value))) return value;
    throw new TypeError(`A database value must be text or a number, not ${typeof value}.`);
  });
}

export const all = (sql, ...values) => ask({ op: "rows", sql, values: plain(values) });
export const get = (sql, ...values) => all(sql, ...values)[0];
/** Runs a change and gives back the id of a new row. */
export const run = (sql, ...values) => ask({ op: "run", sql, values: plain(values) }).id;

/** All changes inside `work` happen together or not at all. `work` must not wait for anything. */
export function together(work) {
  ask({ op: "begin" });
  try {
    const result = work();
    ask({ op: "commit" });
    return result;
  } catch (error) {
    try {
      ask({ op: "rollback" });
    } catch {
      // the connection is gone, and with it the changes that were not finished
    }
    throw error;
  }
}

/** Connects (and makes the tables the first time). Throws DatabaseDown when that fails. */
export const connect = () => ask({ op: "ping" });

/** The whole database as SQL text, for a backup. */
export const backup = () => ask({ op: "dump" });

/** What Settings starts with. Business details stay empty until the owner fills them in. */
const defaults = {
  // the name, phone and email as the owner's own quotation prints them; both are on the public site too
  business_name: "Web Craftify",
  business_address: "",
  business_phone: "+94 70 126 0560 (Phone & WhatsApp)",
  business_email: "hirushan.perera2000@gmail.com",
  prepared_name: "",
  prepared_role: "",
  bank_account: "",
  bank_number: "",
  bank_name: "",
  bank_branch: "",
  currency: "LKR",
  tax_label: "Tax",
  invoice_prefix: "INV-",
  invoice_next: "1",
  invoice_days: "7",
  invoice_bank: "",
  quote_prefix: "WC-Q-{year}-",
  quote_next: "1",
  quote_days: "30",
  timezone: "Asia/Colombo",
};
export const settingKeys = Object.keys(defaults);

export function settings() {
  const out = { ...defaults };
  for (const row of all("SELECT name, value FROM settings")) out[row.name] = row.value;
  return out;
}
export const setting = (key) => get("SELECT value FROM settings WHERE name = ?", key)?.value ?? defaults[key] ?? "";
export const setSetting = (key, value) =>
  run("INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?", key, String(value), String(value));

export const now = () => new Date().toISOString();

/** Today's date as YYYY-MM-DD in the owner's time zone, not the server's. */
export function today() {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: setting("timezone"), year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch {
    // a time zone the server does not know
    return new Date().toISOString().slice(0, 10);
  }
}
