export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cache = new Map();
const pending = new Map();
let queue = Promise.resolve();
let lastRequest = 0;

export async function GET(request) {
    const params = new URL(request.url).searchParams;
    const query = (params.get("q") || "").trim();
    const city = (params.get("city") || "").trim();

    if (query.length < 2 || query.length > 100 ||
        !city || city.length > 80) {
        return Response.json({items: []}, {status: 400});
    }

    const key = `${query},${city}`.toLowerCase();
    const cached = cache.get(key);

    if (cached && Date.now() - cached.time < 86400000) {
        return Response.json({items: cached.items});
    }

    try {
        if (!pending.has(key)) {
            const task = queue.then(async () => {
                const delay = Math.max(
                    0, 1100 - (Date.now() - lastRequest)
                );

                if (delay) {
                    await new Promise(r => setTimeout(r, delay));
                }

                const url = new URL(
                    "https://nominatim.openstreetmap.org/search"
                );

                url.search = new URLSearchParams({
                    q: `${query}, ${city}, Pakistan`,
                    format: "jsonv2",
                    countrycodes: "pk",
                    addressdetails: "1",
                    "accept-language": "en",
                    limit: "12"
                }).toString();

                lastRequest = Date.now();

                const response = await fetch(url, {
                    headers: {
                        "User-Agent": "CAHUBB-PlotFinder/1.0 (https://cahubb.com)",
                        "Accept": "application/json"
                    },
                    signal: AbortSignal.timeout(12000),
                    cache: "no-store"
                });

                if (!response.ok) {
                    throw new Error("Map search unavailable");
                }

                const data = await response.json();

                const items = data.filter(r => {
                    const a = r.address || {};
                    const target = city.toLowerCase();

                    const aliases = {
                        lahore: ["lahore", "\u0644\u0627\u06c1\u0648\u0631"],
                        karachi: ["karachi", "\u06a9\u0631\u0627\u0686\u06cc"],
                        islamabad: ["islamabad", "\u0627\u0633\u0644\u0627\u0645 \u0622\u0628\u0627\u062f"],
                        rawalpindi: ["rawalpindi", "\u0631\u0627\u0648\u0644\u067e\u0646\u0688\u06cc"]
                    };

                    const names = aliases[target] || [target];

                    const locations = [
                        a.city, a.town, a.municipality,
                        a.city_district, a.county,
                        a.state_district, a.district,
                        a.subdistrict
                    ];

                    return a.country_code === "pk" &&
                        locations.some(value => {
                            const text = String(value || "")
                                .toLowerCase().trim();

                            return names.some(name =>
                                text === name ||
                                text.split(/\s+/).includes(name) ||
                                text === `district ${name}` ||
                                text === `${name} district` ||
                                text === `\u0636\u0644\u0639 ${name}` ||
                                text === `\u062a\u062d\u0635\u06cc\u0644 ${name}`
                            );
                        });
                }).map(r => ({
                    id: `osm:${r.osm_type}:${r.osm_id}`,
                    name: r.name || r.display_name.split(",")[0],
                    latitude: Number(r.lat),
                    longitude: Number(r.lon),
                    address: r.display_name,
                    source: "OpenStreetMap"
                })).filter(r =>
                    Number.isFinite(r.latitude) &&
                    Number.isFinite(r.longitude)
                );

                if (cache.size >= 500) {
                    cache.delete(cache.keys().next().value);
                }

                cache.set(key, {items, time: Date.now()});
                return items;
            });

            pending.set(key, task);
            queue = task.catch(() => {});
            task.then(
                () => pending.delete(key),
                () => pending.delete(key)
            );
        }

        return Response.json({
            items: await pending.get(key)
        });

    } catch {
        return Response.json({
            items: [],
            error: "Map search temporarily unavailable."
        }, {status: 503});
    }
}