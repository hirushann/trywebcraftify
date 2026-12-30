// The little the admin needs a script for: asking before a delete, printing, and adding up an invoice
// while it is typed. Every page also works without it.

for (const form of document.querySelectorAll("form[data-confirm]")) {
  form.addEventListener("submit", (event) => {
    if (!window.confirm(form.dataset.confirm)) event.preventDefault();
  });
}

// the "More" drawer of the phone menu closes with Escape
for (const drawer of document.querySelectorAll("details[data-drawer]")) {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !drawer.open) return;
    drawer.open = false;
    drawer.querySelector("summary").focus();
  });
}

for (const button of document.querySelectorAll("[data-print]")) {
  button.addEventListener("click", () => window.print());
}

const invoice = document.querySelector("form[data-invoice]");
if (invoice) {
  const lines = invoice.querySelector("[data-lines]");
  const template = invoice.querySelector("template[data-line]");
  const add = invoice.querySelector("[data-add]");
  const show = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /** "1,250.50" → 1250.5; anything that is not a number → null */
  const read = (text) => {
    const s = String(text).replace(/[,\s]/g, "");
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  };

  const sum = () => {
    let sub = 0;
    for (const row of lines.rows) {
      const price = read(row.querySelector("[name=item_price]").value);
      const count = row.querySelector("[name=item_qty]").value.trim();
      const n = count === "" ? 1 : read(count.replace(",", "."));
      const amount = price == null || n == null ? null : Math.round(n * price * 100) / 100;
      row.querySelector("[data-amount]").textContent = amount == null ? "" : show.format(amount);
      if (amount != null) sub += amount;
    }
    const discount = Math.max(0, Math.min(read(invoice.elements.discount.value) || 0, Math.max(sub, 0)));
    const rate = read(invoice.elements.tax_rate.value.replace("%", "")) || 0;
    const tax = Math.round((sub - discount) * rate) / 100;
    invoice.querySelector("[data-total]").textContent = show.format(sub - discount + tax);
  };

  add.hidden = false;
  add.nextElementSibling.textContent = "An empty line is left out.";
  add.addEventListener("click", () => {
    lines.append(template.content.cloneNode(true));
    lines.rows[lines.rows.length - 1].querySelector("input").focus();
  });
  invoice.addEventListener("input", sum);
  sum();
}
