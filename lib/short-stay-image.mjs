// Read-only compatibility layer for published Laravel Short Stay photos.
const prefix=Uint8Array.of(13,10,32,32,32,32);
const maxBytes=10*1024*1024+prefix.length;
const signatures={
 "image/jpeg":[255,216,255],
 "image/png":[137,80,78,71,13,10,26,10],
 "image/webp":[82,73,70,70],
};
const starts=(data,signature,offset=0)=>data.length>=signature.length+offset&&signature.every((value,index)=>data[offset+index]===value);
export function normalizeStayImage(data,mime){
 const signature=signatures[mime];
 if(!signature)throw Error("Unsupported image type");
 // Strip only the exact six-byte prefix observed in the live Laravel response.
 const result=starts(data,prefix)?data.subarray(prefix.length):data;
 if(!starts(result,signature)||(mime==="image/webp"&&!starts(result,[87,69,66,80],8)))throw Error("Invalid image signature");
 return result;
}
const errorResponse=status=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
async function readBounded(response){
 const length=Number(response.headers.get("content-length"));
 if(length>maxBytes||!response.body)throw Error("Invalid image length");
 const reader=response.body.getReader();
 const chunks=[];let size=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.length;
   if(size>maxBytes){await reader.cancel();throw Error("Image exceeds limit");}
   chunks.push(value);
  }
 }finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 return bytes;
}
export async function serveStayImage({stayId,imageId},fetcher=fetch,origin=process.env.NEXT_PUBLIC_API_URL){
 if(!/^[1-9]\d{0,18}$/.test(String(stayId))||!/^[1-9]\d{0,18}$/.test(String(imageId)))return errorResponse(400);
 // Only the existing CA HUBB public photo API. No arbitrary URLs, redirects,
 // credentials, cookies, or unpublished/host media endpoints.
 try{
  if(new URL(origin).origin!=="https://admin.cahubb.com")return errorResponse(503);
  const url=new URL("/api/stays/listings/"+stayId+"/images/"+imageId,origin);
  const upstream=await fetcher(url,{method:"GET",headers:{Accept:"image/jpeg, image/png, image/webp"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
  if(upstream.status===404)return errorResponse(404);
  if(!upstream.ok)return errorResponse(502);
  const mime=(upstream.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
  if(!Object.hasOwn(signatures,mime))return errorResponse(502);
  const bytes=normalizeStayImage(await readBounded(upstream),mime);
  return new Response(bytes,{headers:{"Content-Type":mime,"Content-Length":String(bytes.length),"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
 }catch{return errorResponse(502);}
}
