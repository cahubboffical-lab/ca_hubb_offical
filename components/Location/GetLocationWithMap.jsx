import { useSelector } from "react-redux";
import {
  getDefaultLatitude,
  getDefaultLongitude,
} from "@/redux/reducer/settingSlice";
import { getCityData } from "@/redux/reducer/locationSlice";
import { useEffect, useRef } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
  });
  return null;
};

const GetLocationWithMap = ({ position, getLocationWithMap, KmRange, explicitSelection = false }) => {
  const latitude = useSelector(getDefaultLatitude);
  const longitude = useSelector(getDefaultLongitude);
  const globalPos = useSelector(getCityData);
  const mapRef = useRef();

  const placeHolderPos = {
    lat: globalPos?.lat,
    lng: globalPos?.long,
  };

  const validPoint = p =>
    p?.lat != null && p?.lng != null &&
    String(p.lat).trim() !== "" &&
    String(p.lng).trim() !== "" &&
    Number.isFinite(Number(p.lat)) &&
    Number.isFinite(Number(p.lng)) &&
    Math.abs(Number(p.lat)) <= 90 &&
    Math.abs(Number(p.lng)) <= 180;

  const markerLatLong = validPoint(position)
    ? { lat: Number(position.lat), lng: Number(position.lng) }
    : explicitSelection ? {} : placeHolderPos;

  const showMarker = !explicitSelection || validPoint(markerLatLong);

  useEffect(() => {
    if (mapRef.current && validPoint(markerLatLong)) {
      mapRef.current.flyTo(
        [markerLatLong.lat, markerLatLong.lng],
        explicitSelection ? 12 : mapRef.current.getZoom()
      );
    }
  }, [markerLatLong?.lat, markerLatLong?.lng, explicitSelection]);

  const containerStyle = {
    width: "100%",
    height: "300px",
    borderRadius: "4px",
  };

  const handleMapClick = (latlng) => {
    if (getLocationWithMap) {
      getLocationWithMap({
        lat: latlng.lat,
        lng: latlng.lng,
      });
    }
  };

  return (
    <MapContainer
      style={containerStyle}
      center={[markerLatLong?.lat || latitude, markerLatLong?.lng || longitude]}
      zoom={explicitSelection && showMarker ? 12 : 6}
      ref={mapRef}
      whenCreated={(mapInstance) => {
        mapRef.current = mapInstance;
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onMapClick={handleMapClick} />
      {showMarker && <Marker
        position={[
          markerLatLong?.lat || latitude,
          markerLatLong?.lng || longitude,
        ]}
      ></Marker>}
      {showMarker && (!explicitSelection || Number(KmRange) > 0) && <Circle
        center={[
          markerLatLong?.lat || latitude,
          markerLatLong?.lng || longitude,
        ]}
        radius={KmRange * 1000} // radius in meters
        pathOptions={{
          color: getComputedStyle(document.documentElement)
            .getPropertyValue("--primary-color")
            .trim(),
          fillColor: getComputedStyle(document.documentElement)
            .getPropertyValue("--primary-color")
            .trim(),
          fillOpacity: 0.2,
        }}
      />}
    </MapContainer>
  );
};

export default GetLocationWithMap;
