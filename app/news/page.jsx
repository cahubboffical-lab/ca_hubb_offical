import Layout from "@/components/Layout/Layout";
import LatestNews from "@/components/PagesComponent/Home/LatestNews";

export const metadata = {
  title: "Latest News | CA HUBB",
  description: "Read the latest marketplace, technology, property and vehicle news on CA HUBB.",
  alternates: { canonical: `${(process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "")}/news` },
};
export default function NewsPage() {
  return <Layout><LatestNews full /></Layout>;
}
