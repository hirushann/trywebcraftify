// The thread that talks to MySQL. db.mjs hands it one question at a time and waits for the answer,
// so the rest of the admin can stay plain code that runs from top to bottom.

import { workerData } from "node:worker_threads";
import mysql from "mysql2/promise";

const { config, shared, port } = workerData;
const flag = new Int32Array(shared);

const table = "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

const hasColumn = async (c, name, column) =>
  (await c.query("SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?", [name, column]))[0].length > 0;
const hasRule = async (c, name, rule) =>
  (await c.query("SELECT 1 FROM information_schema.table_constraints WHERE table_schema = DATABASE() AND table_name = ? AND constraint_name = ?", [name, rule]))[0].length > 0;

/**
 * Each entry runs once, in order. Add a new entry to change the tables; never edit an old one.
 * An entry is a list of statements, or a function for changes to tables that already exist.
 * MySQL cannot undo a table it made, so every step must be safe to run a second time.
 */
const migrations = [
  [
    `CREATE TABLE IF NOT EXISTS settings (name VARCHAR(64) NOT NULL PRIMARY KEY, value TEXT NOT NULL) ${table}`,
    `CREATE TABLE IF NOT EXISTS sessions (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      csrf VARCHAR(64) NOT NULL,
      created BIGINT NOT NULL,
      expires BIGINT NOT NULL
    ) ${table}`,

    `CREATE TABLE IF NOT EXISTS clients (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL DEFAULT '',
      email VARCHAR(255) NOT NULL DEFAULT '',
      phone VARCHAR(255) NOT NULL DEFAULT '',
      address VARCHAR(1000) NOT NULL DEFAULT '',
      notes VARCHAR(5000) NOT NULL DEFAULT '',
      created VARCHAR(32) NOT NULL
    ) ${table}`,

    // quotations and invoices share one table: a client, a number, dates and a total.
    // A quotation keeps its texts in body; an invoice keeps its lines in items.
    // from_id and from_part: an invoice made from a quotation, and which line of its payment schedule.
    `CREATE TABLE IF NOT EXISTS docs (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      kind VARCHAR(10) NOT NULL,
      number VARCHAR(64) NOT NULL,
      client_id INT UNSIGNED NOT NULL,
      title VARCHAR(255) NOT NULL DEFAULT '',
      date VARCHAR(10) NOT NULL,
      due VARCHAR(10) NOT NULL DEFAULT '',
      currency VARCHAR(8) NOT NULL,
      tax_rate DOUBLE NOT NULL DEFAULT 0,
      discount BIGINT NOT NULL DEFAULT 0,
      total BIGINT NOT NULL DEFAULT 0,
      body MEDIUMTEXT NULL,
      notes VARCHAR(3000) NOT NULL DEFAULT '',
      status VARCHAR(16) NOT NULL DEFAULT 'draft',
      from_id INT UNSIGNED NULL,
      from_part INT NULL,
      created VARCHAR(32) NOT NULL,
      UNIQUE KEY docs_number (kind, number),
      KEY docs_client (client_id),
      KEY docs_from (from_id),
      CONSTRAINT docs_kind CHECK (kind IN ('quote', 'invoice')),
      CONSTRAINT docs_client_fk FOREIGN KEY (client_id) REFERENCES clients (id),
      CONSTRAINT docs_from_fk FOREIGN KEY (from_id) REFERENCES docs (id) ON DELETE SET NULL
    ) ${table}`,

    // money is kept in cents, so sums never drift
    `CREATE TABLE IF NOT EXISTS items (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      doc_id INT UNSIGNED NOT NULL,
      position INT NOT NULL,
      description VARCHAR(255) NOT NULL,
      detail VARCHAR(600) NOT NULL DEFAULT '',
      qty DOUBLE NOT NULL,
      unit VARCHAR(32) NOT NULL DEFAULT '',
      price BIGINT NOT NULL,
      amount BIGINT NOT NULL,
      KEY items_doc (doc_id),
      CONSTRAINT items_doc_fk FOREIGN KEY (doc_id) REFERENCES docs (id) ON DELETE CASCADE
    ) ${table}`,

    `CREATE TABLE IF NOT EXISTS payments (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      invoice_id INT UNSIGNED NOT NULL,
      date VARCHAR(10) NOT NULL,
      amount BIGINT NOT NULL,
      method VARCHAR(64) NOT NULL DEFAULT '',
      reference VARCHAR(128) NOT NULL DEFAULT '',
      created VARCHAR(32) NOT NULL,
      KEY payments_invoice (invoice_id),
      CONSTRAINT payments_invoice_fk FOREIGN KEY (invoice_id) REFERENCES docs (id)
    ) ${table}`,

    `CREATE TABLE IF NOT EXISTS tasks (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      notes VARCHAR(3000) NOT NULL DEFAULT '',
      due VARCHAR(10) NOT NULL DEFAULT '',
      done TINYINT NOT NULL DEFAULT 0,
      done_at VARCHAR(32) NOT NULL DEFAULT '',
      client_id INT UNSIGNED NULL,
      created VARCHAR(32) NOT NULL,
      KEY tasks_client (client_id),
      CONSTRAINT tasks_client_fk FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE SET NULL
    ) ${table}`,

    // a plan that a visitor sent from the site
    `CREATE TABLE IF NOT EXISTS submissions (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      created VARCHAR(32) NOT NULL,
      contact VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL DEFAULT '',
      company VARCHAR(255) NOT NULL DEFAULT '',
      business VARCHAR(255) NOT NULL DEFAULT '',
      problems VARCHAR(1000) NOT NULL DEFAULT '',
      today VARCHAR(255) NOT NULL DEFAULT '',
      timing VARCHAR(255) NOT NULL DEFAULT '',
      about VARCHAR(400) NOT NULL DEFAULT '',
      plan VARCHAR(5000) NOT NULL DEFAULT '',
      status VARCHAR(16) NOT NULL DEFAULT 'new',
      client_id INT UNSIGNED NULL,
      KEY submissions_client (client_id),
      CONSTRAINT submissions_client_fk FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE SET NULL
    ) ${table}`,
  ],

  // Projects. A quotation and a task can each belong to one project; the invoices of a
  // project are the ones made from its quotations.
  async (c) => {
    await c.query(`CREATE TABLE IF NOT EXISTS projects (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      client_id INT UNSIGNED NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'active',
      started VARCHAR(10) NOT NULL DEFAULT '',
      deadline VARCHAR(10) NOT NULL DEFAULT '',
      notes VARCHAR(5000) NOT NULL DEFAULT '',
      created VARCHAR(32) NOT NULL,
      KEY projects_client (client_id),
      CONSTRAINT projects_client_fk FOREIGN KEY (client_id) REFERENCES clients (id)
    ) ${table}`);
    for (const name of ["docs", "tasks"]) {
      if (!(await hasColumn(c, name, "project_id"))) await c.query(`ALTER TABLE ${name} ADD COLUMN project_id INT UNSIGNED NULL, ADD KEY ${name}_project (project_id)`);
    }
    // a deleted project lets its quotations go, and takes its tasks with it
    if (!(await hasRule(c, "docs", "docs_project_fk"))) {
      await c.query("ALTER TABLE docs ADD CONSTRAINT docs_project_fk FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL");
    }
    if (!(await hasRule(c, "tasks", "tasks_project_fk"))) {
      await c.query("ALTER TABLE tasks ADD CONSTRAINT tasks_project_fk FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE");
    }
  },
];

