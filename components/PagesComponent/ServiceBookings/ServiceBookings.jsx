"use client";
import {useEffect,useState} from "react";
import Api from "@/api/AxiosInterceptors";
import CustomLink from "@/components/Common/CustomLink";
const types={car_inspection:"Car Inspection",sell_for_me:"Sell It For Me",car_registration:"Car Registration",car_ownership_transfer:"Car Ownership Transfer",auction_sheet_verification:"Auction Sheet Verification",car_finance:"Car Finance"};
const label=s=>String(s??"").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
const date=s=>{if(!s)return "-";const d=new Date(s);return Number.isNaN(d.getTime())?String(s):d.toLocaleDateString("en-GB",{timeZone:"Asia/Karachi",day:"numeric",month:"short",year:"numeric"});};
const btn="border rounded-md px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50";
function Report({id}){const [busy,setBusy]=useState(false),[message,setMessage]=useState("Check whether your inspection report is ready."),[url,setUrl]=useState("");async function check(){setBusy(true);setUrl("");try{const r=await Api.get(`car-inspection-report/request/${id}`);const u=r.data?.data?.report_url; if(u){const parsed=new URL(u,Api.defaults.baseURL);if(!["https:","http:"].includes(parsed.protocol))throw Error();setUrl(parsed.href);setMessage("Inspection report available.");}else setMessage("Not published yet. Your report will appear here when ready.");}catch{setMessage("Unable to retrieve the report. Please check again.");}finally{setBusy(false);}}return <div className="mt-4 rounded-md border p-3 bg-slate-50"><strong className="text-sm">Inspection report</strong><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-slate-600">{message}</span>{url?<a className={btn} href={url} target="_blank" rel="noopener noreferrer">View report</a>:<button
  type="button"
  disabled={busy}
  onClick={check}
  aria-busy={busy}
  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#002b40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#16465c] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`h-4 w-4 shrink-0 ${busy ? "animate-spin" : ""}`}
  >
    <path d="M20 11a8 8 0 0 0-14-5L3 9"/>
    <path d="M3 3v6h6"/>
    <path d="M4 13a8 8 0 0 0 14 5l3-3"/>
    <path d="M21 21v-6h-6"/>
  </svg>
  {busy ? "Checking..." : "Check again"}
</button>}</div></div>}
export default function ServiceBookings(){const [type,setType]=useState(""),[status,setStatus]=useState(""),[page,setPage]=useState(1),[refresh,setRefresh]=useState(0),[rows,setRows]=useState([]),[more,setMore]=useState(false),[busy,setBusy]=useState(true),[error,setError]=useState("");useEffect(()=>{let active=true;const controller=new AbortController();setBusy(true);setError("");setRows([]);setMore(false);Api.get("my-service-bookings",{signal:controller.signal,timeout:20000,params:{page,per_page:15,...(type?{type}:{}),...(status?{status}:{})}}).then(r=>{const d=r.data?.data;if(r.data?.error===true||!Array.isArray(d?.bookings))throw Error();if(active){setRows(d.bookings);setMore(d.pagination?.has_more===true);}}).catch(()=>{if(active)setError("Unable to load your service bookings. Please retry.");}).finally(()=>{if(active)setBusy(false);});return()=>{active=false;controller.abort();};},[type,status,page,refresh]);return <section className="min-w-0 space-y-4"><div className="flex flex-wrap justify-between items-center gap-3"><p className="text-sm text-slate-600">Track your service requests and access completed inspection reports.</p><CustomLink href="/transactions" className={btn}>View transactions</CustomLink></div><div className="border rounded-lg p-3 flex flex-wrap items-end gap-3"><label className="flex-1 min-w-[140px] text-sm">Service<select className="block w-full border rounded-md p-2 bg-white" value={type} onChange={e=>{setType(e.target.value);setPage(1);}}><option value="">All services</option>{Object.entries(types).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className="flex-1 min-w-[140px] text-sm">Status<select className="block w-full border rounded-md p-2 bg-white" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">All statuses</option>{["pending","in_progress","completed","canceled"].map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label><button className={btn} onClick={()=>setRefresh(n=>n+1)}>Refresh</button></div>{busy?<div role="status" aria-live="polite" className="flex items-center justify-center gap-3 rounded-lg border bg-slate-50 p-8 text-sm text-slate-600">
  <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-[#002b40]" />
  Loading bookings...
</div>:error?<div role="alert" className="rounded-lg border p-5 flex flex-wrap items-center justify-between gap-3">
  <p className="text-sm text-red-600">{error}</p>
  <button
    type="button"
    onClick={()=>setRefresh(n=>n+1)}
    className="rounded-lg bg-[#002b40] px-4 py-2 text-sm font-medium text-white"
  >
    Try again
  </button>
</div>:<><p className="text-sm text-slate-500">{rows.length} bookings on this page</p>{!rows.length&&<div className="border rounded-lg p-8 text-center">No service bookings found.</div>}{rows.map(b=><article key={b.booking_key||`${b.type}-${b.id}`} className="border rounded-lg p-4 bg-white space-y-3"><div className="flex justify-between gap-3"><div><h3 className="font-semibold">{b.title||types[b.type]||"Service Booking"}</h3><p className="text-xs text-slate-500">Booking #{b.id}</p></div><span className={`self-start rounded-full px-3 py-1 text-xs ${b.status==="completed"?"bg-green-50 text-green-700":b.status==="canceled"?"bg-red-50 text-red-700":"bg-amber-50 text-amber-800"}`}>{label(b.status)}</span></div>{b.schedule?.date&&<div className="bg-slate-50 rounded p-2 text-sm">{date(b.schedule.date)}{" | "}{[b.schedule.start_time,b.schedule.end_time].filter(Boolean).map(value=>{const match=String(value).match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);if(!match)return value;const h=Number(match[1]);return `${h%12||12}:${match[2]} ${h>=12?"PM":"AM"}`;}).join(" - ")}</div>}<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">{[["Booking date",date(b.created_at)],["Last updated",date(b.updated_at)],...Object.entries(b.details||{}).filter(([k,v])=>["model_year","car_variant","registration_place","visit_area","city","chassis_number","finance_type","condition","tenure","make","ntn"].includes(k)&&v!=null&&typeof v!=="object")].map(([k,v])=><div key={k}><div className="text-xs text-slate-500">{label(k)}</div><div className="break-words">{String(v)}</div></div>)}</div>{b.type==="car_inspection"&&<Report id={b.id}/>}</article>)}<div className="flex justify-between items-center"><button className={btn} disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span className="text-sm">Page {page}</span><button className={btn} disabled={!more} onClick={()=>setPage(p=>p+1)}>Next</button></div></>}</section>}
