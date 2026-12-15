"use client";
import { useEffect, useRef, useState } from "react";
import { APIProvider, useMapsLibrary, } from "@/components/PagesComponent/ShortStay/core/mapCompat";
import { CheckCircle2, Loader2, MapPin, Plus, RefreshCw, X, } from "lucide-react";
const searchGroups = [
    ["hospital", "school", "university"],
    ["restaurant", "shopping_mall"],
    ["bus_station", "park"],
];
const categories = [
    "Hospitals",
    "Schools",
    "Colleges / Universities",
    "Restaurants",
    "Shopping Malls",
    "Transport",
    "Parks",
    "Other",
];
const cache = new Map();
const removedByLocation = new Map();
const CACHE_DURATION = 30 * 60 * 1000;
function calculateDistance(a, b) {
    const rad = (n) => n * Math.PI / 180;
    const lat = rad(b.lat - a.lat);
    const lng = rad(b.lng - a.lng);
    const h = Math.sin(lat / 2) ** 2 +
        Math.cos(rad(a.lat)) *
            Math.cos(rad(b.lat)) *
            Math.sin(lng / 2) ** 2;
    return 6371 * 2 *
        Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}
function getCategory(type) {
    if (type.includes("hospital"))
        return "Hospitals";
    if (type.includes("university"))
        return "Colleges / Universities";
    if (type.includes("school"))
        return "Schools";
    if (type.includes("restaurant"))
        return "Restaurants";
    if (type.includes("shopping_mall"))
        return "Shopping Malls";
    if (type.includes("bus_station"))
        return "Transport";
    if (type.includes("park"))
        return "Parks";
    return "Other";
}
function NearbyContent({ coordinates, value, onChange }) {
    const placesLibrary = useMapsLibrary("places");
    const [radius, setRadius] = useState(5);
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [refresh, setRefresh] = useState(0);
    const [manualName, setManualName] = useState("");
    const [manualCategory, setManualCategory] = useState("Other");
    const latestValue = useRef(value);
    const latestOnChange = useRef(onChange);
    useEffect(() => {
        latestValue.current = value;
        latestOnChange.current = onChange;
    }, [value, onChange]);
    const lat = coordinates.lat;
    const lng = coordinates.lng;
    const locationKey = `${lat.toFixed(5)}:${lng.toFixed(5)}`;
    useEffect(() => {
        if (!placesLibrary) { setLoading(false); setMessage("Automatic nearby-place search is unavailable without a configured Google Maps key. Add real landmarks manually."); return; }
        let cancelled = false;
        const center = { lat, lng };
        const key = `${locationKey}:${radius}`;
        function applyResults(results) {
            if (cancelled)
                return;
            setPlaces(results);
            const removed = removedByLocation.get(locationKey)
                ?? new Set();
            const automatic = results.filter((place) => !removed.has(place.id));
            const manual = latestValue.current.filter((place) => place.manual);
            latestOnChange.current([...manual, ...automatic]);
        }
        const cached = cache.get(key);
        if (refresh === 0 &&
            cached &&
            Date.now() - cached.savedAt < CACHE_DURATION) {
            const timer = window.setTimeout(() => {
                if (cancelled)
                    return;
                applyResults(cached.places);
                setLoading(false);
                setMessage("");
            }, 0);
            return () => {
                cancelled = true;
                window.clearTimeout(timer);
            };
        }
        async function discover() {
            setLoading(true);
            setMessage("");
            const found = new Map();
            let failures = 0;
            for (const types of searchGroups) {
                if (cancelled)
                    return;
                try {
                    const response = await placesLibrary.Place.searchNearby({
                        fields: [
                            "id",
                            "displayName",
                            "location",
                            "primaryType",
                        ],
                        locationRestriction: {
                            center,
                            radius: radius * 1000,
                        },
                        includedTypes: types,
                        maxResultCount: 20,
                    });
                    for (const place of response.places) {
                        if (!place.id || !place.displayName || !place.location) {
                            continue;
                        }
                        const item = {
                            id: place.id,
                            name: place.displayName,
                            category: getCategory(place.primaryType ?? ""),
                            distanceKm: calculateDistance(center, {
                                lat: place.location.lat(),
                                lng: place.location.lng(),
                            }),
                            manual: false,
                        };
                        found.set(item.id, item);
                    }
                }
                catch (error) {
                    console.error("Nearby search failed:", error);
                    failures++;
                }
            }
            if (cancelled)
                return;
            if (failures === searchGroups.length) {
                setLoading(false);
                setMessage("Google Places search failed. Check Places API (New).");
                return;
            }
            const sorted = [...found.values()].sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
            cache.set(key, {
                places: sorted,
                savedAt: Date.now(),
            });
            applyResults(sorted);
            setLoading(false);
            if (failures > 0) {
                setMessage("Some place categories could not be loaded.");
            }
            else if (!sorted.length) {
                setMessage("No nearby places found within this distance.");
            }
        }
        void discover();
        return () => {
            cancelled = true;
        };
    }, [placesLibrary, lat, lng, locationKey, radius, refresh]);
    function removePlace(place) {
        if (!place.manual) {
            const removed = removedByLocation.get(locationKey) ?? new Set();
            removed.add(place.id);
            removedByLocation.set(locationKey, removed);
        }
        onChange(value.filter((item) => item.id !== place.id));
    }
    function restorePlace(place) {
        removedByLocation.get(locationKey)?.delete(place.id);
        if (!value.some((item) => item.id === place.id)) {
            onChange([...value, place]);
        }
    }
    function addManual() {
        const name = manualName.trim();
        if (!name)
            return;
        if (value.some((place) => place.name.toLowerCase() === name.toLowerCase())) {
            setMessage("This landmark is already added.");
            return;
        }
        onChange([
            ...value,
            {
                id: `manual-${Date.now()}`,
                name,
                category: manualCategory,
                distanceKm: null,
                manual: true,
            },
        ]);
        setManualName("");
        setMessage("");
    }
    const distanceBands = [
        { label: "Within 1 km", min: 0, max: 1 },
        { label: "1–3 km", min: 1, max: 3 },
        { label: "3–5 km", min: 3, max: 5 },
        { label: "5–10 km", min: 5, max: 10 },
    ];
    const sortedSelected = [...value].sort((a, b) => (a.distanceKm ?? Infinity) -
        (b.distanceKm ?? Infinity));
    return (<div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#09243E] dark:text-foreground">
          Places near your property
        </h2>

        <p className="mt-2 text-gray-500 dark:text-muted-foreground">
          Nearby schools, colleges, hospitals and other places
          are automatically added from Google Maps.
          Remove anything you do not want to show.
        </p>
      </div>

      <div className="rounded-xl border bg-gray-50 p-4 dark:bg-card">
        <p className="flex items-center gap-2 font-semibold text-[#09243E] dark:text-foreground">
          <MapPin size={18}/>
          Property location
        </p>

        <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </p>
      </div>

      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label htmlFor="distance" className="mb-2 block text-sm font-medium text-[#09243E] dark:text-foreground">
            Find places within
          </label>

          <select id="distance" value={radius} onChange={(event) => {
            setRadius(Number(event.target.value));
            setRefresh(0);
        }} className="w-full rounded-xl border bg-white px-4 py-3 dark:bg-card">
            <option value={1}>1 km</option>
            <option value={3}>3 km</option>
            <option value={5}>5 km</option>
            <option value={10}>10 km</option>
          </select>
        </div>

        <button type="button" disabled={loading || !placesLibrary} onClick={() => setRefresh((n) => n + 1)} className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm text-[#09243E] disabled:opacity-50 dark:text-foreground">
          <RefreshCw size={16}/>
          Refresh
        </button>
      </div>

      {loading && (<div role="status" className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-card">
          <Loader2 size={20} className="animate-spin text-[#ECAE40] dark:text-[#F1CC79]"/>
          <p className="text-sm text-gray-600 dark:text-muted-foreground">
            Finding and adding nearby places...
          </p>
        </div>)}

      {message && (<p role="status" className="text-sm text-amber-800 dark:text-[#F1CC79]">
          {message}
        </p>)}

      {!loading && (<div className="space-y-5">
          <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
            Added nearby places ({value.length})
          </h3>

          {distanceBands
                .filter((band) => sortedSelected.some((place) => place.distanceKm !== null &&
                place.distanceKm > band.min &&
                place.distanceKm <= band.max))
                .map((band) => (<section key={band.label} className="space-y-2">
                <h4 className="font-semibold text-[#09243E] dark:text-foreground">
                  {band.label}
                </h4>

                {sortedSelected
                    .filter((place) => place.distanceKm !== null &&
                    place.distanceKm > band.min &&
                    place.distanceKm <= band.max)
                    .map((place) => (<div key={place.id} className="flex items-center gap-3 rounded-xl border p-4">
                      <CheckCircle2 size={20} className="shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>

                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#09243E] dark:text-foreground">
                          {place.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-muted-foreground">
                          {place.category} ·{" "}
                          {place.distanceKm?.toFixed(1)} km
                        </p>
                      </div>

                      <button type="button" aria-label={`Remove ${place.name}`} onClick={() => removePlace(place)} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-muted">
                        <X size={18}/>
                      </button>
                    </div>))}
              </section>))}

          {sortedSelected
                .filter((place) => place.manual)
                .map((place) => (<div key={place.id} className="flex items-center justify-between rounded-xl border p-4">
                <div>
                  <p className="font-medium text-[#09243E] dark:text-foreground">
                    {place.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-muted-foreground">
                    {place.category} · Manually added
                  </p>
                </div>

                <button type="button" onClick={() => removePlace(place)} aria-label={`Remove ${place.name}`} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-muted">
                  <X size={18}/>
                </button>
              </div>))}

          {value.length === 0 && (<p className="text-sm text-gray-500 dark:text-muted-foreground">
              No places added. You can continue without them.
            </p>)}
        </div>)}

      {!loading && places.some((place) => !value.some((item) => item.id === place.id)) && (<div className="border-t pt-5">
          <h3 className="font-semibold text-[#09243E] dark:text-foreground">
            Removed places
          </h3>

          <div className="mt-3 space-y-2">
            {places
                .filter((place) => !value.some((item) => item.id === place.id))
                .map((place) => (<button key={place.id} type="button" onClick={() => restorePlace(place)} className="flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm">
                  <span>{place.name}</span>
                  <span className="text-[#ECAE40] dark:text-[#F1CC79]">+ Restore</span>
                </button>))}
          </div>
        </div>)}

      <div className="border-t pt-6">
        <h3 className="font-semibold text-[#09243E] dark:text-foreground">
          Add a missing landmark
        </h3>

        <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
          Add any real place that Google Maps did not find.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input value={manualName} onChange={(event) => setManualName(event.target.value)} placeholder="Landmark name" aria-label="Landmark name" className="min-w-0 flex-1 rounded-xl border px-4 py-3"/>

          <select value={manualCategory} onChange={(event) => setManualCategory(event.target.value)} aria-label="Landmark category" className="rounded-xl border bg-white px-3 py-3 dark:bg-card">
            {categories.map((category) => (<option key={category}>{category}</option>))}
          </select>

          <button type="button" disabled={!manualName.trim()} onClick={addManual} className="flex items-center justify-center gap-2 rounded-xl border px-4 py-3 font-medium text-[#09243E] disabled:opacity-40 dark:text-foreground">
            <Plus size={18}/>
            Add
          </button>
        </div>
      </div>

      <p className="text-xs text-gray-500 dark:text-muted-foreground">
        Distances are straight-line estimates, not road distances.
        Google Maps results may be incomplete.
        Manually entered places require verification.
      </p>
    </div>);
}
export default function NearbyPlaces(props) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
        return <NearbyContent {...props}/>;
    }
    return (<APIProvider apiKey={apiKey}>
      <NearbyContent {...props}/>
    </APIProvider>);
}
