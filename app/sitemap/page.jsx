export const dynamic = "force-dynamic";

import Link from "next/link";
import { publicSitemapLinks } from "@/lib/sitemap-public-links";
import categoryMap from "@/lib/seo-category-map.json";

export const metadata = {
  title: "Sitemap | CA HUBB",
  description:
    "Explore CA HUBB marketplace listings, services, news, blogs and important pages.",
  alternates: {
    canonical: "https://cahubb.com/sitemap",
  },
};

const sections = [
  {
    title: "Main Pages",
    links: [
      ["Home", "/"],
      ["About Us", "/about-us"],
      ["Contact Us", "/contact-us"],
      ["FAQs", "/faqs"],
    ],
  },
  {
    title: "Marketplace",
    links: [
      ["Browse All Ads", "/ads"],
      ...publicSitemapLinks,
      ...categoryMap.filter(c => c.root).map(c => [c.name, `/ads/${encodeURIComponent(c.alias)}`]),
    ],
  },
  {
    title: "News & Services",
    links: [
      ["News", "/news"],
      ["Blogs", "/blogs"],
      ["Car Inspection", "/services/car-inspection"],
      ["Sell It For Me", "/services/sell-it-for-me"],
      ["Subscriptions", "/subscription"],
    ],
  },
  {
    title: "Legal & Resources",
    links: [
      ["Privacy Policy", "/privacy-policy"],
      ["Terms & Conditions", "/terms-and-condition"],
      ["Refund Policy", "/refund-policy"],
      ["XML Sitemap", "/sitemap.xml"],
    ],
  },
];

export default function SiteMapPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">

        <header className="mb-14">
          <h1 className="text-4xl font-bold tracking-tight text-[#09223D] md:text-5xl">
            Sitemap
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
            Explore CA HUBB pages, marketplace listings,
            services and useful resources in one place.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="border-b border-slate-200 pb-4 text-xl font-semibold text-[#09223D]">
                {section.title}
              </h2>

              <ul className="mt-6 space-y-5">
                {section.links.map(([label, href]) => (
                  <li key={href} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-amber-500"
                    />
                    <Link
                      href={href}
                      className="leading-6 text-slate-600 transition-colors hover:text-[#09223D] hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
