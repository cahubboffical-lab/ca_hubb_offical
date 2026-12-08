// SEO-only robots settings; does not change app routes or user-facing UI.
const SITE_URL = (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // User account and operational pages are not useful search results.
        disallow: [
          "/api/",
          "/chat",
          "/favorites",
          "/profile",
          "/my-ads",
          "/my-listing/",
          "/edit-listing/",
          "/notifications",
          "/transactions",
          "/user-subscription",
          "/user-verification",
          "/job-applications",
          "/fuel-admin",
        ],
      },
    ],
    sitemap: [`${SITE_URL}/catalog-sitemaps.xml`, `${SITE_URL}/news-sitemaps.xml`],
    host: SITE_URL,
  };
}
