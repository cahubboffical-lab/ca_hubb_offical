import {searchPath} from "./lib/seo-search-url";
import { NextResponse } from 'next/server';
import { publicCategorySlug } from './lib/seo-category-url';
export function middleware(request){
 const url=request.nextUrl.clone();
 if(url.pathname==='/site-map'){url.pathname='/sitemap';return NextResponse.redirect(url,308);}
 if(url.pathname==='/ads' && url.searchParams.get('query')?.trim()){const target=new URL(searchPath(url.searchParams),url.origin);url.pathname=target.pathname;url.search=target.search;return NextResponse.redirect(url,307);}
 if(url.pathname==='/ads' && url.searchParams.get('category')){url.pathname='/ads/'+encodeURIComponent(publicCategorySlug(url.searchParams.get('category')));url.searchParams.delete('category');return NextResponse.redirect(url,308);}
 return NextResponse.next();
}
export const config={matcher:['/ads','/site-map']};
