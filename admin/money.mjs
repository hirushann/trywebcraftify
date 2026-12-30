// Money is kept in cents (whole numbers) and only turned into text for the page.

/** "1,250.50" → 125050. Gives null when the text is not an amount. */
export function toCents(text) {
  const s = String(text ?? "").replace(/[,\s]/g, "");
  if (!/^-?\d{1,10}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

const number = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** 125050, "LKR" → "LKR 1,250.50" */
export const money = (cents, currency = "") => `${currency ? currency + " " : ""}${number.format((cents || 0) / 100)}`;
const whole = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
/** 7300000 → "73,000" and 7300050 → "73,000.50": round sums without the cents, as the quotation prints them */
export const round = (cents) => ((cents || 0) % 100 === 0 ? whole.format((cents || 0) / 100) : number.format((cents || 0) / 100));
/** 125050 → "1250.50", for a form field */
export const plain = (cents) => ((cents || 0) / 100).toFixed(2);
/** 2 → "2", 1.5 → "1.5" */
export const qty = (n) => String(Math.round(n * 1000) / 1000);

/** The sums of a proposal or an invoice. */
export function sums(doc, items, paid = 0) {
  const sub = items.reduce((sum, item) => sum + item.amount, 0);
  const discount = Math.max(0, Math.min(doc.discount || 0, Math.max(sub, 0)));
  const tax = Math.round(((sub - discount) * (doc.tax_rate || 0)) / 100);
  const total = sub - discount + tax;
  return { sub, discount, tax, total, paid, balance: total - paid };
}

const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shown = (format) => (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso || "")) return "";
  const d = new Date(iso.slice(0, 10) + "T00:00:00Z");
  return Number.isNaN(d.getTime()) ? "" : format.format(d);
};
/** "2026-12-30" → "30 Dec 2026", for lists */
export const date = shown(short);
/** "2026-12-30" → "30 December 2026", as the quotation prints it */
export const longDate = shown(long);
/** "2026-12-30" → "2026/12/30", as the invoice prints it */
export const slashDate = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso || "") ? iso.slice(0, 10).replaceAll("-", "/") : "");
export const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(new Date(text + "T00:00:00Z").getTime());
export function addDays(iso, days) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Where an invoice stands, from its own status, what was paid and its due date. */
export function invoiceState(doc, paid, today) {
  if (doc.status === "draft" || doc.status === "void") return doc.status;
  if (doc.total > 0 && paid >= doc.total) return "paid";
  if (doc.due && doc.due < today) return "overdue";
  return paid > 0 ? "part paid" : "sent";
}
