import { newsPath, newsRouteId } from "@/lib/seo-news-url";
import { permanentRedirect } from "next/navigation";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import NewsDetailClient from "./NewsDetailClient";
import { SEO_REVALIDATE_SECONDS } from "@/lib/constants";

const siteUrl = (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");

function textOnly(value) {
  return String(value || "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '\"').replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ").trim();
}

async function getNews(id, lang) {
  const apiBase = `${process.env.NEXT_PUBLIC_API_URL || ""}${process.env.NEXT_PUBLIC_END_POINT || ""}`;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(apiBase)) return { status: "unavailable" };
  try {
    const response = await fetch(`${apiBase}news?news_id=${encodeURIComponent(id)}`, {
      headers: { "Content-Language": lang },
      next: { revalidate: SEO_REVALIDATE_SECONDS },
    });
    if (response.status === 404 || response.status === 410) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };
    const result = await response.json();
    if (result?.error === true || !result?.data || Array.isArray(result.data)) {
      // An empty response from a healthy API can mean missing. Server faults
      // must never turn a valid indexed URL into a temporary noindex.
      return result?.code === 404 || result?.code === "404"
        ? { status: "missing" } : { status: "unavailable" };
    }
    return { status: "ok", item: result.data };
  } catch { return { status: "unavailable" }; }
}

export async function generateMetadata({ params, searchParams }) {
  if (process.env.NEXT_PUBLIC_SEO === "false") return;
  const { id: routeId } = await params;
  const id = newsRouteId(routeId);
  const lang = (await searchParams)?.lang === "ur" ? "ur" : "en";
  const news = await getNews(id, lang);
  if (news.status === "unavailable") {
    // Do not emit noindex for temporary backend outages. A retryable server
    // error avoids Google's caching an incorrect negative indexing signal.
    throw new Error("News metadata temporarily unavailable");
  }
  if (news.status === "missing") {
    return {
      title: "News unavailable",
      robots: { index: false, follow: false },
    };
  }
  const item = news.item;
  const url = seoLanguageUrl(`${siteUrl}${newsPath({...item, id})}`, lang);
  const html = lang === "ur" && item?.urdu_html ? item.urdu_html : item?.english_html;
  const heading = String(html || "").match(/<(?:h1|h2|h3|title)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|title)>/i);
  const firstP = String(html || "").match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  // Match the public News card's existing title extraction; do not add a brand suffix.
  const title = textOnly(heading?.[1] || firstP?.[1] || html).slice(0, 160) || "News Details";
  const description = textOnly(html).slice(0, 160) || "Read the latest news on CA HUBB.";
  const image = item?.cover_image;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, ...(image ? { images: [image] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

// The entire original news UI stays in the untouched client component.
export default async function NewsDetailPage({ params, searchParams }) {
  const { id: routeId } = await params;
  const id = newsRouteId(routeId);
  const lang = (await searchParams)?.lang === "ur" ? "ur" : "en";
  // Pass server-fetched content to the *unchanged visual template* in the
  // client component. React server-renders its initial article HTML for bots.
  const news = await getNews(id, lang);
  const initialArticle = news.status === "ok" ? news.item : null;
  if (initialArticle && lang === "en") {
    const path = newsPath({...initialArticle, id});
    if (path !== `/news/${encodeURIComponent(routeId)}`) {
      const query = new URLSearchParams();
      for (const [key, value] of Object.entries((await searchParams) || {})) {
        if (key === "lang") continue;
        for (const entry of Array.isArray(value) ? value : [value]) if (entry != null) query.append(key, entry);
      }
      permanentRedirect(path + (query.size ? `?${query}` : ""));
    }
  }
  return <NewsDetailClient initialArticle={initialArticle} initialId={String(id)} initialLang={lang} />;
}
