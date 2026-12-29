const root="stays";
export const validChatId=x=>/^[1-9]\d*$/.test(String(x))&&Number.isSafeInteger(Number(x));
export const validReference=x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(x));
function id(x){if(!validChatId(x))throw Error("Invalid message participant or property.");return String(x)}
function pageValue(page){if(!Number.isSafeInteger(page)||page<1)throw Error("Invalid page.");return page}
function pageResponse(body,page){if(!Array.isArray(body?.data))throw Error("Invalid messages response.");return {rows:body.data,next:body.next_page_url?page+1:null};}
export const STAY_CHAT_TAB="short-stay";
export const STAY_CHAT_INBOX="/chat?activeTab="+STAY_CHAT_TAB;
export function chatHref({stayId,guestId,reference}={}){
 if(!validChatId(stayId)||!validChatId(guestId))return STAY_CHAT_INBOX;
 const q=new URLSearchParams({activeTab:STAY_CHAT_TAB,stay:String(stayId),guest:String(guestId)});
 if(validReference(reference))q.set("booking",reference);
 return "/chat?"+q.toString();
}
export function stayChatParams(query){
 const read=k=>typeof query?.get==="function"?query.get(k):query?.[k];
 const stay=read("stay"),guest=read("guest"),booking=read("booking");
 if(typeof stay!=="string"||typeof guest!=="string"||!validChatId(stay)||!validChatId(guest))return {stayId:"",guestId:"",reference:""};
 return {stayId:stay,guestId:guest,reference:typeof booking==="string"&&validReference(booking)?booking:""};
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
 const lines=["Hello, I would like to discuss my Short Stay booking.","Property: "+String(stay.title||"Short Stay").replace(/[\r\n]+/g," "),"Booking reference: "+booking.reference,"Accommodation: "+String(stay.units.find(u=>String(u.id)===String(booking.unit_id))?.name||"Requested unit").replace(/[\r\n]+/g," "),"Check-in: "+date(booking.check_in_at),"Check-out: "+date(booking.check_out_at),"Guests: "+Number(booking.adults||0)+" adults, "+Number(booking.children||0)+" children, "+Number(booking.infants||0)+" infants","Rental plan: "+String(booking.plan_type||"").replace("24h","24 hours"),"Quoted total: "+String(booking.currency||"")+" "+String(booking.total_amount??""),"Please confirm availability and let me know the arrangements."];
 if(Number(booking.pets)>0)lines.splice(lines.length-1,0,"Pets: "+Number(booking.pets));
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

// A booking is referenced inside an ordinary authenticated message. Read-only navigation
// never sends a message. The reservation button or Share booking details explicitly opts in.
export function messageBookingReference(message){
 const line=String(message??"").split(/\r?\n/).find(l=>l.startsWith("Booking reference: "));
 const ref=line?.slice("Booking reference: ".length).trim();
 return validReference(ref)?ref:"";
}
export function bookingMatches(stay,booking,guestId){
 return validChatId(stay?.id)&&validReference(booking?.reference)&&
  (!booking.stay_id||String(booking.stay_id)===String(stay.id))&&
  (!booking.guest_id||String(booking.guest_id)===String(guestId))&&
  Array.isArray(stay.units)&&stay.units.some(u=>String(u.id)===String(booking.unit_id));
}
export function bookingCard(stay,booking,guestId){
 if(!bookingMatches(stay,booking,guestId))throw Error("Booking does not match this property or guest.");
 const unit=stay.units.find(u=>String(u.id)===String(booking.unit_id));
 return {reference:booking.reference,title:stay.title||"Short Stay",unit:unit.name||"",status:booking.status||"",checkIn:booking.check_in_at,checkOut:booking.check_out_at,adults:booking.adults,children:booking.children,infants:booking.infants,pets:booking.pets,plan:booking.plan_type,currency:booking.currency,total:booking.total_amount};
}
export function coverId(stay){
 const images=Array.isArray(stay?.images)?stay.images:[];
 return images.find(i=>i.is_cover===true&&validChatId(i.id))?.id||images.find(i=>validChatId(i.id))?.id||null;
}
export async function shareBookingOnce(api,{stayId,guestId,uid,reference,storage}){
 if(!validChatId(stayId)||!validChatId(guestId)||String(uid)!==String(guestId)||!validReference(reference))throw Error("Only the booking guest can share booking details.");
 const stay=await api.property(stayId), booking=await api.booking(reference);
 if(booking.reference!==reference||!bookingMatches(stay,booking,guestId))throw Error("Booking does not match this property or guest.");
 const message=bookingMessage(stay,booking), key="cahubb-stay-booking-message-v2:"+uid+":"+reference;
 // The existing API has no message idempotency key. Reconcile server history first.
 // Never retry a POST automatically if it could have committed.
 let page=1;
 for(let n=0;n<10;n++){
  const result=await api.messages(stayId,guestId,{page});
  const found=result.rows.find(r=>ownedThread(r,uid)&&String(r.stay_id)===String(stayId)&&String(r.guest_id)===String(guestId)&&String(r.sender_id)===String(uid)&&messageBookingReference(r.message)===reference);
  if(found){try{storage?.setItem(key,"sent");}catch{} return {row:found,existing:true};}
  if(!result.next)break;
  if(n===9)throw Error("Older messages must be checked before sharing this booking.");
  page=result.next;
 }
 if(!storage)throw Error("Booking saved. Open chat and send the details manually.");
 let previous;
 try{previous=storage.getItem(key);}catch{throw Error("Booking saved. Open chat and send the details manually.");}
 if(previous)throw Error("Details may already have been sent. Refresh the conversation before sending manually.");
 try{storage.setItem(key,"pending");}catch{throw Error("Booking saved. Open chat and send the details manually.");}
 const row=await api.send(stayId,guestId,message);
 if(!ownedThread(row,uid)||String(row.sender_id)!==String(uid)||messageBookingReference(row.message)!==reference)throw Error("Message response not verified. Check the conversation.");
 try{storage.setItem(key,"sent");}catch{}
 return {row,existing:false};
}
