"use client";
import { useEffect, useRef } from "react";
export default function LocalMap({ position, onChange }) { const root = useRef(null), latest = useRef(onChange); latest.current = onChange; useEffect(() => { let map, marker, alive = true; import("leaflet").then(mod => { if (!alive || !root.current)
    return; const L = mod.default || mod; const initial = position ? [position.lat, position.lng] : [30.3753, 69.3451]; map = L.map(root.current, { scrollWheelZoom: false }).setView(initial, position ? 13 : 5); L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(map); const select = (p) => { if (marker)
    marker.setLatLng(p);
else
    marker = L.circleMarker(p, { radius: 9, color: "#09243e", fillColor: "#ecae40", fillOpacity: 1 }).addTo(map); }; if (position)
    select(initial); if (latest.current)
    map.on("click", e => { select(e.latlng); latest.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }); }); }).catch(() => { if (root.current)
    root.current.textContent = "Map could not load. Enter the address manually."; }); return () => { alive = false; map?.remove(); }; }, []); return <div><div ref={root} className="h-[440px] w-full rounded-xl border bg-slate-100" aria-label="Pakistan map"/>{onChange ? <p className="mt-2 text-xs">Select a pin on the map, then confirm your address manually.</p> : <p className="p-3 text-xs text-slate-600">Map view · No live property locations are connected.</p>}</div>; }
