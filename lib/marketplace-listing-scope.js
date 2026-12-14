import { categoryApi, allItemApi } from "@/utils/api";

// Top-level IDs from the backend category inventory. Descendants are resolved live.
const rootsByScope = {
  motors: [104, 455],
  property: [219],
  electronics: [11, 410, 453, 15],
};
export function unpackListings(response) {
  const p = response?.data?.data;
  if (response?.data?.error === true || !Array.isArray(p?.data)) {
    throw new Error("Unexpected listing/category API response");
  }
  return p;
}
async function categories(parent) {
  const result = [];
  for (let page = 1; page <= 50; page++) {
    const p = unpackListings(await categoryApi.getCategory({ category_id: parent, page }));
    result.push(...p.data);
    if (page >= Number(p.last_page || 1)) return result;
  }
  throw new Error("Category pagination limit reached");
}
export async function scopeCategories(scope) {
  const wanted = rootsByScope[scope];
  if (!wanted) throw new Error("Unknown listing scope");
  const roots = (await categories()).filter(c => wanted.includes(Number(c.id)));
  const found = new Map();
  async function walk(c) {
    if (!c || c.id == null || found.has(String(c.id))) return;
    found.set(String(c.id), c);
    let children = Array.isArray(c.subcategories) ? c.subcategories : [];
    if (Number(c.subcategories_count || 0) > children.length || !Array.isArray(c.subcategories)) {
      children = await categories(c.id);
    }
    for (const child of children) {
      if (String(child.parent_category_id) === String(c.id)) await walk(child);
    }
  }
  for (const root of roots) await walk(root);
  return [...found.values()];
}
export function itemCategoryId(item) {
  return String(item?.category_id ?? item?.category?.id ?? "");
}
export function inScope(item, allowed) {
  return allowed.has(itemCategoryId(item));
}
export function locationParams(cityData = {}, KmRange = 0) {
  if (Number(KmRange) > 0 && (cityData?.areaId || cityData?.city)) {
    return {radius: KmRange, latitude: cityData.lat, longitude: cityData.long};
  }
  if (cityData?.areaId) return {area_id: cityData.areaId};
  if (cityData?.city) return {city: cityData.city};
  if (cityData?.state) return {state: cityData.state};
  if (cityData?.country) return {country: cityData.country};
  return {};
}
export async function scopedPages(cats, cursor, params = {}) {
  const allowed = new Set(cats.map(c => String(c.id)));
  const next = Object.fromEntries(cats.map(c => [c.id, null]));

  if (!cats.length) {
    return {items: [], next, message: ""};
  }

  const page = Math.max(0, ...Object.values(cursor).map(v => Number(v) || 0));

  if (!page) {
    return {items: [], next, message: ""};
  }

  const response = await allItemApi.getItems({
    ...params,
    page
  });

  const p = unpackListings(response);

  const items = p.data.filter(item =>
    item?.id != null && inScope(item, allowed)
  );

  next[cats[0].id] =
    Number(p.last_page || 1) > page ? page + 1 : null;

  return {
    items,
    next,
    message: items.length && /no ads found/i.test(response.data?.message || "")
      ? response.data.message
      : ""
  };
}
export function mergeItems(oldItems, newItems) {
  return [...new Map([...oldItems, ...newItems].map(i => [String(i.id), i])).values()];
}
