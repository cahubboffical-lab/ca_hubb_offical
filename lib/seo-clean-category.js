import {searchPath,searchTerm} from "./seo-search-url";
import { publicCategorySlug } from './seo-category-url';
export function cleanCategoryUrl(href) {
  if(typeof href !== 'string') return href;
  const m=href.match(/^((?:https?:\/\/(?:www\.)?cahubb\.com)?)(\/ads)\/?(?:\?([^#]*))?(#.*)?$/i);
  if(!m) return href;
  const q=new URLSearchParams(m[3]||'');
  if(q.get('lang')==='en') q.delete('lang');
  if(q.get('query')?.trim()) return m[1]+searchPath(q)+(m[4]||'');
  if(!q.get('category')) return m[1]+'/ads'+(q.size?'?'+q.toString():'')+(m[4]||'');
  const category=q.get('category');
  if(!category) return href;
  q.delete('category');
  const rest=q.toString();
  return m[1]+m[2]+'/'+encodeURIComponent(publicCategorySlug(category))+(rest?'?'+rest:'')+(m[4]||'');
}
export function categoryParams(pathname, query) {
  const q=new URLSearchParams(query);
  const searchMatch=pathname?.match(/^\/search\/([^/]+)\/?$/);
  if(searchMatch && !q.has('query')) {try {q.set('query',searchTerm(decodeURIComponent(searchMatch[1])));} catch {}}
  const m=pathname?.match(/^\/ads\/([^/]+)\/?$/);
  if(m) { try { q.set('category',decodeURIComponent(m[1])); } catch {} }
  return q;
}
