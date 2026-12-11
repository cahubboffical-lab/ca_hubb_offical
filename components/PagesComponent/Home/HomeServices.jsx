"use client";
import Link from "next/link";
import { caServices } from "@/lib/caServiceCatalog";

function Tile({service, featured=false, fromMotors=false}) {
  return <Link href={`/services/${service.slug}${fromMotors ? "?from=motors" : ""}`} className={`ca-v7-tile ${featured?'ca-v7-featured':''}`} aria-label={`View ${service.name} details`}>
    <span className="ca-v7-tile-copy"><strong>{service.name}</strong>{service.subtitle && <small>{service.subtitle}</small>}</span>
    <img src={`/ca-hubb-app/services/${service.image.replace(/\.png$/i, "-card.webp")}`} alt="" loading="lazy" />
  </Link>;
}
export default function HomeServices({fromMotors=false}={}){
  return <section className="container ca-v7-section" aria-labelledby="ca-services-title">
    <div className="ca-v7-panel">
      <h2 id="ca-services-title">Explore CA Hubb Services</h2>
      <div className="ca-v7-first-row"><Tile service={caServices[0]} featured fromMotors={fromMotors}/><div className="ca-v7-right-stack"><Tile service={caServices[1]} fromMotors={fromMotors}/><Tile service={caServices[2]} fromMotors={fromMotors}/></div></div>
      <div className="ca-v7-other-services" aria-label="More CA HUBB services">{caServices.slice(3).map(service=><Tile key={service.slug} service={service} fromMotors={fromMotors}/>)}</div>
    </div>
  </section>;
}

// CAHUBB_SERVICE_ORIGIN_V1
