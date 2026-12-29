"use client";
import {usePathname,useSearchParams} from "next/navigation";
import {useState,useEffect} from "react";
export default function CaMetaNavigation(){
 const path=usePathname(), params=useSearchParams();
 const [ask,setAsk]=useState(false);
 useEffect(()=>{window.caPixel?.page();setAsk(window.caPixel?.choice==="")},[path,params]);
 useEffect(()=>{const reopen=()=>setAsk(true);window.addEventListener("cahubb:privacy",reopen);return()=>window.removeEventListener("cahubb:privacy",reopen)},[]);
 function choose(ok){window.caPixel?.consent(ok);setAsk(false)}
 if(!ask)return null;
 return <aside aria-label="Advertising privacy" style={{position:"fixed",bottom:16,left:16,zIndex:99999,width:"min(390px,calc(100vw - 32px))",padding:18,background:"white",color:"#16324a",borderRadius:14,boxShadow:"0 3px 24px #0003",fontSize:14}}>
 Allow CA HUBB to share page visits and actions with Meta for advertising measurement?
 <div style={{display:"flex",gap:12,marginTop:12}}>{[true,false].map(ok=><button type="button" key={String(ok)} style={{border:"1px solid #16324a",borderRadius:8,padding:"8px 16px"}} onClick={()=>choose(ok)}>{ok?"Allow":"Decline"}</button>)}</div>
 </aside>
}
