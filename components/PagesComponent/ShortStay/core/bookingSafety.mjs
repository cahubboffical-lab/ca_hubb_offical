import {validChatId,validReference} from "./laravelStayChat.mjs";
const same=(a,b)=>String(a)===String(b);
const marker="Booking conversation: ";
const reservedLine=/^\s*Booking conversation:/im;
export const validBookingContext=(row,uid,role)=>Boolean(
  validReference(row?.reference)&&validChatId(row?.stay_id)&&validChatId(row?.unit_id)&&
  validChatId(row?.guest_id)&&validChatId(row?.host_id)&&!same(row.guest_id,row.host_id)&&
  validChatId(uid)&&(role==="host"?same(row.host_id,uid):role==="guest"&&same(row.guest_id,uid))
);
const date=value=>typeof value==="string"&&value.trim()?Date.parse(value):NaN;
export function bookingActions(row,role,uid,now=Date.now()){
  if(!validBookingContext(row,uid,role))return [];
  const start=date(row.check_in_at),end=date(row.check_out_at);
  const pending=row.status==="awaiting_owner"&&date(row.host_response_due_at)>now;
  const held=row.status==="held"&&date(row.hold_expires_at)>now;
  const future=start>now&&end>start;
  if(role==="host"){
    if(pending)return row.host_approval_confirms===true&&future?["accept","reject"]:["reject"];
    if(held)return row.host_approval_confirms===true&&future?["confirm"]:[];
    if(row.status==="confirmed"&&start<=now&&now<end)return ["check_in"];
    if(["checked_in","overstay"].includes(row.status))return ["check_out"];
    return [];
  }
  if(pending||held||(row.status==="confirmed"&&future&&row.can_cancel_unpaid_confirmation===true))return ["cancel"];
  return [];
}
export function taggedMessage(body,reference){
  const text=String(body??"").trim();
  if(!text||reservedLine.test(text))throw Error("Enter your own message without a booking conversation reference.");
  if(reference&&!validReference(reference))throw Error("Booking reference could not be verified.");
  const value=reference?text+"\n\n"+marker+reference:text;
  if(value.length>2000)throw Error("Message is too long for this booking.");
  return value;
}
export function taggedReference(message){
  const parts=String(message??"").trim().split(/\r?\n/);
  const last=parts.pop()||"";
  const ref=last.startsWith(marker)?last.slice(marker.length).trim():"";
  const body=parts.join("\n").trim();
  return validReference(ref)&&body&&!reservedLine.test(body)?ref:"";
}
export function cancellationIntent(reference,checked){
  return checked===true&&validReference(reference)?reference:"";
}
export function activeRequestRows(rows,now=Date.now()){
 return rows.filter(row=>(row.status==="awaiting_owner"&&date(row.host_response_due_at)>now)||(row.status==="held"&&date(row.hold_expires_at)>now));
}

// The property catalogue is optional; never match an unrelated property or unit.
export function bookingPresentation(row,property){
 const matching=validChatId(row?.stay_id)&&same(property?.id,row.stay_id)?property:null;
 const unit=Array.isArray(matching?.units)?matching.units.find(u=>same(u.id,row.unit_id)):null;
 const fmt=value=>{const time=date(value);return Number.isFinite(time)?new Intl.DateTimeFormat("en-PK",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Karachi"}).format(time):"Not available";};
 const count=value=>value!=null&&String(value).trim()!==""&&Number.isInteger(Number(value))&&Number(value)>=0?Number(value):null;
 const guests=[["adult",row?.adults],["child",row?.children],["infant",row?.infants],["pet",row?.pets]].map(([label,value])=>[label,count(value)]).filter(([,n])=>n!==null);
 const guestText=guests.length?guests.map(([label,n])=>n+" "+(n===1?label:label==="child"?"children":label+"s")).join(" · "):"Not available";
 const amount=row?.total_amount;
 const currency=typeof row?.currency==="string"&&/^[A-Z]{3}$/.test(row.currency)?row.currency:"";
 const total=amount!=null&&String(amount).trim()!==""&&Number.isFinite(Number(amount))&&Number(amount)>=0&&currency?currency+" "+Number(amount).toLocaleString("en-PK",{maximumFractionDigits:2}):"Not available";
 return {title:typeof matching?.title==="string"&&matching.title.trim()?matching.title:validChatId(row?.stay_id)?"Property #"+row.stay_id:"Property unavailable",
 unit:typeof unit?.name==="string"&&unit.name.trim()?unit.name:validChatId(row?.unit_id)?"Unit #"+row.unit_id:"Not available",
 checkIn:fmt(row?.check_in_at),checkOut:fmt(row?.check_out_at),guests:guestText,total,
 plan:typeof row?.plan_type==="string"&&row.plan_type.trim()?row.plan_type.replaceAll("_"," "):"Not available"};
}
