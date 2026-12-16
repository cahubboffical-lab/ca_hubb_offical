import { isSeoIndexable } from "@/components/PagesComponent/ShortStay/core/offlineSeo";
import StayWatermark from "@/components/PagesComponent/ShortStay/shared/StayWatermark";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStayLocation, STAY_AREA_INDEXING_ENABLED } from "@/components/PagesComponent/ShortStay/core/offlineSeo";
const BASE = "https://cahubb.com";
function validParts(parts) {
    return (Array.isArray(parts) &&
        parts.length >= 1 &&
        parts.length <= 2 &&
        parts.every(part => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part)));
}
function locationName(city, area) {
    return [area, city].filter(Boolean).join(", ");
}
export async function generateMetadata({ params, }) {
    const { parts } = await params;
    if (!validParts(parts)) {
        return {
            title: "Location Not Available | CA HUBB",
            robots: { index: false, follow: false },
        };
    }
    const location = await getStayLocation(parts[0], parts[1]);
    if (!location) {
        return {
            title: "Stays Not Available | CA HUBB",
            robots: { index: false, follow: false },
        };
    }
    const place = locationName(location.city, location.area);
    const title = `Book Short Stays And 24-Hour Rooms in ${place} | CA HUBB`;
    const description = `Explore short stays in ${place}, Pakistan on CA HUBB. ` +
        `Find available rooms, furnished apartments, guesthouses ` +
        `and flexible accommodation options.`;
    const canonical = `${BASE}/property/short-stay/locations/${parts.join("/")}`;
    const indexable = location.matches.length >= 2 && (!location.area || STAY_AREA_INDEXING_ENABLED);
    return {
        title,
        description,
        alternates: { canonical },
        robots: {
            index: indexable && await isSeoIndexable("stayLocations", canonical),
            follow: true,
        },
        openGraph: {
            type: "website",
            title,
            description,
            url: canonical,
            siteName: "CA HUBB",
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
        },
    };
}
export default async function StayLocationPage({ params, }) {
    const { parts } = await params;
    if (!validParts(parts))
        notFound();
    const location = await getStayLocation(parts[0], parts[1]);
    if (!location)
        notFound();
    const place = locationName(location.city, location.area);
    const count = location.matches.length;
    return (<main className="mx-auto w-full max-w-7xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/property/short-stay" className="hover:underline">
          Stays
        </Link>
        <span className="mx-2">/</span>
        {location.area ? (<>
            <Link href={`/property/short-stay/locations/${parts[0]}`} className="hover:underline">
              {location.city}
            </Link>
            <span className="mx-2">/</span>
            <span>{location.area}</span>
          </>) : (<span>{location.city}</span>)}
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Short Stays And 24-Hour Rooms in {place}
        </h1>

        <p className="mt-4 max-w-3xl text-muted-foreground">
          Explore short-stay accommodations in {place} after the live catalogue is connected.
          Compare available rooms, apartments and guesthouses,
          and view each listing for its booking options.
        </p>

        <p className="mt-4 text-sm font-medium">
          Live stay catalogue is not connected.
        </p>
      </header>

      <section aria-label={`Accommodation in ${place}`} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {location.matches.map(stay => (<article key={stay.id} className="overflow-hidden rounded-xl border bg-card">
            {stay.image ? (<div className="relative">
                <img src={stay.image} alt={stay.title} loading="lazy" className="h-52 w-full object-cover"/>
                <StayWatermark />
              </div>) : (<div className="flex h-52 items-center justify-center bg-muted text-sm text-muted-foreground">
                Accommodation photo unavailable
              </div>)}

            <div className="p-5">
              <h2 className="text-lg font-semibold">
                {stay.title}
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                {[stay.area, stay.city]
                .filter(Boolean)
                .join(", ")}
              </p>

              {stay.nightlyRatePkr !== null ? (<p className="mt-3 font-semibold">
                  PKR {stay.nightlyRatePkr.toLocaleString("en-PK")}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">
                    / night
                  </span>
                </p>) : null}

              <Link href={`/property/short-stay/${encodeURIComponent(stay.id)}`} className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                View Stay
              </Link>
            </div>
          </article>))}
      </section>

      <div className="mt-10">
        <Link href="/property/short-stay" className="underline">
          Explore all Short Stays
        </Link>
      </div>
    </main>);
}
