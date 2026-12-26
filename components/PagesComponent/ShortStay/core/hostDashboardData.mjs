// Read-only dashboard model. The Laravel endpoint scopes records to the authenticated host.
const identity=(section,row)=>section==="hostListings"?row?.id:row?.reference;
export async function readHostPages(read,section,{signal,limit=5}={}){
 if(!["hostListings","hostReservations"].includes(section)||!Number.isSafeInteger(limit)||limit<1||limit>100)throw Error("Invalid dashboard query.");
 const seen=new Map();let page=1,total=null;
 for(let i=0;i<limit&&page!==null;i++){
  if(signal?.aborted)throw Error("Cancelled");
  const result=await read(section,{page,signal});
  if(signal?.aborted)throw Error("Cancelled");
  if(!Array.isArray(result?.rows))throw Error("Invalid records");
  for(const row of result.rows){const key=identity(section,row);if(key==null||String(key).trim()==="")throw Error("Invalid record identifier");seen.set(String(key),row);}
  if(Number.isSafeInteger(result.total)&&result.total>=0)total=result.total;
  const next=result.next??null;
  if(next!==null&&(!Number.isSafeInteger(next)||next<=page))throw Error("Invalid pagination");
  page=next;
 }
 return {rows:[...seen.values()],next:page,total};
}
export const publishedRows=rows=>rows.filter(r=>r.status==="published");
export const openRows=rows=>rows.filter(r=>r.status==="awaiting_owner");
export function countLabel(result,filter=null){
 if(result.loading||result.error)return "—";
 if(!filter&&result.total!==null&&result.total!==undefined)return String(result.total);
 const n=filter?filter(result.rows).length:result.rows.length;
 return String(n)+(result.next!==null?"+":"");
}
export function propertyStatus(status){
 return ({
 draft:["Draft","Saved in the backend; not yet submitted for approval."],
 pending_review:["Pending review","Awaiting administrator approval."],
 published:["Published","Approved and visible in the public catalogue."],
 rejected:["Rejected","Review the administrator feedback."],
 approved:["Approved","Approved; publication status has not been confirmed."],
 suspended:["Suspended","Not currently published."],
 archived:["Archived","Not currently published."],
 })[status]||[String(status||"Unknown").replaceAll("_"," "),"Current status from Laravel."];
}
export function listingRates(row){
 return (Array.isArray(row.units)?row.units:[]).flatMap(u=>(Array.isArray(u.pricing)?u.pricing:[]).filter(p=>p.amount!==null&&p.amount!==undefined&&String(p.amount).trim()!==""&&Number.isFinite(Number(p.amount))&&Number(p.amount)>0).map(p=>({unit:String(u.name||""),plan:String(p.plan_type||""),amount:Number(p.amount)})));
}
