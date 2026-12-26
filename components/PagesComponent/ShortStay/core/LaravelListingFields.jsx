"use client";
import { useEffect, useRef, useState } from "react";
import Api from "@/api/AxiosInterceptors";
import { firebaseAuth, onAuthStateChanged } from "./offlineAuth";
import { BED_TYPES, ROOM_TYPES, matching, metadata, locationPage, errorText, previousSubmission, verifyPrevious, startDifferentListing, smartInitial, mapDraftMetadata, resolveDraftLocation } from "./laravelListingSubmission.mjs";
export const inputClass="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#09243E] outline-none focus:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground";
const labelClass="block text-sm font-semibold";
const buttonClass="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50";
const pretty=s=>String(s).replaceAll("_"," ");
const emptyBed=()=>({bed_type:"single",quantity:"",capacity:""});
const emptyRoom=type=>({name:"",room_type:type==="hostel"?"dormitory":type==="private"?"private_room":"bedroom",capacity:"",beds:[emptyBed()],privacy:{}});
export function useStayOwner(){
 const [owner,setOwner]=useState(null);
 useEffect(()=>onAuthStateChanged(firebaseAuth,setOwner),[]);
 return owner;
}
export { smartInitial };
export function manualInitial(){return {type:"entire",categoryLabel:"Apartment",citySearch:"Lahore",areaName:"",address:"",addressUnit:"",maxGuests:"2",adults:"2",children:"0",infants:"0",bedrooms:"1",beds:"",bathrooms:"1",amenityLabels:["Wi-Fi","Air conditioning"],rates:{nightly:"12000"},checkIn:"",checkOut:""};}
export function useListingFields(initial){
 const [fields,setFields]=useState(()=>({...initial,categoryId:"",amenityIds:[],country:null,state:null,city:null,area:null,rooms:initial.rooms||[]}));
 return [fields,setFields];
}
function Text({label,value,onChange,type="text",...rest}){return <label className={labelClass}>{label}<input {...rest} type={type} className={inputClass} value={value??""} onChange={e=>onChange(e.target.value)}/></label>;}
function Select({label,value,onChange,children,...rest}){return <label className={labelClass}>{label}<select {...rest} className={inputClass} value={value??""} onChange={e=>onChange(e.target.value)}>{children}</select></label>;}
function Bool({label,value,onChange}){return <Select label={label} value={value===undefined?"":String(value)} onChange={v=>onChange(v===""?undefined:v==="true")}><option value="">Not specified</option><option value="true">Yes</option><option value="false">No</option></Select>;}
export function LocationPicker({kind,label,parent,active,value,onPick,initialSearch=""}){
 const [open,setOpen]=useState(false);
 const [query,setQuery]=useState(initialSearch),[rows,setRows]=useState([]),[page,setPage]=useState(1),[more,setMore]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[retry,setRetry]=useState(0);
 const generation=useRef(0);
 useEffect(()=>{
  const seq=++generation.current;
  const controller=new AbortController();
  setRows([]);setPage(1);setMore(false);setError("");setBusy(false);
  if(!active||!open)return ()=>controller.abort();
  setBusy(true);
  const timer=setTimeout(()=>locationPage(Api,kind,parent,query,1,controller.signal).then(v=>{if(seq===generation.current&&!controller.signal.aborted){setRows(v.rows);setMore(v.more);}}).catch(e=>{if(seq===generation.current&&!controller.signal.aborted)setError(errorText(e));}).finally(()=>{if(seq===generation.current&&!controller.signal.aborted)setBusy(false);}),350);
  return ()=>{clearTimeout(timer);controller.abort();generation.current++;};
 },[kind,parent,active,open,query,retry]);
 async function loadMore(){
  if(busy||!more)return;
  const seq=generation.current;
  setBusy(true);setError("");
  try{const v=await locationPage(Api,kind,parent,query,page+1);if(seq===generation.current){setRows(old=>[...new Map([...old,...v.rows].map(r=>[String(r.id),r])).values()]);setPage(page+1);setMore(v.more);}}
  catch(e){if(seq===generation.current)setError(errorText(e));}
  finally{if(seq===generation.current)setBusy(false);}
 }
 return <div id={"stay-location-"+({countries:"country",states:"state",cities:"city",areas:"area"})[kind]} className="space-y-1">
 <span className={labelClass}>{label}</span>
 <button type="button" aria-expanded={open} disabled={!active} className={inputClass+" text-left disabled:opacity-50"} onClick={()=>setOpen(v=>!v)}>{value?.name||("Select "+label.toLowerCase())} <span className="float-right">⌄</span></button>
 {open&&active&&<div className="rounded-lg border bg-white p-2 dark:bg-card space-y-1">
 <input aria-label={"Search "+label.toLowerCase()} className={inputClass} value={query} onChange={e=>setQuery(e.target.value)} placeholder={"Search "+label.toLowerCase()}/>
 <div className="max-h-48 overflow-y-auto">
 {rows.map(r=><button type="button" key={r.id} className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-muted" onClick={()=>{onPick(r);setOpen(false);}}>{r.name}</button>)}
 </div>
 {value&&<button type="button" className="text-xs underline" onClick={()=>{onPick(null);setOpen(false);}}>Clear selection</button>}
 {busy&&<p role="status" className="text-xs">Loading…</p>}
 {error&&<p role="alert" className="text-xs text-red-700">{error} <button type="button" className="underline" onClick={()=>setRetry(x=>x+1)}>Retry</button></p>}
 {more&&<button type="button" className={buttonClass} disabled={busy} onClick={loadMore}>Load more</button>}
 {!busy&&!error&&!rows.length&&<p className="text-xs text-slate-500">No matching results.</p>}
 </div>}</div>;
}
export function ListingFields({fields:f,setFields,smart=false,bedSummary,onMetadata}){
 const [meta,setMeta]=useState(null),[error,setError]=useState(""),[retry,setRetry]=useState(0);
 const initialized=useRef(false);
 const initial=useRef(f); const locationEdited=useRef(false);
 const [locationBusy,setLocationBusy]=useState(true),[locationError,setLocationError]=useState("");
 const [locationRetry,setLocationRetry]=useState(0),[editLocation,setEditLocation]=useState(false),[showRooms,setShowRooms]=useState(false),[editAmenity,setEditAmenity]=useState(false);
 const set=(key,v)=>setFields(old=>({...old,[key]:v}));
 useEffect(()=>{
  const ctrl=new AbortController();setError("");onMetadata?.(null);
  metadata(Api,ctrl.signal).then(m=>{
   if(ctrl.signal.aborted)return;
   setMeta(m);onMetadata?.(m);
   if(!initialized.current){
    initialized.current=true;
    setFields(old=>({...old,...mapDraftMetadata(old,m)}));
   }
  }).catch(e=>{if(!ctrl.signal.aborted)setError(errorText(e));});
  return ()=>ctrl.abort();
 },[retry,setFields,onMetadata]);
 useEffect(()=>{
  const ctrl=new AbortController();setLocationBusy(true);setLocationError("");
  resolveDraftLocation(Api,initial.current,ctrl.signal).then(result=>{if(!ctrl.signal.aborted&&!locationEdited.current){const {areaLookupError,...matched}=result;setFields(old=>({...old,...matched}));if(areaLookupError)setLocationError(areaLookupError);}}).catch(e=>{if(!ctrl.signal.aborted)setLocationError(errorText(e));}).finally(()=>{if(!ctrl.signal.aborted)setLocationBusy(false);});
  return ()=>ctrl.abort();
 },[locationRetry,setFields]);
 function pick(key,v){locationEdited.current=true;setFields(old=>({...old,[key]:v,...(key==="country"?{state:null,city:null,area:null,...(old.city?{areaName:"",areaSearch:""}:{})}:key==="state"?{city:null,area:null,...(old.city?{areaName:"",areaSearch:""}:{})}:key==="city"?{area:null,...(old.city&&String(old.city.id)!==String(v?.id)?{areaName:"",areaSearch:""}:{})}:{})}));}
 function editRoom(i,patch){setFields(old=>({...old,rooms:old.rooms.map((r,j)=>j===i?{...r,...patch}:r)}));}
 function editBed(i,j,patch){editRoom(i,{beds:f.rooms[i].beds.map((b,k)=>j===k?{...b,...patch}:b)});}
 return <div className="space-y-5">
  {error?<p role="alert" className="text-sm text-red-700">{error} <button className={buttonClass} type="button" onClick={()=>setRetry(x=>x+1)}>Retry metadata</button></p>:!meta?<p role="status" className="text-sm">Loading available categories, amenities and rental plans…</p>:null}
  <div className="grid gap-4 sm:grid-cols-2">
   {smart?<p className="text-sm">Accommodation: <strong>{pretty(f.type)}</strong></p>:<Select label="Accommodation type" value={f.type} onChange={v=>set("type",v)}><option value="">Select type</option><option value="entire">Entire accommodation</option><option value="private">Private room</option><option value="hostel">Hostel / shared accommodation</option></Select>}
   {smart&&f.categoryId?<p className="text-sm">Category: <strong>{meta?.categories.find(c=>String(c.id)===f.categoryId)?.name||f.categoryLabel}</strong></p>:<Select label="Property category" value={f.categoryId} onChange={v=>set("categoryId",v)} disabled={!meta}><option value="">Select category</option>{meta?.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select>}
  </div>
  {locationBusy&&<p role="status" className="text-sm">Matching saved location with CA HUBB…</p>}
  {locationError&&<p role="alert" className="text-xs text-red-700">{locationError} <button type="button" className="underline" onClick={()=>{locationEdited.current=false;setLocationRetry(n=>n+1);}}>Retry location</button></p>}
  {smart&&f.country&&f.state&&f.city&&!editLocation?<div className="rounded-xl border p-3 text-sm"><strong>{[f.area?.name||f.areaName,f.city.name,f.state.name,f.country.name].filter(Boolean).join(", ")}</strong><p className="text-xs">Location matched to the official records{!f.area&&f.areaName?"; saved area name retained":""}.</p><button type="button" className="text-xs underline" onClick={()=>setEditLocation(true)}>Change location</button></div>:<>
  {smart&&<p className="text-sm">Saved location: {f.citySearch||"Not selected"}{f.areaSearch?", "+f.areaSearch:""}. Select only the unmatched official location.</p>}
  <div className="grid gap-4 sm:grid-cols-2">
   <LocationPicker kind="countries" label="Country" active value={f.country} onPick={v=>pick("country",v)} initialSearch={f.countrySearch||"Pakistan"}/>
   <LocationPicker key={"state-"+(f.country?.id||"")} kind="states" label="Province / State" active={!!f.country} parent={f.country?.id} value={f.state} onPick={v=>pick("state",v)} initialSearch={f.stateSearch||""}/>
   <LocationPicker key={"city-"+(f.state?.id||"")} kind="cities" label="City" active={!!f.state} parent={f.state?.id} value={f.city} onPick={v=>pick("city",v)} initialSearch={f.citySearch}/>
   <LocationPicker key={"area-"+(f.city?.id||"")} kind="areas" label="Area (optional)" active={!!f.city} parent={f.city?.id} value={f.area} onPick={v=>pick("area",v)} initialSearch={f.areaSearch}/>
  </div>
  {!f.area&&(!smart||editLocation||!f.areaName)&&<Text label="Area / society name (if not listed)" value={f.areaName} onChange={v=>set("areaName",v)} maxLength={150}/>}</>}
  {smart?<p className="text-sm">Private address: <strong>{f.address?"Saved from location step":"Missing — edit the location step"}</strong></p>:<>
  <Text label="Exact property address (private)" value={f.address} onChange={v=>set("address",v)} maxLength={1000}/>
  <Text label="Unit / apartment number (optional, private)" value={f.addressUnit} onChange={v=>set("addressUnit",v)} maxLength={100}/></>}
  {smart?<p className="text-sm"><strong>{f.maxGuests||"?"} guests · {f.bedrooms||"0"} bedrooms · {f.beds||"?"} beds · {f.bathrooms||"?"} bathrooms</strong><br/><span className="text-xs">Saved guest and bed totals from your Rooms step.</span></p>:<div className="grid gap-3 sm:grid-cols-3">{[["maxGuests","Maximum guests",1,1000],["adults","Adults",1,1000],["children","Children",0,1000],["infants","Infants",0,1000],["bedrooms","Bedrooms",0,500],["beds","Total beds",1,1000],["bathrooms","Bathrooms",.5,500]].map(([k,label,min,max])=><Text key={k} label={label} type="number" min={min} max={max} step={k==="bathrooms"?"0.5":"1"} value={f[k]} onChange={v=>set(k,v)}/>)}</div>}
  {f.type==="entire"&&!showRooms&&!f.rooms.length?<button type="button" className={buttonClass} onClick={()=>setShowRooms(true)}>Add optional room-by-room inventory</button>:<fieldset className="rounded-xl border border-slate-200 p-3 dark:border-border"><legend className="px-2 font-semibold">Rooms and beds</legend>
  <p className="mb-3 text-xs">Enter the actual room-by-room sleeping inventory. Private and hostel room capacities must total maximum guests. The same rental plans apply to the primary accommodation.</p>
  {bedSummary&&<p className="mb-3 text-xs">Saved bed types: {bedSummary}. Allocate them to the correct rooms below.</p>}
  {f.rooms.map((r,i)=><div key={i} className="mb-3 space-y-3 rounded-lg border p-3">
   <Text label={"Room "+(i+1)+" name"} value={r.name} maxLength={150} onChange={v=>editRoom(i,{name:v})}/>
   <div className="grid gap-2 sm:grid-cols-2"><Select label="Room type" value={r.room_type} onChange={v=>editRoom(i,{room_type:v})}>{ROOM_TYPES.map(t=><option key={t} value={t}>{pretty(t)}</option>)}</Select><Text label="Guest capacity" type="number" min="0" max="1000" value={r.capacity} onChange={v=>editRoom(i,{capacity:v})}/></div>
   <div className="grid gap-2 sm:grid-cols-3">{[["private_bathroom","Private bathroom"],["lockable","Lockable"],["shared","Shared"]].map(([k,label])=><Bool key={k} label={label} value={r.privacy[k]} onChange={v=>editRoom(i,{privacy:{...r.privacy,[k]:v}})}/>)}</div>
   {r.beds.map((b,j)=><div key={j} className="grid gap-2 rounded-lg bg-slate-50 p-2 dark:bg-muted sm:grid-cols-3">
     <Select label="Bed type" value={b.bed_type} onChange={v=>editBed(i,j,{bed_type:v})}>{BED_TYPES.map(t=><option key={t} value={t}>{pretty(t)}</option>)}</Select>
     <Text label="Quantity" type="number" min="1" max="100" value={b.quantity} onChange={v=>editBed(i,j,{quantity:v})}/>
     <Text label="Guests per bed" type="number" min="1" max="4" value={b.capacity} onChange={v=>editBed(i,j,{capacity:v})}/>
     <button className="text-left text-xs underline" type="button" onClick={()=>editRoom(i,{beds:r.beds.filter((_,k)=>k!==j)})}>Remove bed type</button>
   </div>)}
   <div className="flex flex-wrap gap-2"><button className={buttonClass} type="button" onClick={()=>editRoom(i,{beds:[...r.beds,emptyBed()]})}>Add bed type</button><button className={buttonClass} type="button" onClick={()=>set("rooms",f.rooms.filter((_,j)=>j!==i))}>Remove room</button></div>
  </div>)}
  <button type="button" className={buttonClass} onClick={()=>set("rooms",[...f.rooms,emptyRoom(f.type)])}>Add room</button>
  </fieldset>}
  {smart?<div className="text-sm"><strong>Rental plans</strong><p>{Object.entries(f.rates).filter(([,v])=>v!=="").map(([k,v])=>pretty(k)+": PKR "+v).join(" · ")||"Missing — edit the pricing step"}</p><p className="text-xs">Check-in {f.checkIn||"Not specified"} · Check-out {f.checkOut||"Not specified"}</p></div>:<>
  <fieldset><legend className="mb-2 font-semibold">Rental plans (PKR)</legend><p className="text-xs">Leave a price blank to disable that rental plan.</p><div className="grid gap-3 sm:grid-cols-2">{meta?.rental_plans.map(p=><Text key={p} label={p==="24h"?"24 hours":pretty(p)} type="number" min="1" max="999999999" step="0.01" value={f.rates[p]} onChange={v=>set("rates",{...f.rates,[p]:v})}/>)}</div></fieldset>
  <div className="grid gap-3 sm:grid-cols-2"><Text label="Check-in time" type="time" value={f.checkIn} onChange={v=>set("checkIn",v)}/><Text label="Check-out time" type="time" value={f.checkOut} onChange={v=>set("checkOut",v)}/></div></>}
  {smart&&!editAmenity?<div className="text-sm"><strong>Amenities</strong><p>{meta?.amenities.filter(a=>f.amenityIds.includes(String(a.id))).map(a=>a.name).join(", ")||"None matched"}</p>{meta&&f.amenityLabels.some(n=>!matching(meta.amenities,n))&&<p className="text-xs">Unmatched: {f.amenityLabels.filter(n=>!matching(meta.amenities,n)).join(", ")}. These stay in the local draft.</p>}<button type="button" className="text-xs underline" onClick={()=>setEditAmenity(true)}>Review official amenities</button></div>:<fieldset><legend className="mb-2 font-semibold">Amenities</legend><div className="grid gap-2 sm:grid-cols-3">{meta?.amenities.map(a=><label key={a.id} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#ECAE40]" checked={f.amenityIds.includes(String(a.id))} onChange={e=>set("amenityIds",e.target.checked?[...f.amenityIds,String(a.id)]:f.amenityIds.filter(v=>v!==String(a.id)))}/>{a.name}</label>)}</div>
  {smart&&meta&&f.amenityLabels.filter(x=>!matching(meta.amenities,x)).length>0&&<p className="mt-2 text-xs">These saved labels have no exact backend match: {f.amenityLabels.filter(x=>!matching(meta.amenities,x)).join(", ")}. They remain in your local draft; choose matching official amenities above.</p>}</fieldset>}
  <OptionalRules smart={smart}><fieldset className="space-y-3"><legend className="font-semibold">Property rules and privacy</legend><div className="grid gap-3 sm:grid-cols-2">
  {[[ "rules","smoking_allowed","Smoking allowed"],["rules","parties_allowed","Parties allowed"],["privacy","private_entrance","Private entrance"],["privacy","shared_spaces","Shared spaces"],["privacy","host_on_site","Host on site"]].map(([group,k,label])=><Bool key={k} label={label} value={f[group]?.[k]} onChange={v=>set(group,{...f[group],[k]:v})}/>)}
  <Bool label="Pets allowed" value={f.pets} onChange={v=>setFields(old=>({...old,pets:v,maxPets:v===true?old.maxPets??"0":"0"}))}/>{f.pets&&<Text label="Maximum pets" type="number" min="0" max="100" value={f.maxPets} onChange={v=>set("maxPets",v)}/>}
  <Text label="Quiet hours" value={f.rules?.quiet_hours} maxLength={150} onChange={v=>set("rules",{...f.rules,quiet_hours:v})}/>
  </div><label className={labelClass}>Additional house rules<textarea className={inputClass} maxLength={3000} rows={3} value={f.rules?.additional_rules??""} onChange={e=>set("rules",{...f.rules,additional_rules:e.target.value})}/></label></fieldset></OptionalRules>
 </div>;
}
function OptionalRules({smart,children}){return smart?<details className="rounded-lg border p-3"><summary className="cursor-pointer text-sm font-semibold">Review optional rules and privacy</summary><div className="mt-3">{children}</div></details>:children;}
export function ManualPhotos({photos,setPhotos,rooms}){
 return <fieldset className="space-y-3 rounded-xl border border-dashed border-slate-300 p-4"><legend className="px-2 font-semibold">Real accommodation photos</legend>
 <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full text-sm" onChange={e=>setPhotos(Array.from(e.target.files||[]).map((file,i)=>({file,caption:"",isCover:i===0,room:""})))}/>
 <p className="text-xs">1–50 photos, up to 10 MB each. Select the cover and add captions.</p>
 {photos.map((p,i)=><div key={i} className="rounded-lg border p-3"><p className="break-all text-xs">{p.file.name}</p><label className="flex gap-2 text-sm"><input type="radio" name="laravel-cover" checked={p.isCover} onChange={()=>setPhotos(old=>old.map((x,j)=>({...x,isCover:j===i})))}/>Cover photo</label>
 <Text label="Caption" maxLength={250} value={p.caption} onChange={v=>setPhotos(old=>old.map((x,j)=>j===i?{...x,caption:v}:x))}/>
 <Select label="Room (optional)" value={p.room} onChange={v=>setPhotos(old=>old.map((x,j)=>j===i?{...x,room:v}:x))}><option value="">Property photo</option>{rooms.filter(r=>r.name.trim()).map((r,j)=><option key={j} value={r.name}>{r.name}</option>)}</Select></div>)}
 </fieldset>;
}
export function SubmissionRecovery({owner,scope,busy,onVerified,onDifferent}){
 const [prior,setPrior]=useState(null),[message,setMessage]=useState(""),[checking,setChecking]=useState(false);
 const uid=owner?.uid;
 useEffect(()=>{try{setPrior(uid?previousSubmission(localStorage,uid,scope):null);}catch{setMessage("Unable to read existing submission record. Do not retry until checked.");}},[uid,scope,busy]);
 if(!prior&&!message)return null;
 async function verify(){setChecking(true);setMessage("");try{const data=await verifyPrevious({api:Api,storage:localStorage,owner:uid,scope,currentOwner:()=>firebaseAuth.currentUser?.uid});setPrior(previousSubmission(localStorage,uid,scope));setMessage("Current backend status: "+data.status);if(data.status==="pending_review")onVerified?.(String(data.id));}catch(e){setMessage(errorText(e));}finally{setChecking(false);}}
 return <div className="my-3 space-y-2 rounded-xl border border-amber-300 p-3 text-sm"><p>{prior?"Previous submission: "+(prior.id?"#"+prior.id+" — ":"")+prior.status:""} {message}</p>{prior?.id&&<button type="button" className={buttonClass} disabled={busy||checking} onClick={verify}>Check server status</button>} {prior&&["pending_review","published","rejected"].includes(prior.status)&&<button type="button" className={buttonClass} disabled={busy||checking} onClick={()=>{if(window.confirm("Only continue if this is a different property. Existing backend records and local drafts are not deleted.")){try{onDifferent?.(prior);startDifferentListing(localStorage,uid,scope);setPrior(null);setMessage("");onVerified?.("");}catch(e){setMessage(errorText(e));}}}}>Start a different property</button>} <a className="underline" href="/property/short-stay/host">Host dashboard</a></div>;
}
