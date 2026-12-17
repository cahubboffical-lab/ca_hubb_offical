import Link from "next/link";
export const metadata = { robots: { index: false, follow: false } };
export default function Page() { return <main className="container py-12"><h1 className="text-2xl font-bold">Sign in to CA HUBB</h1><p className="mt-3">Use the Login / Register button in the existing CA HUBB header, then return to Short Stay.</p><Link href="/property/short-stay" className="mt-4 inline-block font-bold underline">Back to Short Stay</Link></main>; }
