"use client";
import { newsRouteId } from "@/lib/seo-news-url";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Layout from "@/components/Layout/Layout";
import { newsTitle } from "@/components/PagesComponent/Home/LatestNews";

const apiBase = `${process.env.NEXT_PUBLIC_API_URL || ""}${process.env.NEXT_PUBLIC_END_POINT || ""}`;
const cleanText = (html) => String(html || "")
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
  .replace(/<\/(?:p|div|h[1-6]|li|blockquote)>/gi, "\n\n")
  .replace(/<br\s*\/?>/gi, "\n")
  .replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
  .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
  .replace(/\n\s*\n\s*\n/g, "\n\n").trim();

export default function NewsDetailPage({ initialArticle = null, initialId = null, initialLang = null }) {
  const {id: routeId} = useParams();
  const id = newsRouteId(routeId);
  const router = useRouter();
  const params = useSearchParams();
  const lang = params.get("lang") || "en";
  // The source is encoded by the news card; only an internal pathname is allowed.
  const from = params.get("from") || "";
  const returnTo = from.startsWith("/") && !from.startsWith("//") && !from.includes("\\") ? from : seoLanguageUrl(`/news`, lang);
  const handleBack = () => {
    // Return to the exact page used to open this article, including its anchor.
    router.push(returnTo);
  };
  const [article, setArticle] = useState(initialArticle);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initialArticle);
  useEffect(() => {
    // The server already supplied this exact article and language for SEO.
    // Avoid a duplicate request; subsequent navigation/language changes still fetch.
    if (initialArticle && String(id) === initialId && lang === initialLang) return;
    let cancelled=false;
    setArticle(null);setLoading(true);setError("");
    fetch(`${apiBase}news?news_id=${encodeURIComponent(id)}`, {headers:{"Content-Language":lang}})
      .then(async r => {if(!r.ok) throw new Error(`HTTP ${r.status}`);return r.json();})
      .then(json => {
        if(json.error === true || (json.code && Number(json.code) !== 200)) throw new Error(json.message || "News unavailable");
        if(!json.data || Array.isArray(json.data)) throw new Error("News details not found");
        if(!cancelled) setArticle(json.data);
      })
      .catch(e => {if(!cancelled) setError(e.message || "News unavailable");})
      .finally(() => {if(!cancelled) setLoading(false);});
    return () => {cancelled=true;};
  }, [id,lang,initialArticle,initialId,initialLang]);
  const title = article ? newsTitle(article,lang) : "News Details";
  const html = lang === "ur" && article?.urdu_html ? article.urdu_html : article?.english_html;
  const rawContent = cleanText(html);
  const body = rawContent.startsWith(title) ? rawContent.slice(title.length).trim() : rawContent;
  return <Layout><main className="container" style={{maxWidth:900,paddingTop:26,paddingBottom:60}}>
    <div className="flex items-center gap-4 border-b pb-5 mb-7">
      <button type="button" onClick={handleBack} aria-label="Back to previous page" title="Back" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#0F172A] hover:bg-[#F6F5FA]" style={{fontSize:20,lineHeight:1}}>←</button>
      <h1 className="text-2xl font-semibold text-[#0F172A]">News Details</h1>
    </div>
    {loading && <p role="status">Loading news details...</p>}
    {error && <p role="alert">Unable to load news details: {error}</p>}
    {article && <article className="rounded-2xl bg-white p-4 md:p-7">
      {article.cover_image && <img src={article.cover_image} alt={title} className="w-full rounded-2xl object-cover mb-6" style={{maxHeight:420}} />}
      {article.created_at && <time className="text-sm text-gray-500">{new Date(article.created_at).toLocaleString("en-PK",{dateStyle:"long",timeStyle:"short"})}</time>}
      <h2 className="text-3xl md:text-4xl font-bold leading-tight my-5">{title}</h2>
      <div className="whitespace-pre-line text-base md:text-lg leading-8 text-[#293850]">{body}</div>
    </article>}
  </main></Layout>;
}
