"use client";
import Link from "next/link";
import {useState,useRef,useEffect,useId} from "react";
import Api from "@/api/AxiosInterceptors";
import {useAuthUser} from "./useAuthUser";
import {chatHref,rememberBookingChat,savedBookingChat,createStayChatApi,shareBookingOnce} from "./laravelStayChat.mjs";
import {createLifecycle} from "./laravelStayLifecycle.mjs";
import {bookingActions,validBookingContext,cancellationIntent,bookingPresentation} from "./bookingSafety.mjs";
const api=createLifecycle(Api);
const chatApi=createStayChatApi(Api);
const button="rounded-xl border bg-white px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:bg-card";
const field="block w-full rounded-lg border p-2 text-sm dark:bg-card";
const errorText=e=>Object.values(e?.response?.data?.errors||{}).flat().join(" ")||e?.response?.data?.message||e?.message||"Request failed.";
function useAction(){
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");const lock=useRef(false);
 async function run(fn){if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn();}catch(e){setError(errorText(e));}finally{lock.current=false;setBusy(false);}}
 return {busy,notice,error,setNotice,run};
}
function Feedback({a}){return <>{a.notice&&<p role="status" className="text-sm text-green-700">{a.notice}</p>}{a.error&&<p role="alert" className="text-sm text-red-700">{a.error}</p>}</>}
export function ReserveFromQuote({stayId,quote}){
 const {user}=useAuthUser();return user?<ReserveAction key={user.uid+":"+stayId+":"+quote.selection} uid={user.uid} stayId={stayId} quote={quote}/>:<Link className="mt-3 block font-bold underline" href="/property/short-stay/sign-in">Sign in to request this stay</Link>;
}
function ReserveAction({uid,stayId,quote}){
 const a=useAction(),[done,setDone]=useState(null),[chatNotice,setChatNotice]=useState("");
 async function reserve(){if(!window.confirm("Send this reservation request and share its property, dates, guest count and quoted total with the property owner in CA HUBB Chat? No payment will be taken."))return;
  await a.run(async()=>{
   const storageKey="cahubb-reservation-v1:"+uid+":"+stayId+":"+quote.selection;
   let key=sessionStorage.getItem(storageKey);if(!key){key=crypto.randomUUID();sessionStorage.setItem(storageKey,key);}
   const result=await api.reserve(stayId,quote.selection,key);setDone(result);try{rememberBookingChat(sessionStorage,uid,result.reference,stayId);}catch{}
   try{const shared=await shareBookingOnce(chatApi,{stayId,guestId:uid,uid,reference:result.reference,storage:sessionStorage});setChatNotice(shared.existing?"Booking details are already in your chat.":"Booking details sent to the property owner.");}catch(e){setChatNotice("Reservation saved. Booking details were not verified as sent. Open the conversation, refresh and share the details there. Do not submit the reservation again.");}
  });
 }
 return <div className="mt-3 space-y-2">{done?<><p role="status">Reservation {done.reference} · {done.status.replaceAll("_"," ")}. No payment taken.</p>{chatNotice&&<p role="status" className="text-sm">{chatNotice}</p>}{a.busy?<p>Sharing booking details…</p>:<div className="flex flex-wrap gap-3"><Link className="rounded-xl bg-[#09243E] px-4 py-2 font-bold text-white" href={chatHref({stayId,guestId:uid,reference:done.reference})}>Chat with property owner</Link><Link className="underline" href="/property/short-stay/requests">View my requests</Link></div>}</>:<button type="button" className={button} disabled={a.busy} onClick={()=>void reserve()}>{a.busy?"Sending…":"Send reservation request"}</button>}<Feedback a={a}/></div>;
}
export function ReservationActions({row,role,onChange,property=null,inConversation=false,onReply}){
 const {user}=useAuthUser();
 return <ReservationActionsForAccount key={String(user?.uid)+":"+row.reference+":"+row.status} row={row} role={role} uid={user?.uid} onChange={onChange} property={property} inConversation={inConversation} onReply={onReply}/>;
}
function ReservationActionsForAccount({row,role,uid,onChange,property,inConversation,onReply}){
 const a=useAction(),[rating,setRating]=useState(5),[comment,setComment]=useState(""),[review,setReview]=useState(null);
 const [savedStay,setSavedStay]=useState(null),[now,setNow]=useState(()=>Date.now());
 const [cancelOpen,setCancelOpen]=useState(false),[cancelChecked,setCancelChecked]=useState(false),[needsRefresh,setNeedsRefresh]=useState(false);
 const keepRef=useRef(null),dialogRef=useRef(null),confirmButton=useRef(null),dialogNo=useRef(null);
 const [confirmOpen,setConfirmOpen]=useState(false);
 const dialogId=useId();
 const summary=bookingPresentation(row,property);
 useEffect(()=>{const dialog=dialogRef.current;if(!dialog)return;if(confirmOpen){if(!dialog.open)dialog.showModal();dialogNo.current?.focus();}else if(dialog.open){dialog.close();confirmButton.current?.focus();}},[confirmOpen]);

 const actions=bookingActions(row,role,uid,now);
 const held=role==="host"&&row.status==="held";
 const valid=validBookingContext(row,uid,role);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),10000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{try{setSavedStay(role==="guest"?savedBookingChat(sessionStorage,uid,row.reference):null);}catch{setSavedStay(null);}},[role,uid,row.reference]);
 useEffect(()=>{if(cancelOpen)keepRef.current?.focus();},[cancelOpen]);
 const messageStay=row.stay_id||savedStay, messageGuest=row.guest_id||(role==="guest"&&savedStay?uid:null);
 const disabled=a.busy||needsRefresh;
 const labels={accept:"Accept request",reject:"Reject request",confirm:"Confirm Booking",cancel:"Cancel booking",check_in:"Check in",check_out:"Check out"};
 async function perform(action){
  if(disabled||!actions.includes(action))return;
  const intent=action==="cancel"?cancellationIntent(row.reference,cancelOpen&&cancelChecked):undefined;
  if(action==="cancel"&&!intent)return;
  if(action==="confirm"&&!confirmOpen)return;
  if(!["cancel","confirm"].includes(action)&&!window.confirm(({accept:"Accept this request and start a temporary hold? Confirm the booking separately when you are ready.",confirm:"Confirm this booking without taking or recording any online payment?",reject:"Reject this booking request?",check_in:"Record guest check-in?",check_out:"Record guest check-out and complete this stay?"})[action]))return;
  await a.run(async()=>{
   setCancelOpen(false);setCancelChecked(false);setConfirmOpen(false);
   try{const result=await api.transition(row,role,action,{uid,cancelIntent:intent});a.setNotice("Status: "+result.status.replaceAll("_"," "));setNeedsRefresh(true);onChange?.();}
   catch(e){setNeedsRefresh(true);throw e;}
  });
 }
 return <div className="mt-3 space-y-3">
  {role==="host"&&!inConversation&&<section aria-label="Booking details" className="rounded-xl border bg-slate-50 p-4 text-sm dark:bg-muted"><h4 className="font-bold text-base">{summary.title}</h4><p className="mt-1 text-xs text-slate-600 dark:text-muted-foreground">{summary.unit} · Guest #{row.guest_id||"—"}</p><dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">{[["Check-in (PKT)",summary.checkIn],["Check-out (PKT)",summary.checkOut],["Guests",summary.guests],["Rental plan",summary.plan]].map(([label,value])=><div key={label}><dt className="text-xs text-slate-500 dark:text-muted-foreground">{label}</dt><dd className="font-semibold capitalize">{value}</dd></div>)}</dl><div className="mt-3 border-t pt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-slate-600 dark:text-muted-foreground">Booking total</span><strong className="text-lg text-[#AC7419]">{summary.total}</strong></div></section>}
  {!valid&&<p className="text-xs text-amber-700">Booking permissions could not be verified. Refresh records before taking action.</p>}
  {held&&<div className="rounded-xl border bg-slate-50 p-3 text-sm dark:bg-muted space-y-2">
   <p className="font-semibold">Request accepted · waiting for confirmation</p>
   <p className="text-xs text-slate-600 dark:text-muted-foreground">Hold expires: {row.hold_expires_at?new Date(row.hold_expires_at).toLocaleString("en-PK",{timeZone:"Asia/Karachi"}):"Unavailable"} (PKT)</p>
   <p className="text-xs text-slate-600 dark:text-muted-foreground">You can confirm the booking directly. Chat is optional for both you and your guest.</p>
   {!actions.includes("confirm")&&<p className="text-xs text-amber-700">The hold is expired or the server does not currently permit confirmation. Refresh records.</p>}
   <div className="flex flex-wrap gap-2">
    {valid&&(inConversation&&typeof onReply==="function"?<button type="button" className="rounded-xl bg-[#09243E] px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={disabled} onClick={onReply}>Reply to guest (optional)</button>:<Link className="rounded-xl bg-[#09243E] px-4 py-2 text-sm font-bold text-white" href={chatHref({stayId:messageStay,guestId:messageGuest,reference:row.reference})}>Reply to guest (optional)</Link>)}
    <button ref={confirmButton} type="button" className="rounded-xl bg-[#09243E] px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={disabled||!actions.includes("confirm")} onClick={()=>setConfirmOpen(true)}>Confirm Booking</button>
   </div>
  </div>}
  <div className="flex flex-wrap gap-2">{actions.filter(action=>action!=="confirm").map(action=><button type="button" key={action} className={button+(action==="cancel"?" text-red-700 border-red-200":action==="accept"?" text-[#09243E]":"")} disabled={disabled||cancelOpen} onClick={()=>{if(action==="cancel"){setCancelChecked(false);setCancelOpen(true);}else void perform(action);}}>{labels[action]}</button>)}</div>
  {role==="host"&&row.status==="awaiting_owner"&&valid&&<p className="text-xs text-slate-600 dark:text-muted-foreground">{actions.includes("accept")?"Accept the request first. This starts a temporary hold, not a confirmed booking.":"Acceptance is not currently available. Refresh records."}</p>}
  {cancelOpen&&actions.includes("cancel")&&<section aria-label="Confirm booking cancellation" className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:bg-card dark:text-foreground">
   <h3 className="font-bold">Cancel this {row.status==="confirmed"?"confirmed booking":"booking request"}?</h3>
   <p>Reservation {row.reference}. Cancelling releases the reserved dates and cannot be automatically undone. No online payment or refund will be processed here.</p>
   <label className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={cancelChecked} disabled={disabled} onChange={e=>setCancelChecked(e.target.checked)}/><span>I understand and intentionally want to cancel this reservation.</span></label>
   <div className="flex flex-wrap gap-2"><button ref={keepRef} type="button" className={button} disabled={a.busy} onClick={()=>{setCancelOpen(false);setCancelChecked(false);}}>Keep booking</button><button type="button" className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white disabled:opacity-50" disabled={disabled||!cancelChecked} onClick={()=>void perform("cancel")}>Yes, cancel booking</button></div>
  </section>}
  {!inConversation&&!(held&&valid)&&<Link className={button+" inline-flex"} href={chatHref({stayId:messageStay,guestId:messageGuest,reference:row.reference})}>{messageStay&&messageGuest?"Open booking conversation":"Short Stay messages"}</Link>}
  {inConversation&&role==="host"&&row.status==="awaiting_owner"&&(typeof onReply==="function"?<button type="button" className={button} disabled={disabled} onClick={onReply}>Reply to guest</button>:<Link className={button+" inline-flex"} href={chatHref({stayId:messageStay,guestId:messageGuest,reference:row.reference})}>Reply to guest</Link>)}
  <dialog ref={dialogRef} aria-labelledby={dialogId} onCancel={e=>{e.preventDefault();setConfirmOpen(false);}} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border bg-white p-5 text-[#09243E] shadow-xl backdrop:bg-black/50 dark:bg-card dark:text-foreground">
   <h3 id={dialogId} className="text-xl font-bold">Are you sure you want to confirm this booking?</h3>
   <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Confirm that you can accommodate the guest. The booking will be confirmed and the dates reserved. No online payment will be taken.</p>
   <div className="mt-4 rounded-xl border p-3 text-sm space-y-2"><p className="font-bold">{summary.title} · {summary.unit}</p><p>Check-in: {summary.checkIn}</p><p>Check-out: {summary.checkOut}</p><p>{summary.guests}</p><p className="font-bold">Total: {summary.total}</p></div>
   <div className="mt-5 flex flex-wrap justify-end gap-2"><button ref={dialogNo} type="button" className={button} onClick={()=>setConfirmOpen(false)}>Not now</button><button type="button" className="rounded-xl bg-[#09243E] px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={!confirmOpen||disabled||!actions.includes("confirm")} onClick={()=>void perform("confirm")}>Yes, confirm booking</button></div>
  </dialog>
  {needsRefresh&&<p className="text-sm">Refresh records to verify the latest status before retrying. <button type="button" className="font-bold underline" onClick={()=>onChange?.()}>Refresh records</button></p>}
  {role==="guest"&&valid&&row.status==="completed"&&(review?<p>Review status: {review.status}</p>:<form className="space-y-2" onSubmit={e=>{e.preventDefault();void a.run(async()=>setReview(await api.review(row,rating,comment)));}}><label>Rating<select className={field} value={rating} onChange={e=>setRating(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><textarea className={field} aria-label="Review comment" maxLength={3000} value={comment} onChange={e=>setComment(e.target.value)}/><button className={button} disabled={a.busy}>Submit review for moderation</button></form>)}
  <Feedback a={a}/>
 </div>;
}
export function HostPropertyManagement({row,onChange}){
 const [opened,setOpened]=useState(false);
 return <div className="mt-4"><button type="button" className={button} onClick={()=>setOpened(v=>!v)}>{opened?"Close property details":row.status==="draft"?"Manage draft":"View property details"}</button>{opened&&<HostDetail key={row.id} id={row.id} onChange={onChange}/>}</div>;
}
function HostDetail({id,onChange}){
 const a=useAction(),[data,setData]=useState(null),[fields,setFields]=useState({}),[file,setFile]=useState(null),[caption,setCaption]=useState(""),[cover,setCover]=useState(false),[uploaded,setUploaded]=useState(null),[unitDrafts,setUnitDrafts]=useState({});
 function apply(row){setData(row);setFields({title:row.title||"",description:row.description||"",check_in_time:row.check_in_time?.slice(0,5)||"",check_out_time:row.check_out_time?.slice(0,5)||""});setUnitDrafts(Object.fromEntries((row.units||[]).map(u=>[u.id,{name:u.name,capacity:u.capacity}])));}
 async function refresh(){apply(await api.hostDetail(id));}
 const draft=data?.status==="draft";
 return <div className="mt-3 space-y-3 rounded-xl border p-3"><button type="button" className={button} disabled={a.busy} onClick={()=>void a.run(refresh)}>{data?"Refresh details":"Load property details"}</button>
 {data&&<><p className="text-sm">Status: {data.status}</p><p className="text-sm">{data.category?.name} · {data.area_name} · {data.accommodation_type}</p>
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();void a.run(async()=>{apply(await api.updateDraft(id,{...fields,check_in_time:fields.check_in_time||null,check_out_time:fields.check_out_time||null}));a.setNotice("Draft details saved.");onChange?.();});}}>
 <label>Title<input className={field} disabled={!draft||a.busy} required minLength={5} maxLength={150} value={fields.title} onChange={e=>setFields({...fields,title:e.target.value})}/></label>
 <label>Description<textarea className={field} disabled={!draft||a.busy} required minLength={20} maxLength={10000} value={fields.description} onChange={e=>setFields({...fields,description:e.target.value})}/></label>
 {["check_in_time","check_out_time"].map(k=><label key={k}>{k.replaceAll("_"," ")}<input className={field} type="time" disabled={!draft||a.busy} value={fields[k]} onChange={e=>setFields({...fields,[k]:e.target.value})}/></label>)}{draft&&<button className={button} disabled={a.busy}>Save draft details</button>}</form>
 <h4 className="font-bold">Accommodation and rates</h4>{(data.units||[]).map(unit=><form key={unit.id} className="space-y-2 rounded-lg border p-2" onSubmit={e=>{e.preventDefault();void a.run(async()=>{const v=unitDrafts[unit.id];await api.updateUnit(id,unit.id,v.name,Number(v.capacity));await refresh();a.setNotice("Accommodation saved.");});}}><label>Unit name<input className={field} required maxLength={150} disabled={!draft||a.busy} value={unitDrafts[unit.id]?.name||""} onChange={e=>setUnitDrafts({...unitDrafts,[unit.id]:{...unitDrafts[unit.id],name:e.target.value}})}/></label><label>Capacity<input type="number" min={1} max={1000} required className={field} disabled={!draft||a.busy} value={unitDrafts[unit.id]?.capacity||""} onChange={e=>setUnitDrafts({...unitDrafts,[unit.id]:{...unitDrafts[unit.id],capacity:e.target.value}})}/></label>{(unit.pricing||[]).map(p=><p key={p.id||p.plan_type} className="text-sm">{p.plan_type}: {p.currency||data.currency} {p.amount}</p>)}{draft&&<button disabled={a.busy} className={button}>Save accommodation</button>}</form>)}
 {draft&&<><DraftInventory data={data} onSaved={refresh}/><form className="space-y-2" onSubmit={e=>{e.preventDefault();void a.run(async()=>{if(!file||!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)throw Error("Choose a JPEG, PNG or WebP up to 10MB.");const f=new FormData();f.append("image",file);f.append("caption",caption);f.append("is_cover",cover?"1":"0");setUploaded(await api.upload(id,f));setFile(null);setCaption("");a.setNotice("Photo uploaded.");});}}><label>Add property photo<input className={field} type="file" accept="image/jpeg,image/png,image/webp" required disabled={a.busy} onChange={e=>setFile(e.target.files?.[0]||null)}/></label><label>Caption<input className={field} maxLength={250} value={caption} onChange={e=>setCaption(e.target.value)}/></label><label><input type="checkbox" checked={cover} onChange={e=>setCover(e.target.checked)}/> Make this upload the cover</label><button className={button} disabled={a.busy||!file}>Upload photo</button></form>{uploaded&&<p className="text-xs">Uploaded image #{uploaded.id}</p>}<button type="button" className={button} disabled={a.busy} onClick={()=>{if(window.confirm("Submit this existing draft for admin approval?"))void a.run(async()=>{apply(await api.submit(id));a.setNotice("Pending review verified.");onChange?.();});}}>Submit existing draft</button></>}
 <p className="text-xs text-slate-500">Only draft details, unit name/capacity and new photos are editable here. Existing photo browsing, existing pricing changes, existing room edits and published or rejected property edits are not supported by the current API.</p></>}
 <Feedback a={a}/></div>;
}

function DraftInventory({data,onSaved}){
 const a=useAction(),[name,setName]=useState(""),[capacity,setCapacity]=useState(1),[rates,setRates]=useState({}),[unitId,setUnitId]=useState(""),[roomName,setRoomName]=useState(""),[roomType,setRoomType]=useState("bedroom"),[roomCapacity,setRoomCapacity]=useState(1),[beds,setBeds]=useState([{bed_type:"single",quantity:1,capacity:1}]);
 const rentalPlans=["hourly","nightly","24h","weekly","monthly"];
 return <details className="space-y-3 rounded border p-3"><summary className="cursor-pointer font-bold">Add accommodation / room / beds</summary>
 {data.accommodation_type!=="entire"&&<form className="space-y-2" onSubmit={e=>{e.preventDefault();void a.run(async()=>{const pricing=rentalPlans.filter(k=>rates[k]).map(k=>({plan_type:k,amount:Number(rates[k])}));if(!pricing.length)throw Error("Enter at least one rental rate.");if(!window.confirm("Add a new accommodation unit?"))return;await api.createUnit(data.id,{name,unit_type:data.accommodation_type,capacity:Number(capacity),pricing});await onSaved();setName("");setRates({});a.setNotice("Accommodation created.");});}}><h4 className="font-bold">New accommodation unit</h4><label>Name<input className={field} required maxLength={150} value={name} onChange={e=>setName(e.target.value)}/></label><label>Capacity<input className={field} type="number" min={1} max={data.max_guests} required value={capacity} onChange={e=>setCapacity(e.target.value)}/></label>{rentalPlans.map(k=><label key={k}>{k} (PKR)<input className={field} type="number" min={1} max={999999999} step="0.01" value={rates[k]||""} onChange={e=>setRates({...rates,[k]:e.target.value})}/></label>)}<button className={button} disabled={a.busy}>Add accommodation</button></form>}
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();void a.run(async()=>{if(!unitId)throw Error("Select an accommodation.");const b=beds.map(x=>({...x,quantity:Number(x.quantity),capacity:Number(x.capacity)}));if(b.reduce((n,x)=>n+x.quantity*x.capacity,0)<Number(roomCapacity))throw Error("Insufficient sleeping capacity.");if(!window.confirm("Add a new room and beds?"))return;await api.createRoom(data.id,unitId,{name:roomName,room_type:roomType,capacity:Number(roomCapacity),beds:b});await onSaved();setRoomName("");a.setNotice("Room and beds created.");});}}><h4 className="font-bold">New room and beds</h4><label>Accommodation<select className={field} required value={unitId} onChange={e=>setUnitId(e.target.value)}><option value="">Select accommodation</option>{(data.units||[]).map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></label><label>Room name<input required className={field} maxLength={150} value={roomName} onChange={e=>setRoomName(e.target.value)}/></label><label>Room type<select className={field} value={roomType} onChange={e=>setRoomType(e.target.value)}>{["bedroom","private_room","shared_room","dormitory","living_room"].map(k=><option key={k}>{k}</option>)}</select></label><label>Room capacity<input type="number" required min={0} max={1000} className={field} value={roomCapacity} onChange={e=>setRoomCapacity(e.target.value)}/></label>{beds.map((b,i)=><div key={i} className="space-y-2 rounded border p-2"><label>Bed type<select className={field} value={b.bed_type} onChange={e=>setBeds(old=>old.map((v,j)=>j===i?{...v,bed_type:e.target.value}:v))}>{["single","double","queen","king","bunk","sofa","floor_mattress","other"].map(k=><option key={k}>{k}</option>)}</select></label>{[["quantity",100],["capacity",4]].map(([k,max])=><label key={k}>{k}<input type="number" required min={1} max={max} className={field} value={b[k]} onChange={e=>setBeds(old=>old.map((v,j)=>j===i?{...v,[k]:e.target.value}:v))}/></label>)}<button className={button} type="button" disabled={beds.length===1||a.busy} onClick={()=>setBeds(old=>old.filter((_,j)=>j!==i))}>Remove bed row</button></div>)}<button type="button" className={button} disabled={beds.length>=100||a.busy} onClick={()=>setBeds(old=>[...old,{bed_type:"single",quantity:1,capacity:1}])}>Add bed row</button> <button className={button} disabled={a.busy}>Add room</button></form><Feedback a={a}/></details>;
}
