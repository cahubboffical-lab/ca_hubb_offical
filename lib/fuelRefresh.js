import "server-only";
import { savePrices, validPrice } from "./fuelStore";
const API = "https://api2.autoones.com/api/fuel-prices";
export async function refreshFuelPrices() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(API, { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw Error(`Fuel API HTTP ${response.status}`);
    const json = await response.json();
    if (!Array.isArray(json?.prices)) throw Error("Invalid fuel API payload");
    const lookup = Object.fromEntries(json.prices.filter(x => x && typeof x.slug === "string").map(x => [x.slug, x]));
    const selected = [["petrol", "petrol_super"], ["diesel", "high_speed_diesel"]].map(([slug, fuel]) => {
      const item = lookup[slug];
      const price = validPrice(item?.price_pkr);
      if (price === null) throw Error(`Invalid or missing ${slug} price; keeping saved values`);
      return { fuel, price, updated_at: new Date().toISOString(), effective_date: item.effective_date || null, source: "OGRA via AutoOnes" };
    });
    savePrices(selected);
    return { updated: selected.length };
  } catch (error) {
    console.error("[CA HUBB fuel refresh]", error.message);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
