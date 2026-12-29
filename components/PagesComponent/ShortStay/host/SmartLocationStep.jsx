"use client";
import { useEffect, useRef, useState } from "react";
import Api from "@/api/AxiosInterceptors";
import { LocationPicker as OfficialPicker } from "../core/LaravelListingFields";
import SmartLocationMap from "./SmartLocationMap";
import {validPoint,approximatePoint,parseReverseAddress,matchReverseAddress,applyEstimatedAddress,getBestDevicePosition,mayAutofill,canSuggestStreet,confirmEstimatedPin} from "../core/stayLocation.mjs";
import { CheckCircle2, MapPin, ShieldCheck, LocateFixed, Search } from "lucide-react";
export const emptySmartLocation = {
    city: "",
    area: "",
    address: "",
    unit: "",
    coordinates: null,
    official: {},
    needsPinConfirmation:false,
};
export function restoreSmartLocation(value) {
    if (!value || typeof value !== "object") {
        return { ...emptySmartLocation };
    }
    const data = value;
    const point = data.coordinates;
    let coordinates = null;
    if (point && typeof point === "object") {
        const p = point;
        if (typeof p.lat === "number" &&
            typeof p.lng === "number" &&
            Number.isFinite(p.lat) &&
            Number.isFinite(p.lng) &&
            p.lat >= -90 &&
            p.lat <= 90 &&
            p.lng >= -180 &&
            p.lng <= 180) {
            coordinates = { lat: p.lat, lng: p.lng };
        }
    }
    return {
        city: typeof data.city === "string" ? data.city : "",
        area: typeof data.area === "string" && data.area.trim() ? data.area : (typeof data.official?.area?.name === "string" ? data.official.area.name : ""),
        address: typeof data.address === "string" ? data.address : "",
        unit: typeof data.unit === "string" ? data.unit : "",
        coordinates,
        needsPinConfirmation:data.needsPinConfirmation===true,
        official: data.official && typeof data.official === "object" ? data.official : {},
    };
}
const inputStyle = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-[#09243E] outline-none focus:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground";
export default function SmartLocationStep({ value, onChange }) {
    const [matching,setMatching]=useState(false),[matchMessage,setMatchMessage]=useState("");
    const [locating,setLocating]=useState(false);
    const [preview,setPreview]=useState(null),[accuracy,setAccuracy]=useState(null),[search,setSearch]=useState(""),[results,setResults]=useState([]),[searching,setSearching]=useState(false);
    const current=useRef(value); current.current=value;
    const task=useRef({id:0,controller:null});
    const official=value.official||{};
    function cancelLookup(){
      task.current.controller?.abort();
      task.current={id:task.current.id+1,controller:null};
      setMatching(false);setLocating(false);setSearching(false);
    }
    function begin(){
      cancelLookup(); const controller=new AbortController();
      const id=task.current.id; task.current={id,controller};
      return {id,controller};
    }
    function active(t){return task.current.id===t.id&&!t.controller.signal.aborted;}
    function commit(next){current.current=next;onChange(next);}
    // Restore legacy drafts by matching their existing city/area once on mount.
    useEffect(()=>{
      const v=current.current;
      if(!v.official?.city&&v.city.trim()){
        const t=begin();setMatching(true);
        matchReverseAddress(Api,{country:v.official?.country?.name||"Pakistan",state:v.official?.state?.name||"",city:v.city,cities:[v.city],area:v.area},t.controller.signal).then(result=>{
          if(!active(t))return;
          const {areaLookupError,...matched}=result;
          commit({...current.current,official:{...matched,area:null},city:matched.city?.name||v.city,area:v.area||v.official?.area?.name||""});
          setMatchMessage(matched.city?(areaLookupError||"Saved location matched."): "Confirm the location using the official lists.");
        }).catch(()=>{if(active(t))setMatchMessage("Location could not be matched automatically. Select from the official lists.");}).finally(()=>{if(active(t))setMatching(false);});
      }
      return()=>{task.current.controller?.abort();task.current={id:task.current.id+1,controller:null};};
    },[]);
    function pick(key,row){
      cancelLookup();setMatchMessage("");
      const v=current.current,o=v.official||{},next={...o,[key]:row};
      if(key==="country"){next.state=null;next.city=null;next.area=null;}
      if(key==="state"){next.city=null;next.area=null;}
      if(key==="city")next.area=null;
      const changedHierarchy=["country","state","city"].includes(key)&&o[key]?.id&&String(o[key].id)!==String(row?.id);
      if(changedHierarchy){setPreview(null);setAccuracy(null);}
      commit({...v,official:next,...(changedHierarchy?{coordinates:null}:{}),...(key==="city"?{city:row?.name||"",...(o.city&&String(o.city.id)!==String(row?.id)?{area:""}:{})}:key==="area"?{area:row?.name||v.area}:key==="country"||key==="state"?{city:"",area:""}:{})});
    }
    function update(patch){
      cancelLookup();if(!current.current.needsPinConfirmation)setMatchMessage("");
      const v=current.current;
      commit({...v,...patch,...(Object.hasOwn(patch,"area")?{official:{...(v.official||{}),area:null}}:{})});
    }
    async function lookupPoint(point,t=begin(),deviceAccuracy=null){
      if(!validPoint(point)||!active(t))return;
      const provisional=deviceAccuracy!==null&&!mayAutofill({point,accuracy:deviceAccuracy});
      const streetEligible=canSuggestStreet(deviceAccuracy);
      setLocating(false);setMatching(true);setPreview(provisional?{point,accuracy:deviceAccuracy}:null);setAccuracy(deviceAccuracy);setResults([]);
      // A moderate device fix can suggest a street without silently saving its pin.
      commit({...current.current,coordinates:provisional?null:point,official:{},needsPinConfirmation:provisional});
      setMatchMessage("Finding the nearest mapped address…");
      try{
        const r=await fetch("/api/short-stay/location-reverse",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(approximatePoint(point)),signal:t.controller.signal});
        const data=await r.json();
        if(!r.ok)throw Error(data.error||"Address lookup unavailable.");
        const result=parseReverseAddress(data);
        if(!active(t))return;
        commit(applyEstimatedAddress(current.current,result,{},deviceAccuracy));
        const official=await matchReverseAddress(Api,result,t.controller.signal);
        if(!active(t))return;
        commit(applyEstimatedAddress(current.current,result,official,deviceAccuracy));
        const status=!streetEligible?"Approximate region suggested. Street and area were not overwritten because the device accuracy is too low.":official.city?"Suggested address filled. Verify street, area and house number.":"Suggested address filled. Select any missing official country, province or city.";
        setMatchMessage(status+(provisional?(streetEligible?" Confirm this location if the map pin is correct, or click the actual property.":" Click the actual property on the map or use the manual address option."):""));
      }catch(e){if(active(t))setMatchMessage((e.message||"Address lookup unavailable.")+(provisional?" Estimated pin is not saved. Check the map or enter the address manually.":" Pin saved; verify existing address details and select official locations manually."));}
      finally{if(active(t))setMatching(false);}
    }
    async function useCurrentLocation(){
      if(typeof navigator==="undefined"||!navigator.geolocation){setMatchMessage("Location access is unavailable. Search the area or enter the address manually.");return;}
      if(!window.isSecureContext){setMatchMessage("Current location requires HTTPS or localhost. Search the area or enter the address manually.");return;}
      const t=begin();setLocating(true);setPreview(null);setAccuracy(null);setResults([]);
      setMatchMessage("Checking the best available device location…");
      try{
        const best=await getBestDevicePosition(navigator.geolocation,{signal:t.controller.signal,onSample:sample=>{
          if(active(t)){setAccuracy(sample.accuracy);setMatchMessage("Reported accuracy: ±"+Math.round(sample.accuracy)+" m. Checking for a better position…");}
        }});
        if(!active(t))return;
        setLocating(false);setAccuracy(best.accuracy);
        await lookupPoint(best.point,t,best.accuracy);
      }catch(e){if(active(t)){setLocating(false);setAccuracy(null);setMatchMessage(e.message||"Device location unavailable. Search the area instead.");}}
    }
    async function searchArea(){
      const q=search.trim();
      if(q.length<3||searching)return;
      const t=begin();setSearching(true);setResults([]);setPreview(null);setAccuracy(null);
      const city=current.current.official?.city?.name||"";
      const query=city&&!q.toLowerCase().includes(city.toLowerCase())?q+", "+city:q;
      setMatchMessage("Searching public locations…");
      try{
        const r=await fetch("/api/short-stay/location-reverse",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"search",query}),signal:t.controller.signal});
        const data=await r.json();if(!r.ok)throw Error(data.error||"Location search unavailable.");
        if(!active(t))return;
        const list=Array.isArray(data.items)?data.items.filter(x=>validPoint(x)&&typeof x.label==="string"):[];
        setResults(list);
        setMatchMessage(list.length?"Choose a result to center the map. Then click the actual property location.":"No matching area found. Try the society name and city.");
      }catch(e){if(active(t))setMatchMessage(e.message||"Location search unavailable.");}
      finally{if(active(t))setSearching(false);}
    }
    function chooseArea(item){
      cancelLookup();setResults([]);setAccuracy(null);setPreview({point:{lat:item.lat,lng:item.lng}});
      commit({...current.current,coordinates:null,needsPinConfirmation:true});
      setMatchMessage("Map centered on "+item.label+". Click your actual property on the map to fill the address.");
    }
    function confirmEstimate(){
      if(matching||locating)return;
      const next=confirmEstimatedPin(current.current,preview);
      if(!next)return;
      cancelLookup();setPreview(null);
      commit(next);
      setMatchMessage("Map pin confirmed. Check the suggested street and enter your actual house or unit number.");
    }
    function manualAddress(){
      cancelLookup();setPreview(null);setAccuracy(null);setResults([]);
      commit({...current.current,coordinates:null,needsPinConfirmation:false});
      setMatchMessage("Enter and confirm the address manually. No map coordinates will be submitted.");
    }
    const hasRequiredDetails = !value.needsPinConfirmation && value.city.trim().length >= 2 &&
        !!official.country?.id && !!official.state?.id && !!official.city?.id &&
        value.address.trim().length >= 5;
    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#09243E] md:text-3xl dark:text-foreground">
          Where is your place located?
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">
          Find your accommodation on the map or enter the
          address manually. You can edit any automatically filled detail.
        </p>
      </div>

      <section id="stay-location-map" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div className="mb-4 flex items-center gap-2">
          <MapPin className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/>
          <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">
            Find your location
          </h2>
        </div>

        <button type="button" disabled={locating||matching} onClick={useCurrentLocation} className="mb-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#09243E] px-4 py-3 text-sm font-bold text-white disabled:opacity-50 sm:w-auto">
          <LocateFixed className="size-5"/>{locating?"Finding your location…":"Use my current location"}
        </button>
        <p className="mb-3 text-xs text-slate-600 dark:text-muted-foreground">Use this at the property, or click the map to place the pin. An approximate position is sent to the address lookup (OpenStreetMap); your exact pin stays in your draft and is submitted privately with your listing.</p>
        <div className="mb-3 flex flex-col gap-2 sm:flex-row">
          <input className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm dark:bg-card" value={search} maxLength={100} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();void searchArea();}}} placeholder="Search public area or society, city" aria-label="Search public area or society"/>
          <button type="button" disabled={searching||search.trim().length<3} onClick={()=>void searchArea()} className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-50"><Search className="size-4"/>{searching?"Searching…":"Search area"}</button>
        </div>
        {results.length>0&&<ul className="mb-3 max-h-48 overflow-y-auto rounded-xl border p-1">{results.map((item,i)=><li key={item.label+i}><button type="button" onClick={()=>chooseArea(item)} className="block w-full rounded-lg p-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-muted">{item.label}</button></li>)}</ul>}
        <SmartLocationMap position={value.coordinates} preview={preview} accuracy={locating?null:accuracy} onSelect={point=>void lookupPoint(point)}/>
        {accuracy!==null&&<p className="mt-2 text-xs font-semibold">Device-reported accuracy: ±{Math.round(accuracy)} m{accuracy>75?" (estimated — verify the map pin).":""}</p>}
        {value.needsPinConfirmation&&<div role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">The approximate position is not saved as the property pin. {preview&&Number.isFinite(preview.accuracy)&&canSuggestStreet(preview.accuracy)&&<button type="button" disabled={matching||locating} onClick={confirmEstimate} className="mr-2 my-1 inline-flex rounded-lg bg-[#09243E] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Confirm this location</button>} Click the actual property on the map, or <button type="button" onClick={manualAddress} className="font-semibold underline">use manual address instead</button>.</div>}
        <p className="mt-2 text-xs text-slate-600 dark:text-muted-foreground">Click the map to set your exact property pin. Search only public area names, not private addresses. Address suggestions: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors</a>.</p>
        {matching&&<p role="status" className="mt-2 text-sm">Looking up address and official locations…</p>}
        {matchMessage&&<p role="status" className="mt-2 text-sm">{matchMessage}</p>}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div>
          <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">
            Confirm your property address
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            The map suggests a nearby street or area, not a verified house number.
            Please check the address before continuing.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <OfficialPicker kind="countries" label="Country *" active value={official.country} onPick={v=>pick("country",v)} initialSearch="Pakistan"/>
          <OfficialPicker key={"state-"+(official.country?.id||"")} kind="states" label="Province / State *" active={!!official.country} parent={official.country?.id} value={official.state} onPick={v=>pick("state",v)}/>
          <OfficialPicker key={"city-"+(official.state?.id||"")} kind="cities" label="City *" active={!!official.state} parent={official.state?.id} value={official.city} onPick={v=>pick("city",v)} initialSearch={value.city}/>
          <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
            Area / society name (optional)
            <input value={value.area||""} maxLength={100} onChange={e=>update({area:e.target.value})} placeholder="Enter area, society or neighbourhood" className={inputStyle}/>
          </label>
          <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
            Floor / apartment / unit
            <input value={value.unit} maxLength={100} onChange={(event) => update({ unit: event.target.value })} placeholder="Flat 501, 5th floor..." className={inputStyle}/>
          </label>
        </div>

        <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
          Complete street address *
          <textarea id="stay-location-address" rows={3} value={value.address} maxLength={300} onChange={(event) => update({ address: event.target.value })} placeholder="House number, street, block, building..." className={inputStyle}/>
        </label>

        {value.coordinates && (<div className="rounded-xl bg-[#FFF8E8] p-3 text-xs text-[#09243E] dark:bg-[#302719] dark:text-foreground">
            <p className="font-semibold">Selected map coordinates</p>
            <p className="mt-1">
              {value.coordinates.lat.toFixed(6)},
              {" "}
              {value.coordinates.lng.toFixed(6)}
            </p>
            <button type="button" className="mt-2 text-xs font-semibold underline" onClick={manualAddress}>Remove pin</button>
          </div>)}

        <div role="status" className={`flex items-center gap-2 rounded-xl p-3 text-sm ${hasRequiredDetails
            ? "bg-green-50 text-green-800 dark:bg-[#163427] dark:text-[#86EFAC]"
            : "bg-amber-50 text-amber-800 dark:bg-[#302719] dark:text-[#F1CC79]"}`}>
          <CheckCircle2 className="size-4 shrink-0"/>
          {hasRequiredDetails
            ? "Required address fields completed. Your details are saved automatically."
            : value.needsPinConfirmation ? "Confirm the map pin or use the manual address option." : "Select country, province, city and enter street address."}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-border dark:bg-background dark:text-foreground">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
        <div>
          <p className="text-sm font-bold text-[#09243E] dark:text-foreground">
            Your exact address must stay private
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-muted-foreground">
            The public guest listing displays only an approximate
            area. Precise address access will be controlled by the
            authenticated Laravel booking system.
          </p>
        </div>
      </section>
    </div>);
}