/** In the order a backup must be read back in: a table comes after the ones it points to. */
const tables = ["settings", "clients", "projects", "docs", "items", "payments", "tasks", "submissions", "sessions"];

let conn = null;
let inside = false; // true between "begin" and "commit" or "rollback"

async function migrate(c) {
  await c.query(`CREATE TABLE IF NOT EXISTS schema_version (id TINYINT NOT NULL PRIMARY KEY, version INT NOT NULL) ${table}`);
  const [rows] = await c.query("SELECT version FROM schema_version WHERE id = 1");
  const at = rows[0]?.version ?? 0;
  for (let i = at; i < migrations.length; i++) {
    if (typeof migrations[i] === "function") await migrations[i](c);
    else for (const statement of migrations[i]) await c.query(statement);
    await c.query("INSERT INTO schema_version (id, version) VALUES (1, ?) ON DUPLICATE KEY UPDATE version = ?", [i + 1, i + 1]);
  }
}

async function connection() {
  if (conn) return conn;
  const c = await mysql.createConnection({
    ...config,
    charset: "utf8mb4",
    // sums come back as numbers, and dates as the text they were stored as
    decimalNumbers: true,
    dateStrings: true,
    multipleStatements: false,
    connectTimeout: 4000,
    enableKeepAlive: true,
  });
  // the server closes a line that was quiet for a long time; the next question opens a new one
  c.on("error", () => {
    if (conn === c) conn = null;
    inside = false;
  });
  try {
    await migrate(c);
  } catch (error) {
    c.destroy();
    throw error;
  }
  inside = false;
  return (conn = c);
}

