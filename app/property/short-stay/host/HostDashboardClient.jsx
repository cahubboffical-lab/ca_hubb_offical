"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarClock, HousePlus, MapPin, ShieldCheck, RefreshCw } from "lucide-react";
import { useAuthUser } from "@/components/PagesComponent/ShortStay/core/useAuthUser";
import { HostPropertyManagement, ReservationActions } from "@/components/PagesComponent/ShortStay/core/StayLifecycleActions";
import { readStayDashboard } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { readHostPages, publishedRows, openRows, countLabel, propertyStatus, listingRates } from "@/components/PagesComponent/ShortStay/core/hostDashboardData.mjs";
const card="rounded-2xl border border-[#E9EBEF] bg-white p-5 dark:border-border dark:bg-card dark:text-foreground";
const muted="text-slate-600 dark:text-muted-foreground";
const button="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-50";
const blank={rows:[],next:null,total:null,loading:true,error:""};
function useHostRecords(section,uid){
 const [state,setState]=useState(null),[rev,setRev]=useState(0),[limit,setLimit]=useState(5);
 useEffect(()=>{
  if(!uid)return;
  const ctrl=new AbortController();setState({uid,section,rev,limit,...blank});
  readHostPages(readStayDashboard,section,{signal:ctrl.signal,limit}).then(result=>{
   if(!ctrl.signal.aborted)setState({uid,section,rev,limit,...result,loading:false,error:""});
  }).catch(()=>{
   if(!ctrl.signal.aborted)setState({uid,section,rev,limit,...blank,loading:false,error:"Unable to load Short Stay records. Please refresh."});
  });
  return()=>ctrl.abort();
 },[section,uid,rev,limit]);
 // Never show another account's records while authentication or a refresh changes.
 const result=state?.uid===uid&&state?.section===section&&state?.rev===rev&&state?.limit===limit?state:blank;
 return {...result,limit,refresh:()=>setRev(n=>n+1),more:()=>setLimit(n=>Math.min(100,n+5))};
}
function Status({status}){
 const [label]=propertyStatus(status);
 const color=status==="published"?"bg-green-50 text-green-800 dark:bg-[#163427] dark:text-green-300":status==="rejected"?"bg-red-50 text-red-800 dark:bg-[#3B2026] dark:text-red-300":"bg-[#FFF4DB] text-[#846322] dark:bg-[#302719] dark:text-[#F1CC79]";
 return <span className={"rounded-full px-3 py-1 text-xs font-bold "+color}>{label}</span>;
}
function ListingCard({row,onChange}){
 const [,description]=propertyStatus(row.status), rates=listingRates(row);
 return <article className={card+" shadow-sm"}>
  <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 break-words font-extrabold">{row.title||"Untitled property"}</h3><Status status={row.status}/></div>
  <p className={"mt-2 text-xs "+muted}>Property ID: #{row.id}</p>
  {(row.area_name||row.category?.name)&&<p className={"mt-2 flex items-center gap-1 text-sm "+muted}><MapPin className="size-4 shrink-0"/>{[row.area_name,row.category?.name].filter(Boolean).join(" · ")}</p>}
  <p className={"mt-2 text-sm "+muted}>{[row.max_guests!=null?row.max_guests+" guests":"",row.bedrooms!=null?row.bedrooms+" bedrooms":"",row.beds!=null?row.beds+" beds":""].filter(Boolean).join(" · ")}</p>
  {rates.length>0&&<div className="mt-3 space-y-1 text-sm">{rates.map((r,i)=><p key={i}><strong>{row.currency||"PKR"} {r.amount.toLocaleString("en-PK")}</strong> <span className={muted}>/ {r.plan==="24h"?"24 hours":r.plan}{r.unit?" · "+r.unit:""}</span></p>)}</div>}
  <p className={"mt-3 text-sm "+muted}>{description}</p>
  {row.rejection_reason&&<p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800"><strong>Admin feedback:</strong> {row.rejection_reason}</p>}
  {row.status==="published"&&<Link className="mt-3 inline-block text-sm font-bold underline" href={"/property/short-stay/"+encodeURIComponent(row.id)}>View published stay</Link>}
  <HostPropertyManagement row={row} onChange={onChange}/>
 </article>;
}
function ResultState({result,empty,children}){
 if(result.loading)return <p role="status" className={card}>Loading records…</p>;
 if(result.error)return <div role="alert" className={card}><p>{result.error}</p><button type="button" className={button+" mt-3"} onClick={result.refresh}>Retry</button></div>;
 return <>{children}{empty&&<p className={card+" "+muted}>{empty}</p>}{result.next!==null&&<div className="mt-3 flex flex-wrap items-center gap-3"><p className="text-sm">More records are available. Filtered counts include loaded records only.</p>{result.limit<100&&<button type="button" className={button} onClick={result.more}>Load more records</button>}</div>}</>;
}
export default function HostDashboardClient(){
 const {user,loading}=useAuthUser(),uid=user?.uid;
 const listings=useHostRecords("hostListings",uid),reservations=useHostRecords("hostReservations",uid);
 const [approvedOnly,setApprovedOnly]=useState(false),[openOnly,setOpenOnly]=useState(false);
 const rows=approvedOnly?publishedRows(listings.rows):listings.rows;
 const requests=openOnly?openRows(reservations.rows):reservations.rows;
 const stats=[
 {label:"Your submissions",count:countLabel(listings),Icon:HousePlus,href:"#your-stays",select:()=>setApprovedOnly(false)},
 {label:"Approved stays",count:countLabel(listings,publishedRows),Icon:ShieldCheck,href:"#your-stays",select:()=>setApprovedOnly(true)},
 {label:"Open requests",count:countLabel(reservations,openRows),Icon:CalendarClock,href:"#guest-requests",select:()=>setOpenOnly(true)}
 ];
 return <main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#09243E] dark:bg-background dark:text-foreground"><div className="mx-auto max-w-5xl">
  <header className="mb-7"><p className="text-xs font-bold uppercase tracking-widest text-[#AC7419] dark:text-[#F1CC79]">CA HUBB Stays</p><h1 className="mt-2 text-3xl font-extrabold">Host dashboard</h1><p className={"mt-2 text-sm "+muted}>Manage accommodation submissions and incoming date requests.</p></header>
  <div className="mb-5 flex flex-wrap gap-3"><Link href="/property/short-stay/host/new/smart" className="rounded-xl bg-[#09243E] px-5 py-3 text-sm font-bold text-white">Add / continue Smart Stay</Link><Link href="/property/short-stay/host/new" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold dark:bg-card">Standard listing form</Link><Link href="/property/short-stay/payment-history" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold dark:bg-card">Payment history</Link><Link href="/property/short-stay/messages" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold dark:bg-card">Short Stay messages</Link><Link href="/property/short-stay/host/new/classic" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold dark:bg-card">Detailed classic form</Link></div>
  {loading?<p>Checking your account…</p>:!user?<p className={card}>Please <Link className="font-bold underline" href="/property/short-stay/sign-in">sign in</Link> to manage your stays.</p>:<>
   <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-600 dark:text-muted-foreground">Live Laravel records · submissions include saved drafts.</p><button type="button" className={button+" inline-flex items-center gap-2"} disabled={listings.loading||reservations.loading} onClick={()=>{listings.refresh();reservations.refresh();}}><RefreshCw className="size-4"/> Refresh records</button></div>
   <nav className="mb-8 grid gap-3 sm:grid-cols-3" aria-label="Host dashboard sections">{stats.map(({label,count,Icon,href,select})=><a key={label} href={href} onClick={select} className={card+" shadow-sm hover:border-[#ECAE40]"}><Icon className="mb-3 size-6 text-[#ECAE40]"/><div className="text-2xl font-extrabold">{count}</div><p className={"text-sm "+muted}>{label}</p></a>)}</nav>
   <section id="your-stays" className="mb-9 scroll-mt-24"><div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-xl font-bold">{approvedOnly?"Approved stays":"Your submissions"}</h2>{approvedOnly&&<button type="button" className="text-sm font-semibold underline" onClick={()=>setApprovedOnly(false)}>Show all submissions</button>}</div>
    <ResultState result={listings} empty={!rows.length?(approvedOnly?"No published properties in loaded records.":"No properties submitted yet."):""}><div className="grid gap-3 md:grid-cols-2">{rows.map(row=><ListingCard key={row.id} row={row} onChange={listings.refresh}/>)}</div></ResultState>
   </section>
   <section id="guest-requests" className="mb-9 scroll-mt-24"><div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">{openOnly?"Open guest requests":"Guest requests"}</h2>{openOnly&&<button type="button" className="text-sm font-semibold underline" onClick={()=>setOpenOnly(false)}>Show all requests</button>}</div>
    <ResultState result={reservations} empty={!requests.length?(openOnly?"No open requests in loaded records.":"No reservations yet."):""}><div className="space-y-3">{requests.map(row=><article key={row.reference} className={card}><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">Reservation {row.reference}</h3><span className="capitalize text-sm font-semibold">{String(row.status||"Unknown").replaceAll("_"," ")}</span></div><p className={"mt-2 text-sm "+muted}>{row.check_in_at||"—"} → {row.check_out_at||"—"}</p>{row.total_amount!=null&&<p className="mt-2 font-semibold">{row.currency||"PKR"} {row.total_amount}</p>}<ReservationActions row={row} role="host" onChange={reservations.refresh}/></article>)}</div></ResultState>
   </section>
   <section className={card+" mb-9"}><h2 className="text-xl font-bold">Availability and booking settings</h2><p className={"mt-2 text-sm "+muted}>Use the property and reservation cards above for supported actions. Manual calendar blocking and booking preferences are not available through the current API.</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{["Availability calendar","Booking preferences","Block dates or times","Rooms and beds","Manage bookings","Guest reviews"].map(label=><button type="button" disabled key={label} className="rounded-xl border bg-slate-50 p-3 text-left text-sm opacity-60 dark:bg-muted">{label}</button>)}</div></section>
  </>}
  <div className="mt-8 flex gap-4 text-sm font-semibold text-[#937228] underline dark:text-[#F1CC79]"><Link href="/property/short-stay">Explore stays</Link><Link href="/property/short-stay/requests">My guest requests</Link><Link href="/property/short-stay/messages">Messages</Link></div>
 </div></main>;
}
