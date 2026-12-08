// SEO-only helper. Do not change display, pricing or checkout currency.
// A listing-specific ISO currency takes priority over the site's currency setting.
export function seoPriceCurrency(item) {
  const candidates = [
    item?.currency?.iso_code,
    item?.currency?.code,
    item?.currency_iso_code,
    item?.currency_code,
    item?.currency?.currency_code,
    item?.currency?.iso,
    item?.currency?.currency_iso_code,
    item?.price_currency,
    item?.currency_code_iso,
    process.env.NEXT_PUBLIC_CURRENCY_ISO_CODE,
  ];
  for (const candidate of candidates) {
    const value = typeof candidate === "string" ? candidate.trim().toUpperCase() : "";
    if (/^[A-Z]{3}$/.test(value)) return value;
  }
  return null;
}
