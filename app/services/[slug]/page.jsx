import ServiceDetail from "@/components/PagesComponent/Services/ServiceDetail";
import {caServices, findCaService} from "@/lib/caServiceCatalog";
import {notFound} from "next/navigation";
export function generateStaticParams(){return caServices.map(service=>({slug:service.slug}));}
export async function generateMetadata({params}) { const {slug}=await params;const service=findCaService(slug);return service ? {title:`${service.name} | CA HUBB`, description: service.description || undefined, alternates:{canonical:`${(process.env.NEXT_PUBLIC_WEB_URL || 'https://cahubb.com').replace(/\/$/,'')}/services/${encodeURIComponent(slug)}`}} : {title:'Service | CA HUBB',robots:{index:false,follow:false}};}
export default async function ServicePage({params,searchParams}) {const {slug}=await params;const service=findCaService(slug);if(!service) notFound();const query=await searchParams;return <ServiceDetail service={service} fromMotors={query?.from === "motors"}/>;}

// CAHUBB_SERVICE_ORIGIN_V1