function drop() {
  conn?.destroy();
  conn = null;
  inside = false;
}

/** A backup as SQL text: every table and every row, to read into an empty database. Open sessions are left out. */
async function dump(c) {
  const out = [
    "-- WebCraftify admin backup. Read it into an empty MySQL database to get everything back.",
    "SET NAMES utf8mb4;",
    "SET FOREIGN_KEY_CHECKS = 0;",
    "",
  ];
  for (const name of ["schema_version", ...tables]) {
    const [[made]] = await c.query(`SHOW CREATE TABLE \`${name}\``);
    out.push(`${made["Create Table"].replace(/^CREATE TABLE /, "CREATE TABLE IF NOT EXISTS ")};`);
    if (name !== "sessions") {
      const [rows] = await c.query(`SELECT * FROM \`${name}\``);
      for (const row of rows) {
        const columns = Object.keys(row);
        out.push(`INSERT INTO \`${name}\` (${columns.map((k) => `\`${k}\``).join(", ")}) VALUES (${columns.map((k) => c.escape(row[k])).join(", ")});`);
      }
    }
    out.push("");
  }
  out.push("SET FOREIGN_KEY_CHECKS = 1;", "");
  return out.join("\n");
}

async function answer(message, retry = true) {
  try {
    const c = await connection();
    switch (message.op) {
      case "ping":
        return true;
      case "rows": {
        const [rows] = await c.execute(message.sql, message.values);
        return rows;
      }
      case "run": {
        const [result] = await c.execute(message.sql, message.values);
        return { id: result.insertId, changed: result.affectedRows };
      }
      case "begin":
        await c.query("START TRANSACTION");
        inside = true;
        return true;
      case "commit":
        await c.query("COMMIT");
        inside = false;
        return true;
      case "rollback":
        await c.query("ROLLBACK");
        inside = false;
        return true;
      case "dump":
        return await dump(c);
      default:
        throw new Error(`Unknown question: ${message.op}`);
    }
  } catch (error) {
    const lost = error?.fatal || /closed state|ECONNRESET|EPIPE|PROTOCOL_CONNECTION_LOST/.test(`${error?.code} ${error?.message}`);
    if (lost) {
      // a question outside a group of changes can simply be asked again on a new line
      const again = retry && conn && !inside && message.op !== "commit" && message.op !== "rollback";
      drop();
      if (again) return answer(message, false);
    }
    throw error;
  }
}

port.on("message", async (message) => {
  let reply;
  try {
    reply = { id: message.id, ok: await answer(message) };
  } catch (error) {
    reply = { id: message.id, error: { message: String(error?.message || error), code: error?.code || "", errno: error?.errno || 0, down: !conn } };
  }
  port.postMessage(reply);
  Atomics.store(flag, 0, 1);
  Atomics.notify(flag, 0);
});
