// SEO-only catalog sitemap output. Does not modify listing data or display.
export const CATALOG_SHARD_SIZE = 10000;
export const xmlEscape = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[ch]);
export const catalogOrigin = () => (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");
export const catalogUrlXml = entry => {
  const loc = `<loc>${xmlEscape(entry.url)}</loc>`;
  const date = entry.lastModified instanceof Date && !Number.isNaN(entry.lastModified.getTime())
    ? `<lastmod>${entry.lastModified.toISOString()}</lastmod>` : "";
  const languages = entry.alternates?.languages || {};
  const alternates = Object.entries(languages).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${xmlEscape(lang)}" href="${xmlEscape(href)}"/>`).join("");
  return `<url>${loc}${date}${alternates}</url>`;
};
