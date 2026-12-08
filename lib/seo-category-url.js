import rows from "./seo-category-map.json";
const byBackend = new Map(rows.map(c => [c.slug,c.alias]));
const byAlias = new Map(rows.map(c => [c.alias,c.slug]));
export function publicCategorySlug(value) { return byBackend.get(value) || value || ""; }
export function backendCategorySlug(value) { return byAlias.get(value) || value || ""; }
