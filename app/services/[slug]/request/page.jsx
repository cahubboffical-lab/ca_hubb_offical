import Link from "next/link";
import { notFound } from "next/navigation";
import { caServices, findCaService } from "@/lib/caServiceCatalog";
import { CAHubbServiceForm } from "@/components/PagesComponent/Services/ServiceDetail";

export function generateStaticParams() {
  return caServices.filter(service => !service.comingSoon).map(service => ({ slug: service.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = findCaService(slug);
  return { robots: { index: false, follow: true }, title: service ? `${service.name} Request | CA HUBB` : "Service Request | CA HUBB" };
}

export default async function ServiceRequestPage({ params, searchParams }) {
  const { slug } = await params;
  const service = findCaService(slug);
  if (!service || service.comingSoon) notFound();
  const query = await searchParams;
  const selectedPackageName = typeof query?.package === "string" ? query.package.slice(0, 120) : "";

  return (
    <main className="ca-v7-detail-main">
      <header className="ca-v7-detail-nav">
        <Link href={`/services/${slug}`} className="ca-v7-back" aria-label={`Back to ${service.name}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1>{service.name} — Request</h1>
      </header>
      <div className="ca-v7-detail-body">
        <CAHubbServiceForm service={service} selectedPackageName={selectedPackageName} />
        <div className="ca-v7-detail-home"><Link href={`/services/${slug}`}>Back to {service.name}</Link></div>
      </div>
    </main>
  );
}
