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

  /* CAHUBB_SERVICE_BACK_V1 */
  return <CAHubbServiceForm service={service} selectedPackageName={selectedPackageName} fromMotors={query?.from === "motors"} />;
}

// CAHUBB_SERVICE_ORIGIN_V1
