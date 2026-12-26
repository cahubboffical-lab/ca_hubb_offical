const root="stays";
export const validChatId=x=>/^[1-9]\d*$/.test(String(x))&&Number.isSafeInteger(Number(x));
export const validReference=x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(x));
function id(x){if(!validChatId(x))throw Error("Invalid message participant or property.");return String(x)}
function pageValue(page){if(!Number.isSafeInteger(page)||page<1)throw Error("Invalid page.");return page}
function pageResponse(body,page){if(!Array.isArray(body?.data))throw Error("Invalid messages response.");return {rows:body.data,next:body.next_page_url?page+1:null};}
export function chatHref({stayId,guestId,reference}={}){
 if(!validChatId(stayId)||!validChatId(guestId))return "/property/short-stay/messages";
 const q=new URLSearchParams({stay:String(stayId),guest:String(guestId)});
 if(validReference(reference))q.set("booking",reference);
 return "/property/short-stay/messages?"+q.toString();
}
export function rememberBookingChat(storage,uid,reference,stayId){
 if(!validChatId(uid)||!validReference(reference)||!validChatId(stayId))return;
 try{storage.setItem("cahubb-stay-chat-v1:"+uid+":"+reference,String(stayId));}catch{}
}
export function savedBookingChat(storage,uid,reference){
 if(!validChatId(uid)||!validReference(reference))return null;
 try{const value=storage.getItem("cahubb-stay-chat-v1:"+uid+":"+reference);return validChatId(value)?value:null;}catch{return null;}
}
export function threadKey(row){return id(row.stay_id)+":"+id(row.guest_id)}
export function ownedThread(row,uid){return validChatId(uid)&&validChatId(row?.stay_id)&&validChatId(row?.guest_id)&&validChatId(row?.host_id)&&[String(row.guest_id),String(row.host_id)].includes(String(uid))&&String(row.host_id)!==String(row.guest_id);}
export function mergeMessages(old,incoming){const m=new Map();for(const row of [...old,...incoming]){if(!validChatId(row?.id)||typeof row.message!=="string")throw Error("Invalid message.");m.set(String(row.id),row);}return [...m.values()].sort((a,b)=>Number(a.id)-Number(b.id));}
export function bookingMessage(stay,booking){
 if(!validChatId(stay?.id)||!validReference(booking?.reference)||!Array.isArray(stay.units)||!stay.units.some(u=>String(u.id)===String(booking.unit_id)))throw Error("Booking does not match this property.");
 const date=s=>{const d=new Date(s);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat("en-PK",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Karachi"}).format(d)+" PKT":"Not available";};
 const lines=["Hello, I would like to discuss my Short Stay booking.","Property: "+String(stay.title||"Short Stay"),"Booking reference: "+booking.reference,"Check-in: "+date(booking.check_in_at),"Check-out: "+date(booking.check_out_at),"Guests: "+Number(booking.adults||0)+" adults, "+Number(booking.children||0)+" children, "+Number(booking.infants||0)+" infants","Rental plan: "+String(booking.plan_type||"").replace("24h","24 hours"),"Quoted total: "+String(booking.currency||"")+" "+String(booking.total_amount??""),"Please confirm availability and let me know the arrangements."];
 if(Number(booking.pets)>0)lines.splice(6,0,"Pets: "+Number(booking.pets));
 return lines.join("\n").slice(0,2000);
}
export function createStayChatApi(api){
 const path=(stay,guest)=>root+"/listings/"+id(stay)+"/messages/"+id(guest);
 return {
  inbox:async({page=1,signal}={})=>pageResponse((await api.get(root+"/messages",{params:{page:pageValue(page)},signal})).data,page),
  messages:async(stay,guest,{page=1,signal}={})=>pageResponse((await api.get(path(stay,guest),{params:{page:pageValue(page)},signal})).data,page),
  send:async(stay,guest,message)=>{const value=String(message??"").trim();if(!value||value.length>2000)throw Error("Enter a message from 1 to 2000 characters.");const r=(await api.post(path(stay,guest),{message:value})).data;if(!validChatId(r?.id)||String(r.stay_id)!==String(stay)||String(r.guest_id)!==String(guest)||typeof r.message!=="string")throw Error("Message response not verified. Refresh the conversation before retrying.");return r;},
  markRead:async(stay,guest,throughId)=>{const r=(await api.post(path(stay,guest)+"/read",{through_id:Number(id(throughId))})).data;if(r?.ok!==true)throw Error("Read receipt not verified.");return r;},
  property:async(stay,signal)=>{const r=(await api.get(root+"/listings/"+id(stay),{signal})).data?.data;if(String(r?.id)!==String(stay))throw Error("Property unavailable.");return r;},
  booking:async(reference,signal)=>{if(!validReference(reference))throw Error("Invalid booking reference.");const r=(await api.get(root+"/reservations/"+reference,{signal})).data?.data;if(r?.reference!==reference)throw Error("Reservation unavailable.");return r;}
 };
}
