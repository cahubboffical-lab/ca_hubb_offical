"use client";
import {useEffect,useRef,useState,useId} from "react";
import Link from "next/link";
import {Check, MapPin, CarFront, Ticket, Clock, Headphones, ChevronLeft, ChevronRight, Search, X} from "lucide-react";
import Api from "@/api/AxiosInterceptors";

const navy="#09243e", muted="#64748b", border="#dbe5ed";
const panel={background:"#fff",border:`1px solid ${border}`,borderRadius:18,padding:22,minWidth:0};
export function ServiceSuccess({service,receipt,inspection,error}){
  return <div role="status" style={{maxWidth:620,margin:"12px auto",textAlign:"center",padding:"20px 0"}}>
    <div style={{display:"grid",placeItems:"center",width:84,height:84,borderRadius:"50%",background:navy,color:"#fff",margin:"0 auto 24px",boxShadow:"0 0 0 10px #eaf0f5"}}><Check size={42} aria-hidden="true"/></div>
    <h3 style={{fontSize:"clamp(26px,4vw,36px)",fontWeight:750,color:navy}}>Request received!</h3>
    <p style={{color:muted,margin:"10px 0 24px"}}>{service.name} request submitted successfully.</p>
    <div style={{...panel,textAlign:"left"}}>
      {[[CarFront,"Service",service.name],[Ticket,"Request ID",`#${receipt.id}`],[Clock,"Status",String(receipt.status||"Pending").replace(/^./,c=>c.toUpperCase())]].map(([Icon,label,value],i)=><div key={label} style={{display:"flex",alignItems:"center",gap:16,padding:"14px 0",borderTop:i?`1px solid ${border}`:undefined}}>
        <span style={{display:"grid",placeItems:"center",width:44,height:44,flexShrink:0,borderRadius:12,background:"#eff4f8",color:navy}}><Icon size={22} aria-hidden="true"/></span>
        <div><div style={{fontSize:13,color:muted}}>{label}</div><strong style={{fontSize:17,color:navy,overflowWrap:"anywhere"}}>{value}</strong></div>
      </div>)}
    </div>
    <div style={{display:"flex",alignItems:"center",gap:12,background:"#eff4f8",borderRadius:14,padding:16,margin:"16px 0",textAlign:"left",color:navy}}><Headphones size={24} style={{flexShrink:0}} aria-hidden="true"/><span>Our team will contact you to confirm the request details.</span></div>
    {error&&<p role="alert">{error}</p>}
    {inspection&&<Link href="/transactions" style={{display:"block",marginBottom:14,color:navy,textDecoration:"underline"}}>View Transactions</Link>}
    <Link href="/" style={{display:"block",background:navy,color:"#fff",padding:"14px 20px",borderRadius:12,fontWeight:650,textDecoration:"none"}}>Back to home</Link>
  </div>;
}

