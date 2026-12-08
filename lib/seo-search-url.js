export function searchPath(params) {
  const p = new URLSearchParams(params);
  const query = p.get('query');
  if (p.get('lang') === 'en') p.delete('lang');
  if (!query || !query.trim()) { p.delete('query'); return '/ads'+(p.size?'?'+p.toString():''); }
  p.delete('query');
  // Normal words use readable paths; preserve exact complex search terms in a query value.
  const simple = /^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+)*$/u.test(query);
  const slug = simple ? query.replace(/ /g,'-') : (query.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,100)||'term');
  if (!simple) p.set('query',query);
  return '/search/'+encodeURIComponent(slug)+(p.size?'?'+p.toString():'');
}
export function searchTerm(segment, exact) { return typeof exact === 'string' ? exact : segment.replace(/-/g,' '); }
