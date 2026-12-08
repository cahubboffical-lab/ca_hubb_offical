"use client";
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
  const [hasMore, setHasMore] = useState(false);
  const [lang, setLang] = useState("en");

  useEffect(() => {
    setLang(new URLSearchParams(window.location.search).get("lang") || "en");
    setOrigin(window.location.pathname + window.location.search + window.location.hash);
  }, [pathname]);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`${apiBase}news?page=${page}`, {headers:{"Content-Language":lang}})
      .then(async (response) => {if(!response.ok) throw new Error(`HTTP ${response.status}`); return response.json();})
      .then(json => {
        if (json.error === true || (json.code && Number(json.code) !== 200)) throw new Error(json.message || "News not available");
        const payload = json?.data || {};
        const rows = Array.isArray(payload?.data) ? payload.data : [];
        if (cancelled) return;
        setItems(previous => page === 1 ? rows : [...previous, ...rows]);
        setHasMore(rows.length > 0 && Number(payload.current_page || page) < Number(payload.last_page || 1));
      })
      .catch(error => {if(!cancelled) setError(error.message || "News unavailable");})
      .finally(() => {if(!cancelled) setLoading(false);});
    return () => {cancelled = true;};
  }, [page, lang]);

  return <section className="container ca-hubb-news" aria-label="Latest news">
    <div className="ca-hubb-news-heading"><h2>Latest News</h2>{!full && <Link href={seoLanguageUrl(`/news`, lang)}>View all</Link>}</div>
    {loading && items.length === 0 && <p role="status">Loading latest news...</p>}
    {error && <p role="alert">Could not load news from CA HUBB API: {error}</p>}
    {!loading && !error && items.length === 0 && <p>No published news available from CA HUBB API.</p>}
    <div className="ca-hubb-news-grid">
      {(full ? items : items.slice(0, 3)).map(item => <Link key={item.id} href={seoLanguageUrl(`${newsPath(item)}${origin ? `?from=${encodeURIComponent(origin)}` : ""}`, lang)} className="ca-hubb-news-card">
        {item.cover_image && <img src={item.cover_image} alt="" loading="lazy" />}
        <span className="min-w-0"><h3>{newsTitle(item, lang)}</h3>{item.created_at && <time>{new Date(item.created_at).toLocaleDateString("en-PK")}</time>}</span>
      </Link>)}
    </div>
    {full && hasMore && <button type="button" disabled={loading} onClick={() => setPage(p => p+1)} className="mt-5 rounded-lg bg-[#293850] text-white px-5 py-3">{loading ? "Loading..." : "Load more news"}</button>}
  </section>;
}
