"use client";
import { createContext, useContext, useMemo, useRef } from "react";
import { useJsApiLoader, GoogleMap, Marker as GoogleMarker, InfoWindow as GoogleInfoWindow } from "@react-google-maps/api";
const Context = createContext(false), libraries = ["places"];
export function APIProvider({ apiKey, children }) { const { isLoaded, loadError } = useJsApiLoader({ id: "cahubb-short-stay-google-map", googleMapsApiKey: apiKey, libraries }); if (loadError)
    return <p role="alert">Google Maps could not load. Check the configured key.</p>; if (!isLoaded)
    return <p role="status" className="p-5">Loading map…</p>; return <Context.Provider value={true}>{children}</Context.Provider>; }
export function useMapsLibrary(name) { const ready = useContext(Context); return useMemo(() => ready && typeof window !== "undefined" ? (name === "places" ? window.google?.maps?.places : window.google?.maps) : null, [ready, name]); }
export function Map({ defaultCenter, center, defaultZoom = 12, gestureHandling, disableDefaultUI, mapTypeControl, streetViewControl, fullscreenControl, className, onClick, onCenterChanged, children }) { const initial = useRef(defaultCenter || center || { lat: 30.3753, lng: 69.3451 }); const mapRef = useRef(null); return <GoogleMap mapContainerClassName={className || "h-full w-full"} mapContainerStyle={{ height: "100%", width: "100%" }} center={center || initial.current} zoom={defaultZoom} options={{ gestureHandling, disableDefaultUI, mapTypeControl, streetViewControl, fullscreenControl }} onLoad={m => { mapRef.current = m; }} onUnmount={() => { mapRef.current = null; }} onClick={e => onClick?.({ detail: { latLng: e.latLng?.toJSON() } })} onCenterChanged={() => { const point = mapRef.current?.getCenter()?.toJSON(); if (point && (!center || Math.abs(point.lat - center.lat) > 1e-7 || Math.abs(point.lng - center.lng) > 1e-7))
    onCenterChanged?.({ detail: { center: point } }); }}>{children}</GoogleMap>; }
export function Marker(props) { return <GoogleMarker {...props}/>; }
export function InfoWindow({ maxWidth, ...props }) { return <GoogleInfoWindow {...props} options={{ maxWidth }}/>; }
