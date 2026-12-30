import {allowed,checkStayAccess,denial,requiredCode} from "./staySubscription.mjs";
// CA HUBB: frontend-only Laravel listing contract; no Firebase, payment or admin writes.
export const TYPES = ["entire", "private", "hostel"];
export const ROOM_TYPES = ["bedroom", "private_room", "shared_room", "dormitory", "living_room"];
export const BED_TYPES = ["single", "double", "queen", "king", "bunk", "sofa", "floor_mattress", "other"];
export const PLANS = ["hourly", "nightly", "24h", "weekly", "monthly"];
export const ROOT = "stays/host/listings";
const requireThat = (ok, message) => { if (!ok) throw new Error(message); };
export const normalize = value => String(value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
const alias = { guesthouse:"guesthouse", entirehome:"house", singleroom:"privateroom", wifi:"wifi", airconditioning:"airconditioning", ac:"airconditioning", swimmingpool:"swimmingpool", pool:"swimmingpool", television:"tv", fridge:"refrigerator", freeparking:"parking" };
export const matching = (rows, label) => { const n = normalize(label); return rows.find(row => normalize(row.name) === (alias[n] || n)); };
function integer(value, label, min = 1, max = 1000) {
  const n = Number(value);
  requireThat(String(value ?? "").trim() !== "" && Number.isSafeInteger(n) && n >= min && n <= max, label + " is invalid.");
  return n;
}
function str(value, label, min, max) {
  const s = String(value ?? "").trim();
  requireThat(s.length >= min && s.length <= max, label + " must contain " + min + "-" + max + " characters.");
  return s;
}
function id(value, label) { return integer(value, label, 1, Number.MAX_SAFE_INTEGER); }
const sum = (rows, fn) => rows.reduce((a, b) => a + fn(b), 0);
export const responseData = res => res?.data?.data;
export function errorText(error) {
  const validation = Object.values(error?.response?.data?.errors || {}).flat().filter(x => typeof x === "string").join(" ");
  return validation || (error?.response?.status === 429 ? "CA HUBB rate limit reached; check your saved submission status before retrying." : error?.response?.status === 401 ? "Session expired. Sign in again." : error?.response?.data?.message || error?.message || "Unable to complete the request.");
}
export async function metadata(api, signal) {
  const m = responseData(await api.get("stays/metadata", {signal, headers:{Accept:"application/json"}}));
  requireThat(m && Array.isArray(m.categories) && m.categories.length && Array.isArray(m.amenities) && Array.isArray(m.rental_plans), "Invalid Short Stay metadata.");
  for (const row of [...m.categories, ...m.amenities]) { id(row.id, "Metadata ID"); str(row.name,"Metadata name",1,200); }
  requireThat(m.rental_plans.length > 0 && m.rental_plans.every(p => PLANS.includes(p)), "Unsupported rental plan metadata.");
  return m;
}
export async function locationPage(api, kind, parent, search, page, signal) {
  const param = {countries:null, states:"country_id", cities:"state_id", areas:"city_id"};
  requireThat(Object.hasOwn(param, kind), "Invalid location type.");
  const params = {page:integer(page,"Page",1,100000), ...(search?.trim() ? {search:search.trim()} : {})};
  if (param[kind] && !(kind==="cities" && parent==null && search?.trim())) params[param[kind]] = id(parent,"Parent location");
  const result = responseData(await api.get(kind,{params,signal,headers:{Accept:"application/json"}}));
  requireThat(Array.isArray(result?.data) && Number(result.current_page) === page && Number.isInteger(Number(result.last_page)), "Invalid location response.");
  return {rows:result.data.filter(row => Number.isSafeInteger(Number(row.id)) && Number(row.id)>0 && typeof row.name === "string"), more:page < Number(result.last_page)};
}
// Normalize saved wizard values without inventing database IDs or sleeping inventory.
const trimmed = v => typeof v === "string" ? v.trim() : typeof v?.name === "string" ? v.name.trim() : "";
const truth = v => typeof v === "boolean" ? v : /^(yes|allowed|true)$/i.test(String(v)) ? true : /^(no|not allowed|false)$/i.test(String(v)) ? false : undefined;
const defined = obj => Object.fromEntries(Object.entries(obj).filter(([,v])=>v!==undefined && v!==null && v!==""));
export function smartInitial(p) {
  const r=p.rooms?.rooms||{}, a=p.pricing?.availability||{}, l=p.location||{}, privacy=p.rooms?.privacy||{}, rules=a.rules||{};
  const rates={};
  for(const [key,on] of Object.entries(a.plans||{})) if(on) rates[key==="day24"?"24h":key]=String(a.prices?.[key]??"");
  const total=Number(r.adults||0)+Number(r.children||0)+Number(r.infants||0);
  const f={type:p.accommodationType,categoryLabel:trimmed(p.category),countrySearch:trimmed(l.country)||"Pakistan",stateSearch:trimmed(l.state)||trimmed(l.province),citySearch:trimmed(l.city),areaSearch:trimmed(l.area),areaName:trimmed(l.area),address:trimmed(l.address),addressUnit:trimmed(l.unit),coordinates:l.coordinates??null,
    maxGuests:String(total||""),adults:String(r.adults??""),children:String(r.children??0),infants:String(r.infants??0),bedrooms:String(r.bedrooms??""),beds:String(r.beds??""),bathrooms:String(r.bathrooms??""),
    amenityLabels:Array.isArray(p.rooms?.amenities?.selected)?p.rooms.amenities.selected.map(trimmed).filter(Boolean):[],rates,checkIn:a.checkIn||"",checkOut:a.checkOut||"",
    rules:defined({additional_rules:p.pricing?.additionalRules,smoking_allowed:truth(rules.smoking_allowed??rules.smoking),parties_allowed:truth(rules.parties_allowed??rules.parties),quiet_hours:trimmed(rules.quiet_hours??rules.quietHours)}),
    privacy:defined({private_entrance:truth(privacy.private_entrance??privacy.privateEntrance),shared_spaces:truth(privacy.shared_spaces??privacy.sharedSpaces),host_on_site:truth(privacy.host_on_site??privacy.hostOnSite)}),
    pets:truth(rules.pets_allowed??rules.pets),maxPets:0,rooms:[]};
  return f;
}
export function mapDraftMetadata(f,m) {
  return {categoryId:String(matching(m.categories,f.categoryLabel)?.id||""),amenityIds:[...new Set((f.amenityLabels||[]).map(n=>matching(m.amenities,n)?.id).filter(Boolean).map(String))]};
}
// For single-room private/hostel drafts, propose the saved bed types for owner confirmation.
// Multi-room allocation is not inferred from aggregate totals.
export function suggestedRooms(p,f) {
  if(!["private","hostel"].includes(f.type)||Number(f.bedrooms)!==1)return [];
  const aliases={singlebed:"single",doublebed:"double",queenbed:"queen",kingbed:"king",bunkbed:"bunk",sofabed:"sofa",floormattress:"floor_mattress",mattress:"floor_mattress"};
  const capacities={single:1,double:2,queen:2,king:2,bunk:2,sofa:1,floor_mattress:1};
  const beds=[];
  for(const [key,raw] of Object.entries(p.rooms?.bedTypes||{})){
    const qty=Number(typeof raw==="object"?raw?.quantity??raw?.count:raw);
    if(!qty)continue;
    const kind=aliases[normalize(key)]||BED_TYPES.find(t=>normalize(t)===normalize(key));
    if(!kind||!capacities[kind]||!Number.isSafeInteger(qty)||qty<1||qty>100)return [];
    beds.push({bed_type:kind,quantity:qty,capacity:capacities[kind]});
  }
  if(!beds.length||beds.reduce((n,b)=>n+b.quantity,0)!==Number(f.beds))return [];
  if(beds.reduce((n,b)=>n+b.quantity*b.capacity,0)<Number(f.maxGuests))return [];
  return [{name:p.accommodationType==="hostel"?"Dormitory":"Room 1",room_type:p.accommodationType==="hostel"?"dormitory":"private_room",capacity:Number(f.maxGuests),beds,privacy:{}}];
}
async function collectLocation(api,kind,parent,query,signal){
  const rows=[];
  // A bounded search cannot establish uniqueness when additional pages exist.
  for(let page=1;page<=12;page++){
    const result=await locationPage(api,kind,parent,query,page,signal);
    rows.push(...result.rows);
    if(!result.more)return [...new Map(rows.map(r=>[String(r.id),r])).values()];
  }
  return null;
}
const uniqueName=(rows,name)=>{const found=(rows||[]).filter(r=>normalize(r.name)===normalize(name));return found.length===1?found[0]:null;};
export async function resolveDraftLocation(api,f,signal){
  const country=uniqueName(await collectLocation(api,"countries",null,f.countrySearch||"Pakistan",signal),f.countrySearch||"Pakistan");
  if(!country)return {};
  const states=await collectLocation(api,"states",country.id,f.stateSearch||"",signal);
  let state=f.stateSearch?uniqueName(states,f.stateSearch):null,city=null,area=null;
  // The existing city endpoint accepts an optional state_id. Require exact city name
  // AND the country/state relationship exposed by the actual Laravel city resource.
  if(f.citySearch){
    const candidates=await collectLocation(api,"cities",state?.id??null,f.citySearch,signal);
    const matches=(candidates||[]).filter(c=>normalize(c.name)===normalize(f.citySearch)&&String(c.country_id)===String(country.id)&&(!state||String(c.state_id)===String(state.id)));
    if(matches.length===1){
      const candidate=matches[0], matchedState=(states||[]).find(s=>String(s.id)===String(candidate.state_id));
      if(matchedState){state=matchedState;city=candidate;}
    }
  }
  let areaLookupError="";
  if(city&&f.areaSearch){try{area=uniqueName(await collectLocation(api,"areas",city.id,f.areaSearch,signal),f.areaSearch);}catch(e){if(signal?.aborted)throw e;areaLookupError="Area lookup unavailable. Saved area name retained; optional area can be selected manually.";}}
  return {country,state,city,area,...(areaLookupError?{areaLookupError}:{})};
}
export function submissionIssues({owner,ready=true,agreed=true,meta,fields,photosReady=true,roomConfirmed=true,unsupported=[],acceptUnsupported=false}){
  const issues=[];
  if(!owner)issues.push("Sign in to your CA HUBB host account.");
  if(!ready)issues.push("Complete the Smart Stay readiness checks in the earlier steps.");
  if(!meta)issues.push("Wait for official categories and rental plans, or retry metadata.");
  if(!fields.country?.id)issues.push("Select your country.");
  if(!fields.state?.id)issues.push("Select your province or state.");
  if(!fields.city?.id)issues.push("Select your city.");
  if(!fields.categoryId)issues.push("Select a matching official property category.");
  if(meta){try{buildListing(fields,meta);}catch(e){const msg=errorText(e);if(!issues.includes(msg))issues.push(msg);}}
  if(!roomConfirmed)issues.push("Confirm the proposed room and bed allocation.");
  if(!photosReady)issues.push("Select valid real property photos and exactly one cover photo.");
  if(unsupported.length&&!acceptUnsupported)issues.push("Confirm request-only submission without the unsupported settings listed above, or edit Step 7.");
  if(!agreed)issues.push("Confirm that the property details are accurate.");
  return [...new Set(issues)];
}

export function buildListing(fields, meta) {
  const f = fields;
  requireThat(TYPES.includes(f.type), "Select an accommodation type.");
  const categoryId = id(f.categoryId,"Category");
  requireThat(meta.categories.some(x => Number(x.id) === categoryId),"Select an active category.");
  const amenityIds = [...new Set((f.amenityIds || []).map(x => id(x,"Amenity")))];
  requireThat(amenityIds.length <= 200 && amenityIds.every(x => meta.amenities.some(a => Number(a.id) === x)),"Select active amenities.");
  const max = integer(f.maxGuests,"Maximum guests");
  const adults = integer(f.adults,"Adults"), children = integer(f.children,"Children",0), infants = integer(f.infants,"Infants",0);
  requireThat(adults+children+infants <= max,"Adults, children and infants exceed maximum guests.");
  const baths = Number(f.bathrooms);
  requireThat(Number.isFinite(baths) && baths >= .5 && baths <= 500,"Bathrooms must be 0.5–500.");
  const pricing = Object.entries(f.rates || {}).filter(([,v]) => String(v ?? "").trim() !== "").map(([plan, amount]) => {
    requireThat(meta.rental_plans.includes(plan) && /^\d+(\.\d{1,2})?$/.test(String(amount)) && Number(amount)>=1 && Number(amount)<=999999999,"Invalid " + plan + " price.");
    return {plan_type:plan, amount:Number(amount)};
  });
  requireThat(pricing.length >= 1 && pricing.length <= 5,"Add at least one rental plan price.");
  const rooms = (f.rooms || []).map((room, index) => {
    const name = str(room.name,"Room "+(index+1)+" name",1,150);
    requireThat(ROOM_TYPES.includes(room.room_type),"Invalid room type.");
    const capacity = integer(room.capacity,"Room capacity",0);
    requireThat(Array.isArray(room.beds) && room.beds.length && room.beds.length<=100,"Add bed inventory for "+name+".");
    const beds = room.beds.map(b => {
      requireThat(BED_TYPES.includes(b.bed_type),"Invalid bed type.");
      return {bed_type:b.bed_type,quantity:integer(b.quantity,"Bed quantity",1,100),capacity:integer(b.capacity,"Guests per bed",1,4)};
    });
    requireThat(sum(beds,b=>b.quantity*b.capacity)>=capacity,"Not enough sleeping capacity in "+name+".");
    const privacy = {};
    for (const key of ["private_bathroom","lockable","shared"]) if (typeof room.privacy?.[key] === "boolean") privacy[key]=room.privacy[key];
    return {name,room_type:room.room_type,capacity,beds,...(Object.keys(privacy).length?{privacy}:{})};
  });
  requireThat(f.type==="entire" || rooms.length>0,"Add actual rooms and beds for private rooms or hostels.");
  requireThat(new Set(rooms.map(r=>normalize(r.name))).size===rooms.length,"Use distinct room names.");
  const capacity = sum(rooms,r=>r.capacity);
  requireThat(capacity<=max && (f.type==="entire" || capacity===max),"Room capacities must not exceed maximum guests; private/hostel capacities must equal maximum guests.");
  const bedCount = integer(f.beds,"Total beds");
  requireThat(!rooms.length || sum(rooms,r=>sum(r.beds,b=>b.quantity))===bedCount,"Room bed quantities must match total beds.");
  const payload = {title:str(f.title,"Title",5,150),description:str(f.description,"Description",20,10000),
    category_id:categoryId,accommodation_type:f.type,country_id:id(f.country?.id,"Country"),state_id:id(f.state?.id,"State"),city_id:id(f.city?.id,"City"),
    address:str(f.address,"Private address",5,1000),max_guests:max,adults,children,infants,bedrooms:integer(f.bedrooms,"Bedrooms",0,500),beds:bedCount,bathrooms:baths,
    amenity_ids:amenityIds,pricing};
  if(f.coordinates!=null){
    const {lat,lng}=f.coordinates;
    requireThat(typeof lat==="number"&&typeof lng==="number"&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180,"Invalid selected property coordinates.");
    payload.latitude=lat;payload.longitude=lng;
  }
  if(f.area?.id) payload.area_id=id(f.area.id,"Area");
  if(f.area?.name || f.areaName) payload.area_name=str(f.area?.name || f.areaName,"Area name",1,150);
  if(f.addressUnit?.trim()) payload.address_unit=str(f.addressUnit,"Unit number",1,100);
  for(const [key,value] of [["check_in_time",f.checkIn],["check_out_time",f.checkOut]]) if(value){requireThat(/^([01]\d|2[0-3]):[0-5]\d$/.test(value),"Invalid check-in/check-out time.");payload[key]=value;}
  if(f.pets===true || f.pets===false){payload.pets_allowed=f.pets;payload.max_pets=integer(f.maxPets ?? 0,"Maximum pets",0,100);requireThat(f.pets || !payload.max_pets,"Pets must be permitted first.");}
  const rules = {};
  for(const key of ["smoking_allowed","parties_allowed"]) if(typeof f.rules?.[key]==="boolean") rules[key]=f.rules[key];
  if(f.rules?.quiet_hours?.trim()) rules.quiet_hours=str(f.rules.quiet_hours,"Quiet hours",1,150);
  if(f.rules?.additional_rules?.trim()) rules.additional_rules=str(f.rules.additional_rules,"Additional rules",1,3000);
  const privacy={};
  for(const key of ["private_entrance","shared_spaces","host_on_site"]) if(typeof f.privacy?.[key]==="boolean") privacy[key]=f.privacy[key];
  return {payload,rooms, update:{...(Object.keys(rules).length?{house_rules:rules}:{}),...(Object.keys(privacy).length?{privacy}:{})}};
}
export async function validatePhotos(photos, decode = file => createImageBitmap(file)) {
  requireThat(Array.isArray(photos) && photos.length>=1 && photos.length<=50,"Choose 1–50 real property photos.");
  requireThat(photos.filter(p=>p.isCover===true).length===1,"Choose exactly one cover photo.");
  for (const [i,p] of photos.entries()) {
    const f=p.file;
    requireThat(f instanceof Blob && ["image/jpeg","image/png","image/webp"].includes(f.type) && f.size>0 && f.size<=10*1024*1024,"Photo "+(i+1)+" must be JPG, PNG or WebP, up to 10 MB.");
    requireThat(!/^demo-/i.test(f.name || "") && !/illustrative demo graphic/i.test(p.caption || ""),"Replace demo photos with real property photos.");
    str(p.caption,"Photo "+(i+1)+" caption",0,250);
    const b=await decode(f);
    try {requireThat(b.width>=320 && b.height>=240 && b.width<=8000 && b.height<=8000,"Photo "+(i+1)+" must be 320×240 to 8000×8000 pixels.");} finally {b.close?.();}
  }
}
const active = new Set();
const keyFor = (owner,scope) => "cahubb-laravel-listing-v2:"+owner+":"+scope;
export function previousSubmission(storage,owner,scope) { return JSON.parse(storage.getItem(keyFor(owner,scope)) || "null"); }
export async function verifyPrevious({api,storage,owner,scope,currentOwner}) {
  const prior=previousSubmission(storage,owner,scope);
  requireThat(prior?.id,"No known listing reference. Check the host dashboard before attempting another submission.");
  requireThat(String(currentOwner())===String(owner),"Account changed. Sign in to the original account.");
  const listing=responseData(await api.get(ROOT+"/"+id(prior.id,"Listing"),{headers:{Accept:"application/json"}}));
  requireThat(String(currentOwner())===String(owner) && String(listing?.id)===String(prior.id),"Unable to verify the listing.");
  storage.setItem(keyFor(owner,scope),JSON.stringify({...prior,status:listing.status}));
  return listing;
}
export function startDifferentListing(storage,owner,scope) {
  const prior=previousSubmission(storage,owner,scope);
  requireThat(prior && ["pending_review","published","rejected"].includes(prior.status),"Previous submission is unresolved. Check the host dashboard.");
  storage.removeItem(keyFor(owner,scope));
}
export async function submitListing({api,storage,owner,scope,currentOwner,fields,photos,progress=()=>{},decode,pace=()=>new Promise(r=>setTimeout(r,1100)),locks=globalThis.navigator?.locks}) {
  requireThat(owner && String(currentOwner())===String(owner),"Please sign in first.");
  const key=keyFor(owner,scope);
  const run=async()=>{
    requireThat(!active.has(key),"Submission already in progress.");
    active.add(key);
    let record=null, phase="validation";
    const save=(status,extra={})=>storage.setItem(key,JSON.stringify({id:record?.id ?? null,status,...extra}));
    const check=()=>requireThat(String(currentOwner())===String(owner),"Account changed. Submission paused.");
    const request=async(method,path,data)=>{
      check();
      await pace();
      check();
      const config={headers:{Accept:"application/json"}};
      const res=method==="get"?await api.get(path,config):await api[method](path,data,config);
      check();
      return responseData(res);
    };
    try {
      requireThat(!previousSubmission(storage,owner,scope),"A previous submission is recorded. Check its status before starting a different listing.");
      const state=await checkStayAccess(api,owner);
      check();
      if(!allowed(state)) throw Object.assign(new Error(denial(state)),{code:requiredCode,state});
      const meta=await metadata(api);
      const {payload,rooms,update}=buildListing(fields,meta);
      await validatePhotos(photos,decode);
      // Verify account immediately before the first write; local marker prevents replay after uncertain failures.
      check(); save("creating"); phase="creating"; progress("Creating property draft…");
      record=await request("post",ROOT,payload);
      id(record?.id,"Created listing");
      requireThat(record.status==="draft","Unexpected property status.");
      save("draft"); phase="inventory";
      const base=ROOT+"/"+record.id;
      requireThat(Array.isArray(record.units) && record.units.length===1 && Number(record.units[0].capacity)===payload.max_guests,"Unexpected primary accommodation response.");
      const unit=id(record.units[0].id,"Primary unit");
      if(Object.keys(update).length) await request("patch",base,update);
      const roomIds=new Map();
      for(const [i,room] of rooms.entries()){
        progress("Saving room "+(i+1)+" of "+rooms.length+"…");
        const saved=await request("post",base+"/units/"+unit+"/rooms",room);
        roomIds.set(normalize(room.name),id(saved?.id,"Created room"));
      }
      phase="images"; let coverId=null;
      // Keep the tour order; the backend temporarily assigns its first image as cover,
      // then the explicitly selected cover supersedes it.
      for(const [i,p] of photos.entries()){
        progress("Uploading photo "+(i+1)+" of "+photos.length+"…");
        const form=new FormData();
        form.append("image",p.file,p.file.name||"property-photo.jpg");
        form.append("caption",String(p.caption??"").trim());
        form.append("is_cover",p.isCover?"1":"0");
        const roomId=roomIds.get(normalize(p.room));
        if(roomId) form.append("room_id",String(roomId));
        const saved=await request("post",base+"/images",form);
        const imageId=id(saved?.id,"Uploaded image");
        if(p.isCover){requireThat([true,1,"1"].includes(saved.is_cover),"Selected cover was not confirmed.");coverId=imageId;}
      }
      requireThat(coverId,"Cover not uploaded.");
      phase="submitting"; save("submitting"); progress("Submitting for admin review…");
      const sent=await request("post",base+"/submit");
      requireThat(String(sent?.id)===String(record.id) && sent?.status==="pending_review","Submission response did not confirm pending review.");
      phase="verifying"; save("verifying");
      const verified=await request("get",base);
      requireThat(String(verified?.id)===String(record.id) && verified?.status==="pending_review","Unable to verify pending_review. Check the host dashboard.");
      save("pending_review"); progress("Pending admin review.");
      globalThis.caPixel?.send("ShortStayPosted",{},"stay-post:"+record.id);
      return String(record.id);
    } catch(error) {
      // A rejected create (422) is transactional. Other write failures can be ambiguous.
      if(phase==="creating" && !record && error?.response?.status===422) storage.removeItem(key);
      if(error?.code===requiredCode) throw error;
      if(error?.response?.data?.code===requiredCode) {
        const state=error.response.data.status || "none";
        throw Object.assign(new Error(denial(state)+(record?.id?" Check draft "+record.id+" in your host dashboard.":"")),{code:requiredCode,state});
      }
      if(phase==="validation") throw new Error(errorText(error));
      throw new Error(errorText(error)+(record?.id?" Listing reference: "+record.id+".":"")+" Check the host dashboard before retrying; no automatic duplicate submission.");
    } finally {active.delete(key);}
  };
  if(locks?.request) return locks.request(key,{ifAvailable:true},lock=>{requireThat(lock,"Submission already open in another tab.");return run();});
  return run();
}
