import {bookingActions,validBookingContext} from "./bookingSafety.mjs";
const plans=["hourly","nightly","24h","weekly","monthly"];
export const planKey=p=>p==="day24"?"24h":p;
export const validId=id=>/^[1-9]\d*$/.test(String(id));
const uuid=s=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const idPart=id=>{if(!validId(id))throw Error("Invalid property or unit ID.");return String(id)};
const refPart=s=>{if(!uuid(s))throw Error("Invalid reservation reference.");return s};
const text=x=>typeof x==="string"?x:"";
const integer=x=>Number.isSafeInteger(Number(x))&&Number(x)>=0?Number(x):0;
const money=x=>x!=null&&String(x).trim()!==""&&Number.isFinite(Number(x))&&Number(x)>0?Number(x):null;
export function imageUrl(origin,id,imageId){return validId(imageId)?"/api/short-stay/image/"+idPart(id)+"/"+idPart(imageId):"/cahubb-short-stay/no-photo.svg"}
export function mapCatalog(row,detail,origin){
 if(!validId(row?.id)||String(row.id)!==String(detail?.id)||!row.published_at)throw Error("Invalid public listing.");
 const rates=(detail.units||[]).flatMap(u=>(u.pricing||[]).filter(p=>plans.includes(planKey(p.plan_type))&&p.currency==="PKR"&&money(p.amount)!==null).map(p=>({plan:planKey(p.plan_type),amount:money(p.amount)})));
 const plan=rates.some(r=>r.plan==="nightly")?"nightly":plans.find(p=>rates.some(r=>r.plan===p));
 const price=plan?Math.min(...rates.filter(r=>r.plan===plan).map(r=>r.amount)):null;
 const images=(detail.images||[]).filter(i=>validId(i.id)).sort((a,b)=>Number(b.is_cover)-Number(a.is_cover)).map(i=>imageUrl(origin,row.id,i.id));
 const image=imageUrl(origin,row.id,row.cover_image_id);
 return {id:String(row.id),title:text(row.title),city:text(row.city),area:text(row.area),category:text(row.category),accommodation:row.accommodation_type,image,images:images.length?images:[image],bedrooms:integer(row.bedrooms),bathrooms:integer(row.bathrooms),beds:integer(row.beds),guests:integer(row.max_guests),price,pricePlan:plan,amenities:(row.amenities||[]).map(a=>typeof a==="string"?a:a?.name).filter(a=>typeof a==="string"),description:text(detail.description),highlights:[],plans:[...new Set(rates.map(r=>r.plan==="24h"?"day24":r.plan))],petFriendly:row.pets_allowed===true,privateBathroom:null,bookingMode:"request",cancellation:text(detail.cancellation_policy),isDemo:false};
}
export const priceLabel=s=>s.price==null?"View rates":"PKR "+s.price.toLocaleString("en-PK");
export const planLabel=s=>s.price==null?"":({hourly:"/ hour",nightly:"/ night","24h":"/ 24 hours",weekly:"/ week",monthly:"/ month"})[s.pricePlan]||"";
export async function readCatalogPage(api,origin,{cursor,signal}={}){
 const page=cursor?Number(cursor):1;
 if(!Number.isSafeInteger(page)||page<1)throw Error("Invalid page.");
 const res=await api.get("stays/listings",{params:{page,per_page:12},signal});
 const body=res.data;if(!Array.isArray(body?.data)||body.data.length>12)throw Error("Invalid catalogue.");
 const items=[];
 for(let i=0;i<body.data.length;i+=4){
  if(signal?.aborted)throw Error("Cancelled");
  const batch=await Promise.all(body.data.slice(i,i+4).map(async row=>{
   try { const d=await api.get("stays/listings/"+idPart(row.id),{signal});return mapCatalog(row,d.data.data,origin); }
   catch(e){if(e.response?.status===404)return null;throw e;}
  }));items.push(...batch.filter(Boolean));
 }
 return {items,nextCursor:body.links?.next?String(page+1):null};
}
// Legacy callers must never use a status-only decision to authorize a write.
export function reservationActions(role,status,hostApprovalConfirms=false,canCancelUnpaid=false){
 if(role==="host")return ({awaiting_owner:["accept","reject"],held:hostApprovalConfirms===true?["confirm"]:[],confirmed:["check_in"],checked_in:["check_out"],overstay:["check_out"]})[status]||[];
 return role==="guest"&&(["awaiting_owner","held"].includes(status)||(status==="confirmed"&&canCancelUnpaid===true))?["cancel"]:[];
}
export function reservePayload(selection,key){
 const x=typeof selection==="string"?JSON.parse(selection):selection;
 if(!validId(x.unit_id)||!plans.includes(planKey(x.plan_type))||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x.check_in)||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(x.check_out)||x.check_out<=x.check_in||!Number.isInteger(x.adults)||x.adults<1||!/^[-\w]{16,100}$/.test(key))throw Error("Invalid reservation selection.");
 return {unit_id:Number(x.unit_id),plan_type:planKey(x.plan_type),check_in:x.check_in,check_out:x.check_out,adults:x.adults,children:x.children||0,infants:x.infants||0,pets:x.pets||0,idempotency_key:key};
}
export function createLifecycle(api){
 const apiCalls=stayOperations(api);
 const track=(...args)=>{try{globalThis.caPixel?.send(...args)}catch{}};
 return {
  ...apiCalls,
  async submit(id){
   const row=await apiCalls.submit(id);
   track("ShortStayPosted",{},"stay-post:"+id);
   return row;
  },
  async reserve(...args){
   const r=await apiCalls.reserve(...args);
   track(r.status==="confirmed"?"BookingConfirmed":"BookingRequested",{role:"guest"},"request:"+r.reference);
   return r;
  },
  async transition(...args){
   const r=await apiCalls.transition(...args);
   if(["approve","confirm"].includes(args[2])&&r.status==="confirmed")
    track("BookingConfirmed",{role:"host"},"confirmed:"+r.reference);
   return r;
  }
 };
}
function stayOperations(api){
 const base=id=>"stays/host/listings/"+idPart(id);
 const unwrap=r=>{if(!r.data?.data)throw Error("Invalid API response.");return r.data.data};
 return {
  hostDetail:async id=>unwrap(await api.get(base(id))),
  updateDraft:async(id,fields)=>{const {title,description,check_in_time,check_out_time}=fields;return unwrap(await api.patch(base(id),{title,description,check_in_time,check_out_time}));},
  updateUnit:async(id,unit,name,capacity)=>unwrap(await api.patch(base(id)+"/units/"+idPart(unit),{name,capacity})),
  createUnit:async(id,payload)=>unwrap(await api.post(base(id)+"/units",payload)),
  createRoom:async(id,unit,payload)=>unwrap(await api.post(base(id)+"/units/"+idPart(unit)+"/rooms",payload)),
  upload:async(id,form)=>unwrap(await api.post(base(id)+"/images",form)),
  setCover:async(id,image)=>api.patch(base(id)+"/images/"+idPart(image)+"/cover"),
  submit:async id=>{await api.post(base(id)+"/submit");const row=unwrap(await api.get(base(id)));if(row.status!=="pending_review")throw Error("Submission not verified. Refresh the dashboard.");return row;},
  reserve:async(id,selection,key)=>{const r=unwrap(await api.post("stays/listings/"+idPart(id)+"/reservations",reservePayload(selection,key)));if(!uuid(r.reference)||!r.status)throw Error("Reservation not verified. Check My requests before retrying.");return r;},
  transition:async(row,role,action,{uid,cancelIntent,signal}={})=>{
   if(!validBookingContext(row,uid,role))throw Error("Booking ownership could not be verified.");
   if(action==="cancel"&&cancelIntent!==row.reference)throw Error("Explicit cancellation confirmation required.");
   const reference=refPart(row.reference), path="stays/reservations/"+reference;
   const fresh=unwrap(await api.get(path,{signal}));
   if(fresh.reference!==reference||fresh.status!==row.status||!validBookingContext(fresh,uid,role)||
      ["stay_id","unit_id","host_id","guest_id"].some(k=>String(fresh[k])!==String(row[k]))||
      !bookingActions(fresh,role,uid).includes(action))throw Error("Booking status or eligibility changed. Refresh before continuing.");
   // Chat is optional. The fresh reservation and server capability authorize confirmation.
   // Laravel still performs the authoritative inventory and expiry checks.
   const apiAction=["accept","confirm"].includes(action)?"approve":action;
   const payload=action==="confirm"?{reason:"Host confirmed after chat"}:{};
   const updated=unwrap(await api.post(path+"/"+apiAction,payload));
   const expected={accept:"held",confirm:"confirmed",reject:"rejected",cancel:"cancelled",check_in:"checked_in",check_out:"completed"}[action];
   if(updated.reference!==reference||updated.status!==expected)throw Error("Expected status not verified. Refresh the reservation before retrying.");
   return updated;
  },
  favorite:async(id,saved)=>saved?api.put("stays/listings/"+idPart(id)+"/favorite"):api.delete("stays/listings/"+idPart(id)+"/favorite"),
  favorites:async(page=1,signal)=>{const r=await api.get("stays/guest/favorites",{params:{page},signal});if(!Array.isArray(r.data?.data))throw Error("Invalid favorites.");return {rows:r.data.data,next:r.data.next_page_url?page+1:null};},
  review:async(row,rating,comment)=>{if(row.status!=="completed"||!Number.isInteger(rating)||rating<1||rating>5||String(comment).length>3000)throw Error("Invalid review.");const saved=unwrap(await api.post("stays/reservations/"+refPart(row.reference)+"/review",{rating,comment}));globalThis.caPixel?.send("ReviewSubmitted",{},"review:"+row.reference);return saved;}
 };
}
