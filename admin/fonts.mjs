// The admin uses the site's own two fonts. The built site already holds their files and the
// lines that describe them, so those lines are read from it once. No build yet: system fonts.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

let css = "";
try {
  const page = readFileSync(fileURLToPath(new URL("../out/index.html", import.meta.url)), "utf8");
  const blocks = (page.match(/@font-face\s*\{[^}]*\}/g) || []).filter((b) => b.includes("Red Hat") && !b.includes("\\") && !b.includes("<"));
  css = [...new Set(blocks)].join("\n");
} catch {
  // nothing to read
}

export const fontsCss = css;
export const fontsStamp = createHash("sha256").update(css).digest("hex").slice(0, 10);
