// The numbers of quotations and invoices, in the owner's own formats: WC-Q-2026-031 and INV-000016.

import { setSetting } from "./db.mjs";

const digits = { quote: 3, invoice: 6 };
const prefix = (kind, s, day) => String(s[`${kind}_prefix`] || "").replaceAll("{year}", day.slice(0, 4));
const counter = (kind, s) => Math.max(1, parseInt(s[`${kind}_next`], 10) || 1);

/** The number the next quotation or invoice gets. */
export const nextNumber = (kind, s, day) => prefix(kind, s, day) + String(counter(kind, s)).padStart(digits[kind], "0");

/** After a new paper is saved: when it used the counter (or a later number), the counter moves past it. */
export function numberUsed(kind, number, s, day) {
  const start = prefix(kind, s, day);
  const rest = number.startsWith(start) ? number.slice(start.length) : "";
  if (/^\d{1,9}$/.test(rest) && Number(rest) >= counter(kind, s)) setSetting(`${kind}_next`, Number(rest) + 1);
}
