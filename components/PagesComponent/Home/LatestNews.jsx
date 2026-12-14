"use client";
import { readNewsPage } from './newsPaginationApi.js';
import NewsPagination from './NewsPagination.jsx';
import newsStyles from './NewsPagination.module.css';

import { newsPath } from "@/lib/seo-news-url";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const apiBase = `${process.env.NEXT_PUBLIC_API_URL || ""}${process.env.NEXT_PUBLIC_END_POINT || ""}`;
const textOnly = (html) => String(html || "")
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
  .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
  .replace(/\s+/g, " ").trim();

export function newsTitle(item, lang) {
  const html = lang === "ur" && item?.urdu_html ? item.urdu_html : item?.english_html;
  const match = String(html || "").match(/<(?:h1|h2|h3|title)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|title)>/i);
  const firstP = String(html || "").match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return textOnly(match?.[1] || firstP?.[1] || html).slice(0, 160);
}

export default function LatestNews({ full = false }) {
  const pathname = usePathname();
  const [origin, setOrigin] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [lang, setLang] = useState("en");

  useEffect(() => {
    setLang(new URLSearchParams(window.location.search).get("lang") || "en");
    setOrigin(window.location.pathname + window.location.search + window.location.hash);
  }, [pathname]);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    const controller=new AbortController();
    readNewsPage(page,full?16:3,lang,controller.signal).then(({rows,lastPage})=>{if(!cancelled){setItems(rows);setLastPage(lastPage);}}).catch(error=>{if(!cancelled){setItems([]);setError(error.message||'News unavailable');}}).finally(()=>{if(!cancelled)setLoading(false);});
    return () => {cancelled = true; controller.abort();};
  }, [page, lang, full]);

  return <section className="container ca-hubb-news" aria-label="Latest news">
    <div className="ca-hubb-news-heading"><h2>Latest News</h2>{!full && <Link href={seoLanguageUrl(`/news`, lang)}>View all</Link>}</div>
    {loading && items.length === 0 && <p role="status">Loading latest news...</p>}
    {error && <p role="alert">Could not load news from CA HUBB API: {error}</p>}
    {!loading && !error && items.length === 0 && <p>No published news available from CA HUBB API.</p>}
    <div className={`ca-hubb-news-grid ${full?newsStyles.fullGrid:""}`}>
      {(full ? items : items.slice(0, 3)).map(item => <Link key={item.id} href={seoLanguageUrl(`${newsPath(item)}${origin ? `?from=${encodeURIComponent(origin)}` : ""}`, lang)} className="ca-hubb-news-card">
        {item.cover_image && <img src={item.cover_image} alt="" loading="lazy" />}
        <span className="min-w-0"><h3>{newsTitle(item, lang)}</h3>{item.created_at && <time>{new Date(item.created_at).toLocaleDateString("en-PK")}</time>}</span>
      </Link>)}
    </div>
    {full && <NewsPagination page={page} lastPage={lastPage} loading={loading} onChange={setPage}/>}
  </section>;
}

// CAHUBB_NEWS_PAGINATION_V1
