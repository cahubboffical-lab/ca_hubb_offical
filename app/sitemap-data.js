import { getAllSitemapEntries } from "@/lib/seo-catalog-source";

// Preserve the previously submitted /sitemap.xml endpoint.
export default async function sitemap() {
  const entries = await getAllSitemapEntries();
  return entries.slice(0, 10000);
}
