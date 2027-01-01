import HostGate from "@/components/PagesComponent/ShortStay/HostGate";
export const metadata = { title: "Add Short Stay | CA HUBB", robots: { index: false, follow: false } };
export default async function Page({searchParams}) { const params = await searchParams; return <HostGate mode={params?.mode} />; }
