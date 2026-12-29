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
