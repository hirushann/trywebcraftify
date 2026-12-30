// The texts of a quotation. Each list is typed as one entry per line, and an entry with more
// than one part has its parts split by " | ", so a whole quotation fits in a few boxes.

import { clean } from "./http.mjs";

/** Every text a quotation holds, with its longest size. `lines` marks the ones typed over several lines. */
export const quoteFields = {
  overview: [1500, true],
  package_title: [80],
  group1_title: [60],
  group1: [800, true],
  group2_title: [60],
  group2: [800, true],
  price_label: [60],
  price_note: [80],
  price_extra: [120],
  highlights: [800, true],
  steps: [600, true],
  schedule: [600, true],
  timeline: [600, true],
  addons_note: [160],
  addons: [2000, true],
  excluded: [1200, true],
  terms: [2000, true],
};

/**
 * What a new quotation starts with: the standard parts of the owner's own quotation.
 * The parts about one client, and every price and delivery time, start empty.
 */
export const starter = {
  overview: "",
  package_title: "Complete website package",
  group1_title: "Design & build",
  group1: "",
  group2_title: "Hosting & care",
  group2: "",
  price_label: "Total investment",
  price_note: "One-time, all inclusive",
  price_extra: "",
  highlights: "",
  steps: "Sign and return | Accept on page 2\nPay the 50% advance | {first} to start\nGo live",
  schedule: "Advance, on confirmation | 50\nOn design approval | 30\nOn website launch | 20",
  timeline: "",
  addons_note: "Not included in the package price. Available at any time.",
  addons: "",
  excluded: "Copywriting, photography and paid stock images\nThird-party fees, such as payment gateway charges\nWork outside this scope, quoted separately",
  terms: "This quotation is valid until {valid}.\nThe client supplies text and images.\nThe website and code belong to the client on final payment.",
};

export function readBodyTexts(form) {
  const out = {};
  for (const [name, [max, lines]] of Object.entries(quoteFields)) out[name] = clean(form.get(name), max, !!lines);
  return out;
}

export function parseBody(json) {
  try {
    const data = JSON.parse(json || "{}");
    const out = {};
    for (const name of Object.keys(quoteFields)) out[name] = typeof data[name] === "string" ? data[name] : "";
    return out;
  } catch {
    return Object.fromEntries(Object.keys(quoteFields).map((name) => [name, ""]));
  }
}

/** "a\n\n b " → ["a", "b"] */
export const lines = (text) => String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
/** "Week 1 | Planning" → ["Week 1", "Planning"]; missing parts are "". */
export function parts(line, count) {
  const out = line.split("|").map((p) => p.trim());
  // a "|" too many belongs to the last part
  if (out.length > count) out.splice(count - 1, out.length, out.slice(count - 1).join(" | "));
  while (out.length < count) out.push("");
  return out;
}

/**
 * The payment schedule of a quotation: each line is "Milestone | 50", a share of the total in percent.
 * The last line takes what rounding leaves, so the amounts always add up to the total.
 */
export function schedule(text, total) {
  const rows = lines(text).map((line) => {
    const [name, share] = parts(line, 2);
    const percent = Number(String(share).replace("%", "").trim());
    return { name, percent: Number.isFinite(percent) && percent > 0 && percent <= 100 ? percent : 0 };
  });
  const sum = Math.round(rows.reduce((n, r) => n + r.percent, 0) * 100) / 100;
  let left = sum === 100 ? total : Math.round((total * sum) / 100);
  rows.forEach((row, i) => {
    row.amount = i === rows.length - 1 ? left : Math.round((total * row.percent) / 100);
    left -= row.amount;
  });
  return { rows, sum };
}
