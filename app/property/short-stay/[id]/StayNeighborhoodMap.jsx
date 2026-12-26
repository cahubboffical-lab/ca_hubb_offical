"use client";
import { MapPin, ExternalLink } from "lucide-react";
export default function StayNeighborhoodMap({ city, area, }) {
    const publicArea = [typeof area === "string" ? area.trim() : "", typeof city === "string" ? city.trim() : "", "Pakistan"]
        .filter(Boolean)
        .join(", ");
    const mapQuery = encodeURIComponent(publicArea);
    const embedUrl = `https://maps.google.com/maps?q=${mapQuery}&z=13&output=embed`;
    const externalUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
    return (<section aria-label="Approximate neighborhood location" className="border-t border-slate-200 pt-8 dark:border-border">
      <h2 className="text-xl font-bold text-[#09243E] sm:text-2xl dark:text-foreground">
        Where you&apos;ll be
      </h2>

      <p className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-muted-foreground">
        <MapPin className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
        {publicArea}
      </p>

      <div className="relative mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-border dark:bg-muted dark:text-foreground">
        <iframe title={`Map of ${publicArea}`} src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[280px] w-full border-0 sm:h-[340px]" allowFullScreen/>
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-md">
          <p className="text-sm font-semibold text-[#09243E] dark:text-foreground">
            Explore the neighborhood
          </p>

          <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-muted-foreground">
            This map searches the public neighborhood, not the
            exact property. The marker or map center does not
            identify the property address.
          </p>
        </div>

        <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[#ECAE40] bg-white px-4 py-2.5 text-xs font-bold text-[#89651D] transition hover:bg-amber-50 dark:bg-card">
          Open area in Google Maps
          <ExternalLink className="size-4"/>
        </a>
      </div>
    </section>);
}
