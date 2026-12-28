import { buildListing, matching, normalize, smartInitial } from "./laravelListingSubmission.mjs";
export const bedCapacities={King:2,Queen:2,Double:2,Single:1,Bunk:2,"Sofa bed":1};
const bedKeys={King:"king",Queen:"queen",Double:"double",Single:"single",Bunk:"bunk","Sofa bed":"sofa"};
export function categoryFor(type,key,meta){
 const name=type==="private"?"Private Room":type==="hostel"?(key==="hostel-dorm"?"Shared Room":"Hostel"):({house:"House",apartment:"Apartment",guesthouse:"Guest House",farmhouse:"Farmhouse",villa:"Villa",hotel:"Hotel"})[key];
 return name&&meta?matching(meta.categories,name):null;
}
export function selectedCategory(type,key,meta,explicit){
 const inferred=categoryFor(type,key,meta);
 if(inferred)return inferred;
 return meta?.categories.find(c=>String(c.id)===String(explicit))||null;
}
export const roomCount=(type,r)=>type==="entire"?0:Math.max(1,Number(r.bedrooms)||1);
export function roomInventory(type,details){
 if(type==="entire"&&(Number(details.rooms.bedrooms)!==1||!Object.values(details.bedTypes||{}).some(q=>q>0)))return [];
 const r=details.rooms,n=type==="entire"?1:roomCount(type,r),max=Number(r.adults)+Number(r.children)+Number(r.infants);
 const rows=n===1?[{capacity:max,counts:details.bedTypes}]:details.inventory||[];
 return rows.map((row,i)=>({name:"Bedroom "+(i+1),room_type:type==="hostel"?"dormitory":type==="entire"?"bedroom":"private_room",capacity:row.capacity,beds:Object.entries(row.counts||{}).filter(([k,q])=>bedKeys[k]&&Number(q)>0).map(([k,q])=>({bed_type:bedKeys[k],quantity:Number(q),capacity:bedCapacities[k]})),privacy:{...(details.privacy.bathroom?{private_bathroom:details.privacy.bathroom!=="Shared bathroom"}:{}),...(details.privacy.bedroomLock?{lockable:details.privacy.bedroomLock==="Yes, private lock"}:{}),shared:type==="hostel"}}));
}
export function inventoryIssue(type,d){
 const r=d.rooms, max=Number(r.adults)+Number(r.children)+Number(r.infants);
 const assigned=Object.values(d.bedTypes).reduce((a,b)=>a+Number(b),0);
 const sleeping=Object.entries(d.bedTypes).reduce((a,[k,v])=>a+(bedCapacities[k]||0)*Number(v),0);
 if(type==="entire"&&!assigned)return null;
 if(assigned!==Number(r.beds))return {field:"stay-bed-types",message:"Assign a bed type to each of your "+r.beds+" beds."};
 if(sleeping<max)return {field:"stay-bed-types",message:"Your selected beds sleep "+sleeping+" guests, but you entered "+max+". Add suitable beds or reduce the actual guest count."};
 if(type==="entire")return null;
 const rows=roomInventory(type,d),n=roomCount(type,r);
 if(rows.length!==n||rows.some(row=>!Number.isSafeInteger(Number(row.capacity))||Number(row.capacity)<1||!row.beds.length||row.beds.reduce((s,b)=>s+b.quantity*b.capacity,0)<Number(row.capacity)))return {field:"stay-room-inventory",message:"Allocate beds and sufficient guest capacity to each of the "+n+" rooms."};
 if(rows.reduce((s,row)=>s+Number(row.capacity),0)!==max)return {field:"stay-room-inventory",message:"Room guest capacities must add up to "+max+" guests."};
 for(const [k,q] of Object.entries(d.bedTypes))if(rows.reduce((s,row)=>s+row.beds.filter(b=>b.bed_type===bedKeys[k]).reduce((a,b)=>a+b.quantity,0),0)!==Number(q))return {field:"stay-room-inventory",message:"Room allocations must match the selected "+k+" bed total."};
 for(const k of Object.keys(bedKeys))if(!d.bedTypes[k]&&rows.some(row=>row.beds.some(b=>b.bed_type===bedKeys[k])))return {field:"stay-room-inventory",message:"Allocate only the selected bed types."};
 return null;
}
export function pricingIssue(pricing,meta){
 const a=pricing.availability, plans=Object.keys(a.plans).filter(k=>a.plans[k]);
 if(!plans.length)return {field:"stay-plans",message:"Select at least one rental plan."};
 for(const k of plans){const v=String(a.prices[k]??"");if(!meta?.rental_plans.includes(k==="day24"?"24h":k))return {field:"stay-plans",message:"Deselect the unsupported "+k+" plan."};if(!/^\d+(\.\d{1,2})?$/.test(v)||Number(v)<1||Number(v)>999999999)return {field:"price-"+k,message:"Enter a supported positive "+k+" rate (up to PKR 999,999,999)."};}
 if(a.bookingMode!=="request")return {field:"stay-booking-mode",message:"Choose Request to Book. Instant booking is not supported."};
 if(a.blockedDates?.length||a.allowSameDay===false||a.allowFuture===false||["cleaningFee","extraGuestFee","refundableDeposit"].some(k=>Number(pricing[k]||0)!==0))return {field:"stay-supported-settings",message:"Review unsupported booking restrictions or additional fees, and choose the supported settings before proceeding."};
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.checkIn||""))return {field:"check-in",message:"Select a valid check-in time."};
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.checkOut||""))return {field:"check-out",message:"Select a valid check-out time."};
 return null;
}
export function useSupportedSettings(p){return {...p,localOnlyPrevious:{availability:{...p.availability},cleaningFee:p.cleaningFee,extraGuestFee:p.extraGuestFee,refundableDeposit:p.refundableDeposit},availability:{...p.availability,bookingMode:"request",blockedDates:[],allowSameDay:true,allowFuture:true},cleaningFee:"",extraGuestFee:"",refundableDeposit:""};}
export function wizardFields({type,category,categoryId,location,rooms,copy,pricing,meta}){
 const f=smartInitial({accommodationType:type,category,location,rooms,pricing,listingCopy:copy});
 const official=selectedCategory(type,category,meta,categoryId), o=location.official||{};
 const r=rooms.rooms, p=rooms.privacy;
 return {...f,title:copy.title,description:copy.description,categoryId:String(official?.id||""),country:o.country,state:o.state,city:o.city,area:null,areaName:location.area,
  amenityIds:[...new Set(rooms.amenities.selected.map(n=>matching(meta?.amenities||[],n)?.id).filter(Boolean).map(String))],rooms:roomInventory(type,rooms),
  pets:r.petsAllowed,maxPets:r.petsAllowed?r.maxPets:0,privacy:{...f.privacy,...(p.entrance?{private_entrance:p.entrance==="Private entrance"}:{}),...(p.occupants?{host_on_site:p.occupants==="Host only"||p.occupants==="Host and family"}:{})}};
}
export function locationIssue(l){if(l.needsPinConfirmation)return {field:"stay-location-map",message:"Click your actual property on the map or choose use manual address instead."};const o=l.official||{};for(const [k,label] of [["country","Country"],["state","Province / State"],["city","City"]])if(!o[k]?.id)return {field:"stay-location-"+k,message:"Select "+label+" from CA HUBB's official locations."};if((o.state.country_id!=null&&String(o.state.country_id)!==String(o.country.id))||(o.city.state_id!=null&&String(o.city.state_id)!==String(o.state.id))||(o.city.country_id!=null&&String(o.city.country_id)!==String(o.country.id)))return {field:"stay-location-city",message:"Select a city within the selected province and country."};if(normalize(o.city.name)!==normalize(l.city))return {field:"stay-location-city",message:"Confirm your city from the official list."};if(l.address.trim().length<5)return {field:"stay-location-address",message:"Enter the complete street address (at least 5 characters)."};return null;}
export function finalPayloadIssue(input){try{buildListing(wizardFields(input),input.meta);return null;}catch(e){return {field:"stay-review",message:e.message};}}
