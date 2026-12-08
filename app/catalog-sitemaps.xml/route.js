import { getAllSitemapEntries } from "@/lib/seo-catalog-source";
import { CATALOG_SHARD_SIZE, xmlEscape, catalogOrigin } from "@/lib/catalog-sitemaps";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const entries = await getAllSitemapEntries();
    const shards = Math.max(1, Math.ceil(entries.length / CATALOG_SHARD_SIZE));
    const site = catalogOrigin();
    const urls = Array.from({ length: shards }, (_, i) => i === 0
      ? `${site}/sitemap.xml` : `${site}/catalog-sitemaps/${i+1}.xml`);
    const items = urls.map(url => `<sitemap><loc>${xmlEscape(url)}</loc></sitemap>`).join("");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</sitemapindex>`,{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, s-maxage=3600"}});
  } catch(err) {
    console.error("Catalog sitemap index unavailable",err);
    return new Response("Catalog sitemap temporarily unavailable", {status:503,headers:{"Cache-Control":"no-store"}});
  }
}
