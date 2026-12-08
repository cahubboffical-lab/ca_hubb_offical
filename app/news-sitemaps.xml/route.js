import { newsPage, siteOrigin, escapeXml, NEWS_PAGES_PER_SHARD } from "@/lib/news-sitemaps";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const first = await newsPage(1);
    const totalPages = Math.max(1, Math.floor(Number(first.last_page) || 1));
    const shards = Math.ceil(totalPages / NEWS_PAGES_PER_SHARD);
    const base = siteOrigin();
    const items = Array.from({ length: shards }, (_, i) => `<sitemap><loc>${escapeXml(`${base}/news-sitemaps/${i+1}.xml`)}</loc></sitemap>`).join("");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</sitemapindex>`, { headers: { "Content-Type":"application/xml; charset=utf-8", "Cache-Control":"public, s-maxage=3600" } });
  } catch (err) {
    console.error("News sitemap index failed:",err);
    return new Response("News sitemap temporarily unavailable", { status:503, headers:{"Cache-Control":"no-store"} });
  }
}
