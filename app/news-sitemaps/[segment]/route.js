import { newsPath } from "@/lib/seo-news-url";
import { newsPage, siteOrigin, escapeXml, NEWS_PAGES_PER_SHARD } from "@/lib/news-sitemaps";
export const dynamic = "force-dynamic";
export async function GET(_request, { params }) {
  const { segment } = await params;
  if (!/^[1-9]\d*\.xml$/.test(segment)) return new Response("Not found", { status:404 });
  const number = Number(segment.slice(0,-4));
  if (!Number.isSafeInteger(number) || number > 1000000) return new Response("Not found",{status:404});
  try {
    const first = await newsPage(1);
    const last = Math.max(1,Math.floor(Number(first.last_page)||1));
    const start = (number-1)*NEWS_PAGES_PER_SHARD+1;
    if (start > last) return new Response("Not found",{status:404});
    const end = Math.min(last,start+NEWS_PAGES_PER_SHARD-1);
    const records = [];
    // Bounded concurrency keeps the Laravel API responsive.
    for(let p=start;p<=end;p+=5){
      const pages=Array.from({length:Math.min(5,end-p+1)},(_,i)=>p+i);
      const batch=await Promise.all(pages.map(n=>n===1?first:newsPage(n)));
      for(const result of batch) records.push(...result.data);
    }
    const base=siteOrigin();
    const seen = new Set();
    const urls=records.filter(item => item?.id != null && !seen.has(String(item.id)) && seen.add(String(item.id))).map(item => {
      const loc=`${base}${newsPath(item)}`;
      return `<url><loc>${escapeXml(loc)}</loc></url>`;
    }).join("");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, s-maxage=3600"}});
  }catch(err){
    console.error("News sitemap shard failed:",err);
    return new Response("News sitemap temporarily unavailable",{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
