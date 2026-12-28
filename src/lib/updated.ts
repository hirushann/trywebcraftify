// The day the site last changed: the date of the last commit. Used for "Last updated", the sitemap and structured data.
// It runs while the site is built, never in the browser.
import { execSync } from "node:child_process";

function read() {
  try {
    const day = execSync("git log -1 --format=%cs", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) return day;
  } catch {
    // no git here: fall through to today
  }
  return new Date().toISOString().slice(0, 10);
}

/** For example "2026-12-29". */
export const updated = read();
/** For example "29 December 2026". */
export const updatedText = new Date(`${updated}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
