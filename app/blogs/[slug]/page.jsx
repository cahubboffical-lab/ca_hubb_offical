import { seoLanguageUrl } from "@/lib/seo-language-url";
import StructuredData from "@/components/Layout/StructuredData";
import BlogDetailPage from "@/components/PagesComponent/BlogDetail/BlogDetailPage";
import { SEO_REVALIDATE_SECONDS } from "@/lib/constants";

const stripHtml = (html) => {
  return String(html || "").replace(/<[^>]*>/g, ""); // Regular expression to remove HTML tags
};

// Function to format the date correctly (ISO 8601)
const formatDate = (value) => {
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const normalized = raw.replace(" ", "T").replace(/\.(\d{3})\d+/, ".$1");
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const offset = process.env.SEO_BACKEND_TIMEZONE_OFFSET || "";
  if (!hasZone && !/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(offset)) return undefined;
  const candidate = hasZone ? normalized : `${normalized}${offset}`;
  const timestamp = new Date(candidate);
  return Number.isNaN(timestamp.getTime()) ? undefined : timestamp.toISOString();
};

export const generateMetadata = async ({ params, searchParams }) => {
  try {
    if (process.env.NEXT_PUBLIC_SEO === "false") return;
    const slugParams = await params;
    const langParams = await searchParams;
    const langCode = langParams?.lang || "en";
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}blogs?slug=${slugParams?.slug}`,
      {
        headers: {
          "Content-Language": langCode || "en",
        },
        next: {
          revalidate: SEO_REVALIDATE_SECONDS,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch metadata");
    }

    const responseData = await response.json();
    const data = responseData?.data?.data[0];

    const plainTextDescription = data?.translated_description?.replace(
      /<\/?[^>]+(>|$)/g,
      ""
    );

    return {
      title: data?.translated_title || process.env.NEXT_PUBLIC_META_TITLE,
      description: plainTextDescription
        ? plainTextDescription
        : process.env.NEXT_PUBLIC_META_DESCRIPTION,
      openGraph: {
        images: data?.image ? [data?.image] : [],
      },
      keywords: data?.translated_tags || process.env.NEXT_PUBLIC_META_kEYWORDS,
      alternates: {
        canonical: seoLanguageUrl(`${(process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "")}/blogs/${encodeURIComponent(slugParams?.slug)}`, langCode),
      },
    };
  } catch (error) {
    console.error("Error fetching MetaData:", error);
    return null;
  }
};

const fetchSingleBlogItem = async (slug, langCode) => {
  try {
    if (process.env.NEXT_PUBLIC_SEO === "false") return;
    const url = `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}blogs?slug=${slug}`;
    const response = await fetch(url, {
      headers: {
        "Content-Language": langCode || "en",
      },
      next: {
        revalidate: SEO_REVALIDATE_SECONDS,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch blog data");
    }

    const responseData = await response.json();
    return responseData?.data?.data[0] || [];
  } catch (error) {
    console.error("Error fetching Blog Items Data:", error);
    return [];
  }
};

const BlogPage = async ({ params, searchParams }) => {
  const { slug } = await params;
  const langCode = (await searchParams).lang || "en";
  const singleBlog = await fetchSingleBlogItem(slug, langCode);

  const jsonLd = singleBlog
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: singleBlog?.translated_title,
        description: singleBlog?.translated_description
          ? stripHtml(singleBlog.translated_description)
          : "No description available", // Strip HTML from description
        url: `${process.env.NEXT_PUBLIC_WEB_URL}/blogs/${singleBlog?.slug}`,
        image: singleBlog?.image,
        ...(formatDate(singleBlog?.created_at)
          ? { datePublished: formatDate(singleBlog.created_at) }
          : {}), // Never assume a timezone for naive backend timestamps
        keywords: singleBlog?.translated_tags
          ? singleBlog.translated_tags.join(", ")
          : "", // Adding tags as keywords
      }
    : null;

  return (
    <>
      <StructuredData data={jsonLd} />
      <BlogDetailPage slug={slug} />
    </>
  );
};

export default BlogPage;
