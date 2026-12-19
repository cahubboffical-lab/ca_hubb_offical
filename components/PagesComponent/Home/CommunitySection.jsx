"use client";
import { readNewsPage } from './newsPaginationApi.js';

import newsStyles from './CommunityNews.module.css';
import { CalendarDays } from 'lucide-react';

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

const newsExcerpt = (item, lang) => {
  const html = lang === "ur" && item?.urdu_html ? item.urdu_html : item?.english_html;
  const title = newsTitle(item, lang);
  const paragraphs = String(html || "").matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi);
  const body = Array.from(paragraphs, match => cleanText(match[1]))
    .filter(text => text && !text.startsWith(title) && !title.startsWith(text))
    .join(" ");
  return body;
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

export default function CommunitySection({newsOnly=false} = {}) {
  const [lang, setLang] = useState("en");
  const [news, setNews] = useState([]);
  // CAHUBB_MOBILE_NEWS_V21
  const [showMoreNews, setShowMoreNews] = useState(false);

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
    const controller=new AbortController();
    readNewsPage(1,6,lang,controller.signal).then(({rows})=>{if(!cancelled)setNews(rows);}).catch(()=>{if(!cancelled)setNews([]);}).finally(()=>{if(!cancelled)setNewsLoading(false);});

    return () => {
      cancelled = true; controller.abort();
    };
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    if(newsOnly) return;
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

  const uniqueNews = news.filter((item, index, rows) =>
    item?.id != null && rows.findIndex(row => row?.id === item.id) === index
  );
  const columns = uniqueNews.length >= 4
    ? [[uniqueNews[0]], uniqueNews.slice(1, uniqueNews.length === 4 ? 2 : 3), uniqueNews.slice(uniqueNews.length === 4 ? 2 : 3)]
    : uniqueNews.length > 1 ? [[uniqueNews[0]], uniqueNews.slice(1)]
    : uniqueNews.length ? [uniqueNews] : [];

  const renderNewsItem = (item, variant = "side") => {
    const excerpt = newsExcerpt(item, lang);
    const date = item.created_at && !Number.isNaN(new Date(item.created_at).getTime())
      ? formatDate(item.created_at) : "";
    return (
      <Link key={item.id} href={seoLanguageUrl(newsPath(item), lang)}
        className={`${newsStyles.article} ${newsStyles[variant]} ${!newsOnly && uniqueNews.findIndex(row => row.id === item.id) >= 3 ? newsStyles.extraNews : ""}`}>
        {item.cover_image ? <img className={newsStyles.image} src={item.cover_image} alt="" loading="lazy" />
          : <span className={`${newsStyles.image} ${newsStyles.placeholder}`} aria-hidden="true" />}
        <div className={newsStyles.copy}>
          <h4>{newsTitle(item, lang)}</h4>
          {excerpt && <p className={newsStyles.excerpt}>{excerpt}</p>}
          {date && <span className={newsStyles.date}><CalendarDays size={14} aria-hidden="true" />{date}</span>}
        </div>
      </Link>
    );
  };

  return (
    <section className={`container ca-community ${newsOnly ? "cah-news-only" : ""}`} aria-label={newsOnly ? "Latest News" : "Our Community"}>
      {!newsOnly && <div className="ca-community-heading">
        <h2 id="ca-community-title">Our Community</h2>
      </div>}

      <div className="ca-community-layout" style={newsOnly?{display:"block"}:undefined}>
        <div className="ca-community-news-panel">
          <div className="ca-community-panel-head">
            <h3>Latest News</h3>
            <Link className={!newsOnly ? newsStyles.desktopMore : undefined} href={seoLanguageUrl(`/news`, lang)}>View More</Link>
          </div>

          <div className={newsStyles.grid} data-columns={columns.length || 1} data-news-expanded={showMoreNews}>
            {newsLoading && <p className="ca-community-status">Loading latest news...</p>}
            {!newsLoading && uniqueNews.length === 0 && (
              <p className="ca-community-status">No news available right now.</p>
            )}
            {!newsLoading && columns.map((column, columnIndex) => (
              <div className={newsStyles.column} key={columnIndex}>
                {column.map((item, index) => renderNewsItem(item,
                  columnIndex === 0 ? "lead" : columnIndex === 1 && columns.length === 3 && index === 0 ? "secondary" : "side"
                ))}
              </div>
            ))}
          </div>


          {!newsOnly && !newsLoading && uniqueNews.length > 3 && (
            <button
              type="button"
              className={newsStyles.mobileMore}
              aria-expanded={showMoreNews}
              onClick={() => setShowMoreNews(value => !value)}
            >
              {showMoreNews ? "Show Less" : "View More"}
              <span aria-hidden="true">{showMoreNews ? " -" : " +"}</span>
            </button>
          )}
          {!newsOnly && !newsLoading && uniqueNews.length > 0 && (
            <Link
              className={newsStyles.mobileAll}
              href={seoLanguageUrl("/news", lang)}
            >
              View All News
            </Link>
          )}
          </div>

        {!newsOnly && <div className="ca-community-blogs-panel">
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
        </div>}
      </div>
    </section>
  );
}
// CAHUBB_NEWS_PAGINATION_V1

// CAHUBB_NEWS_LAYOUT_V2
