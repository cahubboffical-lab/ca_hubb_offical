export const planUrl = "/user-subscription?category=short-stay";
export const requiredCode = "SHORT_STAY_SUBSCRIPTION_REQUIRED";
export const enabled = process.env.NEXT_PUBLIC_SHORTSTAY_SUBSCRIPTIONS === "true";
export const preview = process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_SHORTSTAY_PREVIEW === "blocked";

export function isStayPlan(plan) {
  return Array.isArray(plan?.categories) && plan.categories.length === 1 &&
    (plan.categories[0]?.slug === "short-stay" ||
      plan.categories[0]?.name?.trim().toLowerCase() === "short stay");
}

export function accessState(data, owner) {
  if (!owner || String(data?.user_id) !== String(owner)) return "unknown";
  if (data.free_listing_used === false) return "free";
  if (data.free_listing_used !== true) return "unknown";
  if (["expired","exhausted","none","pending"].includes(data.status)) return data.status;
  if (data.status !== "active" || !Number.isSafeInteger(data.remaining) || data.remaining < 0)
    return "unknown";
  return data.remaining > 0 ? "paid" : "exhausted";
}

export async function checkStayAccess(api, owner, signal) {
  if (preview) return "none";
  if (!enabled) return "legacy";
  const result = await api.get("stays/host/listings", {signal, headers:{Accept:"application/json"}});
  const state = accessState(result.data?.short_stay_access, owner);
  if (result.data?.error || state === "unknown")
    throw new Error("Unable to verify your Short Stay allowance. Please try again.");
  return state;
}
export const allowed = state => ["free","paid","legacy"].includes(state);
export function denial(state) {
  if (state === "pending") return "Your payment is under review. Check again after approval.";
  if (state === "expired") return "Your Short Stay package has expired. Choose a new package to continue.";
  if (state === "exhausted") return "You have used all your Short Stay listing credits. Choose a new package to continue.";
  return "You have used your free Short Stay listing. Purchase a Short Stay package to list another property.";
}
