import { getPublicStaySeo } from "@/components/PagesComponent/ShortStay/core/offlineSeo";
import StayDetailClient from "./StayDetailClient";
export async function generateMetadata({ params, }) {
    const { id } = await params;
    const stay = await getPublicStaySeo(id);
    if (!stay) {
        return {
            title: "Stay Not Available | CA HUBB",
            robots: { index: false, follow: false },
        };
    }
    const location = [stay.area, stay.city]
        .filter(Boolean)
        .join(", ");
    const listingTitle = stay.title.trim();
    const normalizedTitle = listingTitle.toLowerCase();
    const normalizedLocation = location.toLowerCase();
    const hasLocation = normalizedLocation.length > 0 &&
        normalizedTitle.includes(normalizedLocation);
    const title = `${listingTitle}${hasLocation || !location ? "" : ` in ${location}`} | CA HUBB`;
    const description = stay.description
        ? stay.description.replace(/\s+/g, " ").slice(0, 155)
        : `Explore ${stay.title} in ${location} on CA HUBB.`;
    const canonical = `https://cahubb.com/property/short-stay/${encodeURIComponent(stay.id)}`;
    const images = stay.image ? [stay.image] : undefined;
    return {
        title,
        description,
        alternates: { canonical },
        robots: { index: false, follow: true },
        openGraph: {
            type: "website",
            title,
            description,
            url: canonical,
            siteName: "CA HUBB",
            ...(images ? { images } : {}),
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            ...(images ? { images } : {}),
        },
    };
}
export default function StayPage() {
    return <StayDetailClient />;
}