export function FinanceBankCards({quotes,selected,onSelect,format}){
  const track=useRef(null);
  const scroll=direction=>{
    const el=track.current;
    if(el)el.scrollBy({left:direction*((el.firstElementChild?.getBoundingClientRect().width||300)+16),behavior:"smooth"});
  };
  return <div className="cah-finance-carousel">
    <style>{`
      .cah-finance-carousel {position:relative;min-width:0;margin:16px 0;}
      .cah-finance-track {display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:3px 3px 14px;scrollbar-width:thin;}
      .cah-finance-track > label {flex:0 0 calc((100% - 48px) / 3.45);min-width:280px!important;scroll-snap-align:start;}
      @media(max-width:1000px){.cah-finance-track > label {flex-basis:calc((100% - 32px) / 2.45);}}
      @media(max-width:640px){.cah-finance-track > label {flex-basis:85%;min-width:0!important;}}
      .cah-finance-arrows {display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px;}
      .cah-finance-arrows button {display:grid;place-items:center;width:36px;height:36px;border:1px solid #dbe5ed;border-radius:50%;background:white;color:#09243e;}
    `}</style>
    <div className="cah-finance-arrows"><button type="button" aria-label="Previous banks" onClick={()=>scroll(-1)}><ChevronLeft size={20}/></button><button type="button" aria-label="Next banks" onClick={()=>scroll(1)}><ChevronRight size={20}/></button></div>
    <div ref={track} className="cah-finance-track" role="group" aria-label="Choose bank" tabIndex={0}>
    {quotes.map(q=>{
      const active=selected===String(q.bank.id);
      return <label key={q.bank.id} style={{...panel,display:"flex",flexDirection:"column",cursor:"pointer",borderColor:active?navy:border,boxShadow:active?`0 0 0 1px ${navy}`:"0 4px 14px rgba(9,36,62,.04)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,justifyContent:"space-between",paddingBottom:14,borderBottom:`1px solid ${border}`}}>
          <strong style={{fontSize:19,color:navy}}>{q.bank.name}</strong>
          <input type="radio" name="finance-bank" checked={active} onChange={()=>onSelect(String(q.bank.id))} style={{accentColor:navy,flexShrink:0}}/>
        </div>
        <div style={{padding:"18px 0",borderBottom:`1px solid ${border}`}}><div style={{color:muted,fontSize:13}}>Monthly installment</div><strong style={{fontSize:24,color:navy,overflowWrap:"anywhere"}}>{format(q.monthly)}</strong></div>
        <dl style={{display:"grid",gap:10,margin:"18px 0",fontSize:14}}>
          {[["Finance rate",`${q.bank.finance_rate}%`],["Insurance rate",`${q.bank.insurance_rate}%`],["Down payment",format(q.down)],["Loan amount",format(q.loan)],["Processing fee",format(q.fee)],["First-year insurance",format(q.insurance)],["Total initial deposit",format(q.total)]].map(([label,value])=><div key={label} style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><dt style={{color:muted}}>{label}</dt><dd style={{margin:0,color:navy,fontWeight:600,textAlign:"right"}}>{value}</dd></div>)}
        </dl>
        <span style={{display:"block",textAlign:"center",marginTop:"auto",border:`1px solid ${active?navy:border}`,borderRadius:8,padding:12,color:active?"#fff":navy,background:active?navy:"#fff",fontWeight:600}}>{active?"Selected":"Choose Bank"}</span>
      </label>;
    })}
    </div>
  </div>;
}

export function VisitAddress({value,onChange,city,inspection=false}){
  const dialog=useRef(null),id=useId();
  const [open,setOpen]=useState(false),[query,setQuery]=useState(""),[page,setPage]=useState(1);
  const [rows,setRows]=useState([]),[last,setLast]=useState(1),[loading,setLoading]=useState(false),[error,setError]=useState(""),[retry,setRetry]=useState(0);
  useEffect(()=>{
    if(!open)return;
    let active=true;
    setLoading(true);setError("");
    const timer=setTimeout(async()=>{
      try{
        const response=await Api.get("cities",{params:{search:query.trim(),page}});
        const payload=response?.data?.data;
        if(response?.data?.error===true||!Array.isArray(payload?.data))throw Error("Invalid city response");
        if(active){setRows(payload.data);setLast(Number(payload.last_page)||1);}
      }catch{if(active){setRows([]);setError("Could not load cities. Please retry.");}}
      finally{if(active)setLoading(false);}
    },250);
    return()=>{active=false;clearTimeout(timer)};
  },[open,query,page,retry]);
  function show(){
    setQuery("");setPage(1);setRows([]);setLast(1);setError("");setLoading(true);
    dialog.current?.showModal();setOpen(true);
  }
  function choose(c){
    onChange(String(c.name).slice(0,255));
    dialog.current?.close();
  }
  return <div className="cah-form-field">
    <label htmlFor={id}>{inspection?"Location of visit":"Visit area / address"} <em>*</em></label>
    <div style={{position:"relative"}}>
      <input id={id} type="text" required maxLength={255} value={value||""} readOnly={inspection} placeholder={inspection?"Select visit city":"Visit area / address"} style={{width:"100%",paddingRight:52,cursor:inspection?"pointer":undefined}} onClick={inspection?show:undefined} onChange={e=>onChange(e.target.value)}/>
      <button type="button" onClick={show} aria-label="Select visit city" title="Select visit city" style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",display:"grid",placeItems:"center",width:36,height:36,border:0,borderRadius:8,background:"#eff4f8",color:navy}}><MapPin size={20} aria-hidden="true"/></button>
    </div>
    <dialog ref={dialog} onClose={()=>setOpen(false)} aria-labelledby={`${id}-title`} style={{position:"fixed",inset:0,margin:"auto",width:"min(520px,calc(100% - 24px))",maxHeight:"80dvh",overflow:"auto",padding:24,border:"1px solid #dbe5ed",borderRadius:20,background:"#fff",color:navy}}>
      <style>{'.cah-form-field dialog::backdrop{background:rgba(2,35,53,.55)}'}</style>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h3 id={`${id}-title`} style={{fontSize:24,fontWeight:700}}>Select city</h3><button type="button" aria-label="Close city picker" onClick={()=>dialog.current?.close()}><X size={22}/></button></div>
      <div style={{position:"relative",marginBottom:16}}><Search size={18} style={{position:"absolute",left:12,top:14}}/><input aria-label="Search city" onKeyDown={e=>{if(e.key==="Enter")e.preventDefault()}} placeholder="Search city" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);setRows([]);setLoading(true)}} style={{width:"100%",paddingLeft:40}}/></div>
      {loading?<p role="status">Loading cities…</p>:error?<p role="alert">{error} <button type="button" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>:rows.length===0?<p>No cities found.</p>:<div style={{display:"grid",gap:8,maxHeight:"45dvh",overflowY:"auto"}}>
        {rows.map(c=><button key={c.id} type="button" onClick={()=>choose(c)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:14,border:"1px solid "+(value===c.name?navy:border),borderRadius:12,background:"#eff4f8",textAlign:"left",color:navy}}>{c.name}{value===c.name&&<Check size={20}/>}</button>)}
      </div>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:16}}><button type="button" disabled={loading||page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><small>Page {page} of {last}</small><button type="button" disabled={loading||page>=last} onClick={()=>setPage(p=>p+1)}>Next</button></div>
    </dialog>
  </div>;
}
