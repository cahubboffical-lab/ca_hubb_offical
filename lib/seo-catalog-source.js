import { productSeoPath } from "@/lib/seo-product-url";
import { publicCategorySlug, backendCategorySlug } from "@/lib/seo-category-url";
import { caServices } from "@/lib/caServiceCatalog";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import { SITEMAP_REVALIDATE_SECONDS } from "@/lib/constants";

export async function getAllSitemapEntries() {
  // Check if SEO is enabled via environment variable
  // If SEO is disabled, return empty array to prevent sitemap generation
  const seoEnabled = process.env.NEXT_PUBLIC_SEO !== "false";
  if (!seoEnabled) {
    // Return empty sitemap when SEO is disabled
    return [];
  }

  const baseUrl = (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  let defaultLanguageCode = "en";
  let languages = [];

  try {
    const res = await fetch(
      `${apiUrl}${process.env.NEXT_PUBLIC_END_POINT}get-system-settings`,
      { next: { revalidate: SITEMAP_REVALIDATE_SECONDS } } // Revalidate weekly
    );

    if (res.ok) {
      const data = await res.json();
      defaultLanguageCode = data?.data?.default_language || "en";
      languages = data?.data?.languages || [];
    }
  } catch (error) {
    console.error("Error fetching languages for sitemap:", error);
    // Keep public sitemap entries even if settings API temporarily fails.
  }

  const publicRoutes = [
    "about-us",
    "ads",
    "blogs",
    "news",
    "contact-us",
    "faqs",
    "privacy-policy",
    "refund-policy",
    "subscription",
    "terms-and-condition",
    "sitemap",
    ...caServices.filter(service => !service.comingSoon).map(service => `services/${service.slug}`),
  ];

  // Next.js sitemap serializer escapes XML automatically.

  const buildHreflangLinks = (url) => {
    const links = {};
    const separator = url.includes("?") ? "&" : "?";
    // Hreflang is opt-in only after translating and validating every target.
    const verified = (process.env.SEO_VERIFIED_LANGUAGES || "")
      .split(",").map(code => code.trim().toLowerCase()).filter(Boolean);
    for (const lang of languages) {
      if (verified.includes(lang.code?.toLowerCase())) {
        links[lang.code] = seoLanguageUrl(url, lang.code);
      }
    }
    if (Object.keys(links).length < 2) return undefined;
    links["x-default"] = seoLanguageUrl(url, defaultLanguageCode);
    return { languages: links };
  };
  // ✅ Add default lang param to main <loc> URLs
  const withDefaultLang = (url) => {
    const separator = url.includes("?") ? "&" : "?";
    return seoLanguageUrl(url, defaultLanguageCode);
  };

  const validLastModified = (value) => {
    if (!value) return undefined;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  };

  const staticSitemapEntries = publicRoutes.map((route) => {
    const url = `${baseUrl}/${route}`;
    return {
      url: withDefaultLang(url),
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: buildHreflangLinks(url),
    };
  });

  // Add the base URL entry
  const baseEntry = {
    url: withDefaultLang(`${baseUrl}/`),
    changeFrequency: "weekly",
    priority: 1,
    alternates: buildHreflangLinks(`${baseUrl}/`),
  };

  let adEntries = [];
  try {
    const res = await fetch(
      `${apiUrl}${process.env.NEXT_PUBLIC_END_POINT}get-item-slug`,
      { next: { revalidate: SITEMAP_REVALIDATE_SECONDS } } // Revalidate weekly
    );

    if (res.ok) {
      const json = await res.json();
      const products = Array.isArray(json?.data) ? json.data : [];
      adEntries = products.filter((p) => p?.slug).map((product) => {
        const url = `${baseUrl}${productSeoPath(product)}`;
        return {
          url: withDefaultLang(url),
          lastModified: validLastModified(product?.updated_at),
          changeFrequency: "weekly",
          priority: 0.8,
          alternates: buildHreflangLinks(url),
        };
      });
    }
  } catch (error) {
    console.error("Error fetching products for sitemap:", error);
  }

  let categoryEntries = [];
  try {
    const res = await fetch(
      `${apiUrl}${process.env.NEXT_PUBLIC_END_POINT}get-categories-slug`,
      { next: { revalidate: SITEMAP_REVALIDATE_SECONDS } } // Revalidate weekly
    );

    if (res.ok) {
      const json = await res.json();
      const categories = Array.isArray(json?.data) ? json.data : [];
      categoryEntries = categories.filter((c) => c?.slug).map((category) => {
        const url = `${baseUrl}/ads/${encodeURIComponent(publicCategorySlug(category?.slug))}`;
        return {
          url: withDefaultLang(url),
          lastModified: validLastModified(category?.updated_at),
          changeFrequency: "weekly",
          priority: 0.7,
          alternates: buildHreflangLinks(url),
        };
      });
    }
  } catch (error) {
    console.error("Error fetching categories for sitemap:", error);
  }

  let blogEntries = [];
  try {
    const res = await fetch(
      `${apiUrl}${process.env.NEXT_PUBLIC_END_POINT}get-blogs-slug`,
      { next: { revalidate: SITEMAP_REVALIDATE_SECONDS } } // Revalidate weekly
    );

    if (res.ok) {
      const json = await res.json();
      const blogs = Array.isArray(json?.data) ? json.data : [];
      blogEntries = blogs.filter((b) => b?.slug).map((blog) => {
        const url = `${baseUrl}/blogs/${blog?.slug}`;
        return {
          url: withDefaultLang(url),
          lastModified: validLastModified(blog?.updated_at),
          changeFrequency: "weekly",
          priority: 0.7,
          alternates: buildHreflangLinks(url),
        };
      });
    }
  } catch (error) {
    console.error("Error fetching blogs for sitemap:", error);
  }

  // News lives in a paginated sitemap index: /news-sitemaps.xml.
  // Keeping it separate avoids the legacy 5,000-page fetch limit.
  let sellerProfileEntries = [];
  try {
    const res = await fetch(
      `${apiUrl}${process.env.NEXT_PUBLIC_END_POINT}get-seller-slug`,
      { next: { revalidate: SITEMAP_REVALIDATE_SECONDS } } // Revalidate weekly
    );

    if (res.ok) {
      const json = await res.json();
      const sellers = Array.isArray(json?.data) ? json.data : [];
      sellerProfileEntries = sellers.filter((s) => s?.id != null).map((seller) => {
        const url = `${baseUrl}/seller/${seller?.id}`;
        return {
          url: withDefaultLang(url),
          lastModified: validLastModified(seller?.updated_at),
          changeFrequency: "weekly",
          priority: 0.7,
          alternates: buildHreflangLinks(url),
        };
      });
    }
  } catch (error) {
    console.error("Error fetching featured sections for sitemap:", error);
  }

  const allNonNews = [
    baseEntry,
    ...staticSitemapEntries,
    ...adEntries,
    ...categoryEntries,
    ...blogEntries,
    ...sellerProfileEntries,
  ];
  return allNonNews;
}

