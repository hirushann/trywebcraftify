// Sets the admin password, on the machine the site runs on:  npm run admin:password
// The password is typed here and never shown; only its hash is stored in the database.
// It needs the database to be set up first: see the .env file in DEPLOY.md, "The admin".

import { createInterface } from "node:readline";
import { MIN_PASSWORD, hasPassword, setPassword } from "./auth.mjs";
import { connect, dbPlace } from "./db.mjs";

function ask(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let hide = false;
    // what is typed is not written back to the screen
    rl._writeToOutput = (text) => {
      if (!hide) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.output.write("\n");
      rl.close();
      resolve(answer);
    });
    hide = true;
  });
}

try {
  connect();
} catch (error) {
  console.error(`Cannot reach the database ${dbPlace}.`);
  console.error(`${error.code || ""} ${error.message}`.trim());
  console.error("Check DB_NAME, DB_USER and DB_PASSWORD in the .env file in this folder. Nothing was changed.");
  process.exit(1);
}

if (!process.stdin.isTTY) {
  console.error("Run this in a terminal, so the password can be typed without showing it.");
  process.exit(1);
}

console.log(hasPassword() ? "This replaces the admin password and signs every browser out." : "This sets the admin password for the first time.");
const first = await ask(`New password (at least ${MIN_PASSWORD} characters, not shown while you type): `);
if (first.length < MIN_PASSWORD) {
  console.error(`That is shorter than ${MIN_PASSWORD} characters. Nothing was changed.`);
  process.exit(1);
}
if (first.length > 200) {
  console.error("That is too long. Nothing was changed.");
  process.exit(1);
}
const again = await ask("The same password again: ");
if (first !== again) {
  console.error("The two were not the same. Nothing was changed.");
  process.exit(1);
}
await setPassword(first);
console.log(`Done. Sign in at /admin/ with this password. (Kept in the database ${dbPlace})`);
process.exit(0);
