"use client";
import { newsPath } from "@/lib/seo-news-url";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getBlogsApi } from "@/utils/api";

const apiBase = `${process.env.NEXT_PUBLIC_API_URL || ""}${process.env.NEXT_PUBLIC_END_POINT || ""}`;

const cleanText = (html) =>
  String(html || "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

const newsTitle = (item, lang) => {
  const html = lang === "ur" && item?.urdu_html ? item.urdu_html : item?.english_html;
  const match = String(html || "").match(/<(?:h1|h2|h3|title)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|title)>/i);
  const firstP = String(html || "").match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return cleanText(match?.[1] || firstP?.[1] || html).slice(0, 110);
};

const blogExcerpt = (blog) =>
  cleanText(blog?.translated_description || blog?.description || "").slice(0, 110);

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export default function CommunitySection() {
  const [lang, setLang] = useState("en");
  const [news, setNews] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [blogLoading, setBlogLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setLang(new URLSearchParams(window.location.search).get("lang") || "en");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setNewsLoading(true);
    fetch(`${apiBase}news?page=1`, { headers: { "Content-Language": lang } })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((json) => {
        const payload = json?.data || {};
        const rows = Array.isArray(payload?.data) ? payload.data : [];
        if (!cancelled) setNews(rows.slice(0, 4));
      })
      .catch(() => {
        if (!cancelled) setNews([]);
      })
      .finally(() => {
        if (!cancelled) setNewsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    setBlogLoading(true);
    getBlogsApi
      .getBlogs({ page: 1 })
      .then((res) => {
        const rows = res?.data?.data?.data || [];
        if (!cancelled) setBlogs(rows.slice(0, 3));
      })
      .catch(() => {
        if (!cancelled) setBlogs([]);
      })
      .finally(() => {
        if (!cancelled) setBlogLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  return (
    <section className="container ca-community" aria-labelledby="ca-community-title">
      <div className="ca-community-heading">
        <h2 id="ca-community-title">Our Community</h2>
      </div>

      <div className="ca-community-layout">
        <div className="ca-community-news-panel">
          <div className="ca-community-panel-head">
            <h3>News</h3>
            <Link href={seoLanguageUrl(`/news`, lang)}>View All</Link>
          </div>

          <div className="ca-community-news-list">
            {newsLoading && <p className="ca-community-status">Loading latest news...</p>}
            {!newsLoading && news.length === 0 && (
              <p className="ca-community-status">No news available right now.</p>
            )}
            {news.map((item) => (
              <Link
                key={item.id}
                href={seoLanguageUrl(newsPath(item), lang)}
                className="ca-community-news-item"
              >
                {item.cover_image ? <img src={item.cover_image} alt="" loading="lazy" /> : <span className="ca-community-thumb-placeholder" />}
                <span className="ca-community-news-copy">
                  <h4>{newsTitle(item, lang)}</h4>
                  <span className="ca-community-news-meta">{formatDate(item.created_at)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="ca-community-blogs-panel">
          <div className="ca-community-panel-head">
            <h3>Blogs</h3>
            <Link href={seoLanguageUrl(`/blogs`, lang)}>View All</Link>
          </div>

          <div className="ca-community-blog-grid">
            {blogLoading && <p className="ca-community-status ca-community-blogs-loading">Loading blogs...</p>}
            {!blogLoading && blogs.length === 0 && (
              <p className="ca-community-status ca-community-blogs-loading">No blogs available right now.</p>
            )}
            {blogs.map((blog) => (
              <Link key={blog.id || blog.slug} href={`/blogs/${blog.slug}`} className="ca-community-blog-card">
                {blog?.image ? <img src={blog.image} alt="" loading="lazy" className="ca-community-blog-image" /> : <span className="ca-community-blog-image ca-community-thumb-placeholder" />}
                <div className="ca-community-blog-meta">
                  <span>By Admin</span>
                  <span>{formatDate(blog.created_at)}</span>
                </div>
                <h4>{blog?.translated_title || blog?.title}</h4>
                <p>{blogExcerpt(blog)}</p>
                <span className="ca-community-readmore">Read more</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}