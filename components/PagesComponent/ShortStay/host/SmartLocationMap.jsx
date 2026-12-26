"use client";
import {useEffect,useRef,useState} from "react";
export default function SmartLocationMap({position,preview,accuracy,onSelect}){
 const root=useRef(null),mapRef=useRef(null),latest=useRef({position,preview,accuracy,onSelect}),[error,setError]=useState("");
 latest.current={position,preview,accuracy,onSelect};
 useEffect(()=>{
  let alive=true,map;
  import("leaflet").then(mod=>{
   if(!alive||!root.current)return;
   const L=mod.default||mod;
   const initial=latest.current.preview?.point||latest.current.position;
   map=L.map(root.current,{scrollWheelZoom:false}).setView(initial?[initial.lat,initial.lng]:[30.3753,69.3451],initial?15:5);
   L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
   const state={map,L,marker:null,circle:null,lastKey:""};
   mapRef.current=state;
   map.on("click",e=>latest.current.onSelect({lat:e.latlng.lat,lng:e.latlng.lng}));
   sync(state,latest.current);
   requestAnimationFrame(()=>{if(alive)map.invalidateSize();});
  }).catch(()=>{if(alive)setError("Map could not load. You can still enter the address manually.");});
  return()=>{alive=false;map?.remove();mapRef.current=null;};
 },[]);
 useEffect(()=>{if(mapRef.current)sync(mapRef.current,latest.current);},[position?.lat,position?.lng,preview?.point?.lat,preview?.point?.lng,preview?.accuracy,accuracy]);
 return <><div ref={root} className="relative z-0 h-[340px] w-full overflow-hidden rounded-xl border bg-slate-100 sm:h-[420px]" aria-label="Select your property location on the map"/>{error&&<p role="alert" className="mt-2 text-sm">{error}</p>}</>;
}
function sync(state,{position,preview,accuracy}){
 const p=preview?.point||position,radius=preview?.accuracy??accuracy;
 const key=p?[p.lat,p.lng,preview?"preview":"selected",radius??""].join(":"):"empty";
 if(state.lastKey===key)return;state.lastKey=key;
 state.marker?.remove();state.circle?.remove();state.marker=null;state.circle=null;
 if(!p)return;
 const point=[p.lat,p.lng],color=preview?"#2563eb":"#09243e";
 if(Number.isFinite(radius)&&radius>0)state.circle=state.L.circle(point,{radius,color,weight:2,fillOpacity:.10,interactive:false}).addTo(state.map);
 state.marker=state.L.circleMarker(point,{radius:8,color,weight:3,fillColor:preview?"#93c5fd":"#ecae40",fillOpacity:1,interactive:false}).addTo(state.map);
 if(preview&&state.circle)state.map.fitBounds(state.circle.getBounds(),{padding:[24,24],maxZoom:16,animate:false});
 else state.map.setView(point,Math.min(17,Math.max(state.map.getZoom(),15)),{animate:false});
}
