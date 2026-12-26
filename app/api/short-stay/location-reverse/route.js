export const runtime="nodejs";
export const dynamic="force-dynamic";
// Interactive lookups only; reverse points are rounded, and searches are public area names.
const cache=new Map();let lastStarted=0,inFlight=false;
const respond=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Cache-Control":"no-store","Content-Type":"application/json"}});
const geocodeKeys=["country","country_code","state","region","state_district","city","town","municipality","village","city_district","county","subdistrict","district","suburb","neighbourhood","quarter","residential","road","pedestrian","footway","path"];
export async function POST(request){
 try{
  const origin=request.headers.get("origin");
  if(origin&&origin!==new URL(request.url).origin && origin!==process.env.NEXT_PUBLIC_WEB_URL?.replace(/\/$/,""))return respond({error:"Origin not allowed."},403);
  const body=await request.json();
  const search=body?.mode==="search";
  let key,params;
  if(search){
   const q=typeof body.query==="string"?body.query.trim().replace(/\s+/g," "):"";
   if(q.length<3||q.length>120)return respond({error:"Enter a public neighbourhood, society or city name."},400);
   key="search:"+q.toLowerCase();params={q,format:"jsonv2",limit:"5",countrycodes:"pk","accept-language":"en"};
  }else{
   const lat=body?.lat,lng=body?.lng;
   if(typeof lat!=="number"||typeof lng!=="number"||!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return respond({error:"Invalid location."},400);
   key="reverse:"+lat.toFixed(3)+","+lng.toFixed(3);
   params={format:"jsonv2",lat:lat.toFixed(3),lon:lng.toFixed(3),zoom:"17",addressdetails:"1","accept-language":"en"};
  }
  const hit=cache.get(key);
  if(hit&&Date.now()-hit.at<86400000)return respond(hit.data);
  if(inFlight||Date.now()-lastStarted<1100)return respond({error:"Location lookup is busy. Please try again in a moment."},429);
  inFlight=true;lastStarted=Date.now();
  try{
   const endpoint=process.env.SHORT_STAY_REVERSE_GEOCODER_URL||"https://nominatim.openstreetmap.org/reverse";
   const url=new URL(endpoint);
   if(search){
    if(process.env.SHORT_STAY_SEARCH_GEOCODER_URL){const custom=new URL(process.env.SHORT_STAY_SEARCH_GEOCODER_URL);url.href=custom.href;}
    else if(/\/reverse\/?$/.test(url.pathname))url.pathname=url.pathname.replace(/\/reverse\/?$/,"/search");
    else throw Error("Search geocoder not configured.");
   }
   if(url.protocol!=="https:")throw Error("Invalid geocoder configuration.");
   Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
   const upstream=await fetch(url,{headers:{"User-Agent":"CAHUBB-ShortStay/1.0 (https://cahubb.com)","Accept":"application/json"},signal:AbortSignal.timeout(8000),cache:"no-store"});
   if(!upstream.ok)return respond({error:"Address lookup is temporarily unavailable."},503);
   const raw=await upstream.json();let data;
   if(search){
    if(!Array.isArray(raw))return respond({error:"Map search unavailable."},503);
    const items=raw.slice(0,5).filter(x=>typeof x?.display_name==="string"&&x.display_name.trim()&&x.lat!=null&&x.lon!=null&&String(x.lat).trim()&&String(x.lon).trim()&&Number.isFinite(Number(x.lat))&&Number.isFinite(Number(x.lon))&&Math.abs(Number(x.lat))<=90&&Math.abs(Number(x.lon))<=180).map(x=>({label:x.display_name.slice(0,220),lat:Number(x.lat),lng:Number(x.lon)}));
    data={items};
   }else{
    if(!raw.address||typeof raw.address!=="object")return respond({error:"No mapped address found."},404);
    data={address:Object.fromEntries(geocodeKeys.filter(k=>typeof raw.address[k]==="string").map(k=>[k,raw.address[k].slice(0,200)]))};
   }
   if(cache.size>=500)cache.delete(cache.keys().next().value);
   cache.set(key,{at:Date.now(),data});return respond(data);
  }finally{inFlight=false;}
 }catch{return respond({error:"Unable to look up the location. Enter your address manually."},503);}
}
