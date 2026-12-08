import { getAllSitemapEntries } from "@/lib/seo-catalog-source";
import { CATALOG_SHARD_SIZE, catalogUrlXml } from "@/lib/catalog-sitemaps";
export const dynamic = "force-dynamic";
export async function GET(_request,{params}) {
  const {segment}=await params;
  if(!/^[1-9]\d*\.xml$/.test(segment)) return new Response("Not found",{status:404});
  const n=Number(segment.slice(0,-4));
  if(!Number.isSafeInteger(n) || n < 2) return new Response("Not found",{status:404});
  try {
    const all=await getAllSitemapEntries();
    const entries=all.slice((n-1)*CATALOG_SHARD_SIZE,n*CATALOG_SHARD_SIZE);
    if(!entries.length) return new Response("Not found",{status:404});
    const xml=`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.map(catalogUrlXml).join("")}</urlset>`;
    return new Response(xml,{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, s-maxage=3600"}});
  }catch(err){
    console.error("Catalog sitemap shard unavailable",err);
    return new Response("Catalog sitemap temporarily unavailable",{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
