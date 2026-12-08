// SEO-only News sitemap helpers. No UI or database access.
export const NEWS_PAGES_PER_SHARD = 50;
export const NEWS_MAX_URLS_PER_SHARD = 45000;
export const newsApiUrl = () => {
  const base = `${process.env.NEXT_PUBLIC_API_URL || ""}${process.env.NEXT_PUBLIC_END_POINT || ""}`;
  if (!/^https?:\/\//i.test(base)) throw new Error("News API not configured");
  return `${base}news`;
};
export async function newsPage(page) {
  const response = await fetch(`${newsApiUrl()}?page=${page}`, { next: { revalidate: 3600 } });
  if (!response.ok) throw new Error(`News API HTTP ${response.status}`);
  const json = await response.json();
  if (!json?.data || !Array.isArray(json.data.data)) throw new Error("Invalid News API pagination response");
  return json.data;
}
export const escapeXml = (value) => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[ch]);
export const siteOrigin = () => (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");
