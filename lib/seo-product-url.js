const aliases = Object.freeze({
  "iphone-15-pro-max": "tqccagqrfr"
});
export function productBackendSlug(slug) {
  return Object.prototype.hasOwnProperty.call(aliases,slug) ? aliases[slug] : slug;
}
function productPublicAlias(id) {
  return Object.keys(aliases).find(key => aliases[key] === id);
}
export function productSeoName(item) {
  return String(item?.name || item?.translated_item?.name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'');
}
export function productSeoPath(item) {
  const id=String(item?.slug || '');
  if (!id) return '/ads';
  const alias=productPublicAlias(id);
  if (alias) return '/ad-details/'+alias;
  const name=productSeoName(item);
  return name ? '/ad-details/'+name+'/'+encodeURIComponent(id) : '/ad-details/'+encodeURIComponent(id);
}
