
// CAHUBB_CHATBOT_INTENT_V25
import { parseBudget, normalizePriceText } from "./price-parser.mjs";

const CITIES = [
  "Islamabad", "Rawalpindi", "Lahore", "Karachi",
  "Faisalabad", "Multan", "Peshawar", "Quetta",
  "Gujranwala", "Sialkot", "Hyderabad", "Bahawalpur",
  "Sargodha", "Abbottabad", "Gujrat", "Sukkur",
  "Sahiwal", "Mardan", "Jhelum", "Wah Cantt"
];

const GROUPS = [
  ["mobiles", /\b(iphones?|samsung|mobile phones?|mobiles?|smartphones?)\b/i],
  ["motors", /\b(cars?|corolla|civic|toyota|honda|suzuki|vehicles?|gari|gaari|bikes?)\b/i],
  ["property", /\b(houses?|plots?|apartments?|property|ghar|marla|kanal|flats?)\b/i],
  ["electronics", /\b(laptops?|computers?|cameras?|electronics|televisions?)\b/i],
  ["furniture", /\b(furniture|sofas?|tables?|chairs?)\b/i],
  ["jobs", /\b(jobs?|vacancies)\b/i]
];

export function parseIntent(input) {
  const text = normalizePriceText(input).trim();

  const budget = parseBudget(text);

  const city = CITIES.find(name =>
    new RegExp("\\b" + name + "\\b", "i").test(text)
  );

  const group = GROUPS.find(([, pattern]) =>
    pattern.test(text)
  )?.[0];

  const informational =
    /\b(what is|who is|how to|how do|kya hai|kia hai|kaise|kese|policy|refund|support|verification|inspection|calculator|services|my ads|contact seller)\b/i.test(text);

  const wantsSearch =
    Boolean(group || budget.matched) ||
    /\b(show|find|search|buy|chahiye|dikhao|dhundo|dhoondo|khareedna)\b/i.test(text);

  if (informational || !wantsSearch)
    return { intent: "knowledge", question: input };

  let search = text;

  if (budget.matched)
    search = search.replace(budget.matched, " ");

  if (city)
    search = search.replace(
      new RegExp("\\b" + city + "\\b", "gi"), " "
    );

  search = search
    .replace(/\b(?:please|can you|could you|show me|find me|search for|i want|i need|looking for|mujhe|mere liye|show|find|search|buy|available|chahiye|dikhao|dhundo|dhoondo|mein|main|in|at|near|ka|ki|ke|hai|hain|a|an|the)\b/gi, " ")
    .replace(/[?!,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  search = search.replace(/\biphones\b/gi, "iphone");

  return {
    intent: "listing",
    search,
    ...(group ? { group } : {}),
    ...(city ? { city } : {}),
    ...(budget.min_price !== undefined
      ? { min_price: budget.min_price } : {}),
    ...(budget.max_price !== undefined
      ? { max_price: budget.max_price } : {})
  };
}
