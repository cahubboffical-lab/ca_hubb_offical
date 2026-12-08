export function newsRouteId(value) {
  const raw = String(value ?? "");
  return /^\d+$/.test(raw) ? raw : (raw.match(/--(\d+)$/)?.[1] || raw);
}
export function newsPath(item) {
  const id = String(item?.id ?? "");
  const html = String(item?.english_html || "");
  const heading = html.match(/<(?:h1|h2|h3|title)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|title)>/i);
  const firstP = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const slug = String(heading?.[1] || firstP?.[1] || "").replace(/<[^>]+>/g," ").replace(/&(?:nbsp|amp|quot|#39|lt|gt);/gi," ").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g, "").slice(0,90).replace(/-+$/g, "");
  return `/news/${slug && /^\d+$/.test(id) ? slug + "--" + id : encodeURIComponent(id)}`;
}
