"use client";
import {MapContainer,TileLayer,CircleMarker,Popup} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
export default function AreaGuideMap({lat,lng,name}){return <MapContainer center={[lat,lng]} zoom={14} scrollWheelZoom={false} style={{height:360,width:'100%',borderRadius:18,zIndex:0}}><TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/><CircleMarker center={[lat,lng]} radius={9} pathOptions={{color:'#09243e',fillColor:'#ecae40',fillOpacity:1}}><Popup>{name}</Popup></CircleMarker></MapContainer>}
