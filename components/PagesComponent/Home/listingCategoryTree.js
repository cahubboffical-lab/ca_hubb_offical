import { categoryApi } from '@/utils/api';
export async function categoryTree(slugs) {
  const ids = new Set(), names = new Set(), visited = new Set();
  async function pages(parent) {
    const result = [];
    for (let page = 1; page <= 50; page++) {
      const response = await categoryApi.getCategory({category_id: parent, page});
      const p = response?.data?.data;
      if (response?.data?.error || !Array.isArray(p?.data)) throw new Error('Category API unavailable');
      result.push(...p.data);
      if (page >= Number(p.last_page || 1)) return result;
    }
    throw new Error('Category pagination limit reached');
  }
  async function visit(c) {
    if (c.id == null || visited.has(String(c.id))) return;
    visited.add(String(c.id)); ids.add(String(c.id));
    if (c.slug) names.add(c.slug);
    const embedded = Array.isArray(c.subcategories) ? c.subcategories : [];
    const children = Number(c.subcategories_count || 0) > embedded.length ? await pages(c.id) : embedded;
    for (const child of children) await visit(child);
  }
  const roots = (await pages()).filter(c => slugs.includes(c.slug));
  for (const root of roots) await visit(root);
  return {roots, ids, names};
}
export function belongsTo(item, tree) {
  if (!tree) return false;
  const leaf = item.category_id ?? item.category?.id;
  if (leaf != null) return tree.ids.has(String(leaf));
  const slug = item.category?.slug ?? item.category_slug;
  return !!slug && tree.names.has(slug);
}
