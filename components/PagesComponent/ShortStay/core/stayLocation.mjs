import {resolveDraftLocation,normalize} from "./laravelListingSubmission.mjs";
export function validPoint(p){return typeof p?.lat==="number"&&typeof p?.lng==="number"&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180;}
export function approximatePoint(p){if(!validPoint(p))throw Error("Invalid map location.");return {lat:Number(p.lat.toFixed(3)),lng:Number(p.lng.toFixed(3))};}
const clean=(v,n=100)=>typeof v==="string"?v.trim().slice(0,n):"";
const distinct=arr=>[...new Map(arr.filter(Boolean).map(v=>[normalize(v),v])).values()];
// Pakistan cantonment names may be separate OSM administrative labels even when
// the marketplace uses the enclosing city's official record.
function cantonmentCity(name){
 const value=clean(name);
 const match=value.match(/^(.+?)\s+(?:cantt\.?|cantonment)(?:\s+(?:tehsil|district|board|area))?$/i);
 return match?clean(match[1]):"";
}
function cityCandidates(r){
 const names=distinct([...(r.cities||[]),r.city].map(v=>clean(v)));
 if(normalize(r.country)!=="pakistan"||!clean(r.state))return names;
 return distinct(names.flatMap(name=>[name,cantonmentCity(name)]));
}
export function parseReverseAddress(raw){
 const a=raw?.address;
 if(!a||typeof a!=="object"||Array.isArray(a))throw Error("No mapped address was found.");
 const country=clean(a.country_code).toLowerCase()==="pk"?"Pakistan":clean(a.country);
 if(!country)throw Error("Country was not identified.");
 const state=clean(a.state||a.region||a.state_district);
 const cantonment=normalize(country)==="pakistan"&&state?[a.city_district,a.county,a.subdistrict,a.district].map(v=>clean(v)).find(v=>cantonmentCity(v)):"";
 const cities=distinct([a.city,a.town,a.municipality,cantonment,a.village].map(v=>clean(v)));
 const city=cities[0]||clean(a.city_district||a.county);
 const locality=clean(a.neighbourhood||a.quarter||a.residential||a.village);
 const suburb=clean(a.suburb);
 const area=distinct([locality,suburb]).join(", ").slice(0,100)||clean(a.city_district);
 const street=clean(a.road||a.pedestrian||a.footway||a.path,160);
 // Never auto-fill a house number from approximate reverse geocoding.
 const address=distinct([street,area,city,state,country]).join(", ").slice(0,300);
 return {country,city,cities,state,area,address};
}
export async function matchReverseAddress(api,r,signal){
 if(!r?.country)throw Error("Country is unavailable.");
 // Try exact city names and explicitly derived cantonment city-name aliases.
 let partial={};
 for(const city of cityCandidates({...r,city:(r.cities||[]).length?r.city:""}).slice(0,10)){
  if(signal?.aborted)throw Error("Lookup cancelled.");
  const args={countrySearch:r.country,stateSearch:r.state,citySearch:city,areaSearch:""};
  const matched=await resolveDraftLocation(api,args,signal);
  if(matched.city)return {...matched,area:null};
  if(matched.country)partial=matched;
  // Fall back to country-wide exact city lookup for provider/DB province naming differences.
  if(r.state&&!matched.state){const retry=await resolveDraftLocation(api,{...args,stateSearch:""},signal);if(retry.city)return {...retry,area:null};if(retry.country&&!partial.country)partial=retry;}
 }
 if(!partial.country)partial=await resolveDraftLocation(api,{countrySearch:r.country,stateSearch:r.state,citySearch:"",areaSearch:""},signal);
 return {...partial,area:null};
}
export function applyReverseAddress(value,result,official){
 const {areaLookupError,...location}=official||{};
 return {...value,official:{...location,area:null},city:location.city?.name||result.city||"",area:result.area||"",address:result.address||"",unit:value.unit||""};
}

// Geolocation reports an estimated horizontal accuracy, not proof of a property address.
export const MAX_AUTOFILL_ACCURACY=75;
export const MAX_STREET_SUGGESTION_ACCURACY=500;
export function canSuggestStreet(accuracy){
 return accuracy===null||(Number.isFinite(accuracy)&&accuracy>=0&&accuracy<=MAX_STREET_SUGGESTION_ACCURACY);
}
export function applyEstimatedAddress(value,result,official,accuracy){
 const next=applyReverseAddress(value,result,official);
 // A coarse fix can still suggest administrative fields, not the property street.
 return canSuggestStreet(accuracy)?next:{...next,area:value.area||"",address:value.address||""};
}
export function confirmEstimatedPin(value,preview){
 if(!value.needsPinConfirmation||!validPoint(preview?.point)||!Number.isFinite(preview?.accuracy)||!canSuggestStreet(preview.accuracy))return null;
 return {...value,coordinates:preview.point,needsPinConfirmation:false};
}
export function deviceSample(position,now=Date.now()){
 const c=position?.coords,p={lat:c?.latitude,lng:c?.longitude},accuracy=c?.accuracy;
 if(!validPoint(p)||typeof accuracy!=="number"||!Number.isFinite(accuracy)||accuracy<0)return null;
 if(!Number.isFinite(position.timestamp)||position.timestamp<now-15000||position.timestamp>now+5000)return null;
 return {point:p,accuracy};
}
export function mayAutofill(sample){return !!sample&&validPoint(sample.point)&&Number.isFinite(sample.accuracy)&&sample.accuracy>=0&&sample.accuracy<=MAX_AUTOFILL_ACCURACY;}
export function getBestDevicePosition(geolocation,{signal,waitMs=15000,onSample=()=>{},now=Date.now}={}){
 return new Promise((resolve,reject)=>{
  let watchId=null,done=false,best=null,timer=null;
  const cleanup=()=>{if(timer!==null)clearTimeout(timer);if(watchId!==null){try{geolocation.clearWatch(watchId);}catch{}}signal?.removeEventListener("abort",abort);};
  function finish(value,error){if(done)return;done=true;cleanup();error?reject(error):resolve(value);}
  function abort(){finish(null,new Error("Location request cancelled."));}
  if(signal?.aborted){abort();return;}
  signal?.addEventListener("abort",abort,{once:true});
  timer=setTimeout(()=>best?finish(best):finish(null,new Error("No fresh device location was available. Search the area or select your property on the map.")),waitMs);
  function success(position){
   if(done)return;
   const sample=deviceSample(position,now());
   if(!sample)return;
   if(!best||sample.accuracy<best.accuracy){best=sample;onSample(best);}
   if(best.accuracy<=30)finish(best);
  }
  function failure(err){if(done)return;if(err?.code===1)finish(null,new Error("Location permission denied. Allow access in browser settings or search the area."));}
  try{watchId=geolocation.watchPosition(success,failure,{enableHighAccuracy:true,maximumAge:0,timeout:waitMs});if(done&&watchId!==null)geolocation.clearWatch(watchId);}
  catch(e){finish(null,new Error("Device location is unavailable. Search the area or select your property on the map."));}
 });
}
