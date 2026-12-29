
// CAHUBB_CHATBOT_PRICE_V25

const NUMBER = "(?:\\d{1,3}(?:,\\d{2,3})+|\\d+)(?:\\.\\d+)?";
const UNIT = "(?:crores?|cr|lakhs?|lacs?|lac|lakh|hazaar|hazar|thousand|million|k|m)";
const MONEY = "(?:(?:pkr|rs\\.?|rupees?)\\s*)?(" + NUMBER + ")\\s*(" + UNIT + ")?";

export function normalizePriceText(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[\u06F0-\u06F9]/g, c =>
      String(c.charCodeAt(0) - 0x06F0))
    .replace(/[\u0660-\u0669]/g, c =>
      String(c.charCodeAt(0) - 0x0660))
    .replace(/\u0644\u0627\u06A9\u06BE/g, "lakh")
    .replace(/\u06A9\u0631\u0648\u0691/g, "crore")
    .replace(/\u06C1\u0632\u0627\u0631/g, "hazar");
}

export function parseAmount(number, unit = "") {
  const n = Number(String(number).replace(/,/g, ""));
  const u = unit.toLowerCase();

  let multiplier = 1;

  if (/^(crores?|cr)$/.test(u)) multiplier = 10000000;
  else if (/^(lakhs?|lacs?)$/.test(u)) multiplier = 100000;
  else if (/^(million|m)$/.test(u)) multiplier = 1000000;
  else if (/^(hazaar|hazar|thousand|k)$/.test(u)) multiplier = 1000;

  const result = Math.round(n * multiplier);

  return Number.isSafeInteger(result) && result > 0
    ? result : null;
}

export function parseBudget(input) {
  const text = normalizePriceText(input);

  const range = new RegExp(
    "\\b(?:between|from)\\s+" + MONEY +
    "\\s*(?:and|to|-)\\s*" + MONEY + "(?![\\w.])", "i"
  ).exec(text);

  if (range) {
    const min = parseAmount(range[1], range[2] || range[4]);
    const max = parseAmount(range[3], range[4] || range[2]);

    if (min && max && min <= max)
      return {
        min_price: min,
        max_price: max,
        matched: range[0]
      };
  }

  const upper = new RegExp(
    "\\b(?:under|below|up to|upto|less than|max(?:imum)?|within|budget(?: of)?)\\s+" +
    MONEY + "(?![\\w.])", "i"
  ).exec(text);

  if (upper) {
    const amount = parseAmount(upper[1], upper[2]);

    if (amount)
      return {max_price: amount, matched: upper[0]};
  }

  const lower = new RegExp(
    "\\b(?:above|over|more than|at least|min(?:imum)?)\\s+" +
    MONEY + "(?![\\w.])", "i"
  ).exec(text);

  if (lower) {
    const amount = parseAmount(lower[1], lower[2]);

    if (amount)
      return {min_price: amount, matched: lower[0]};
  }

  const local = new RegExp(
    MONEY + "\\s*(?:se kam|tak|ke andar|kay andar)\\b", "i"
  ).exec(text);

  if (local) {
    const amount = parseAmount(local[1], local[2]);

    if (amount)
      return {max_price: amount, matched: local[0]};
  }

  return {};
}
