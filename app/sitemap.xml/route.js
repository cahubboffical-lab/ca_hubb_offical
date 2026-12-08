import generateSitemap from "../sitemap-data";

const escapeXml = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const revalidate = 3600;

export async function GET() {
    const entries = await generateSitemap();

    const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        entries.map(item =>
            '<url><loc>' + escapeXml(item.url) + '</loc>' +
            (item.lastModified ? '<lastmod>' +
            escapeXml(new Date(item.lastModified).toISOString()) +
            '</lastmod>' : '') +
            (item.changeFrequency ? '<changefreq>' +
            escapeXml(item.changeFrequency) +
            '</changefreq>' : '') +
            (item.priority != null ? '<priority>' +
            escapeXml(item.priority) +
            '</priority>' : '') +
            '</url>'
        ).join('') + '</urlset>';

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8"
        }
    });
}
