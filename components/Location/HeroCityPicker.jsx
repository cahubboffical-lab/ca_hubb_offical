'use client';
import {useEffect,useState} from 'react';
import {ChevronDown,MapPin,Search} from 'lucide-react';
import {getCitiesApi} from '@/utils/api';
const nameOf=x=>typeof x==='string'?x:x?.name||'';
export default function HeroCityPicker({onSelect,selected}) {
  const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[page,setPage]=useState(1);
  const [result,setResult]=useState({rows:[],more:false,loading:false,error:false});
  useEffect(()=>{
    if(!open)return;
    let alive=true;
    setResult(prev=>({...prev,loading:true,error:false}));
    const timer=setTimeout(async()=>{
      try {
        // Existing city API uses either search or page, not both.
        const res=await getCitiesApi.getCities(query.trim()?{search:query.trim()}:{page});
        const data=res?.data?.data;
        if(res?.data?.error===true||!Array.isArray(data?.data))throw Error('Invalid city response');
        if(alive)setResult({rows:data.data.filter(c=>c?.name),more:!query.trim()&&Number(data.last_page)>page,loading:false,error:false});
      }catch{if(alive)setResult({rows:[],more:false,loading:false,error:true});}
    },query.trim()?350:0);
    return ()=>{alive=false;clearTimeout(timer);};
  },[open,query,page]);
  function choose(c){
    const state=nameOf(c.state)||nameOf(c.state_name),country=nameOf(c.country)||nameOf(c.country_name)||nameOf(c.state?.country);
    const city=c.name;
    onSelect({city,cityId:c.id,state,country,area:'',areaId:'',lat:c.latitude??'',long:c.longitude??'',formattedAddress:[c.translated_name||city,state,country].filter(Boolean).join(', '),searchMode:'city'});
    setOpen(false);
  }
  return <div className="min-w-0"><button type="button" className="flex w-full items-center gap-2 rounded-md border px-3 py-3 text-sm text-[#09243e]" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><MapPin size={17}/><span className="flex-1 text-left">{selected?.searchMode==='city'&&selected.city?selected.formattedAddress:'Search or select city'}</span><ChevronDown size={17}/></button>{open&&<div className="mt-2 rounded-md border bg-white p-2 text-[#09243e]"><div className="flex items-center gap-2 rounded-md border px-3"><Search size={16}/><input autoFocus type="search" className="w-full min-w-0 bg-transparent py-2 text-sm outline-none" aria-label="Search city" placeholder="Type city name" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);setResult({rows:[],more:false,loading:true,error:false});}}/></div><div className="mt-1 max-h-44 overflow-y-auto" aria-live="polite">{result.loading?<p className="p-3 text-sm">Loading cities...</p>:result.error?<p className="p-3 text-sm">Could not load cities. Close and reopen to retry.</p>:result.rows.length?result.rows.map(c=><button type="button" key={c.id} className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#fff2dc] focus-visible:outline focus-visible:outline-[#ecae40]" onClick={()=>choose(c)}>{[c.translated_name||c.name,nameOf(c.state)||nameOf(c.state_name),nameOf(c.country)||nameOf(c.country_name)].filter(Boolean).join(', ')}</button>):<p className="p-3 text-sm">No cities found. Try another spelling.</p>}</div>{!query.trim()&&!result.loading&&(page>1||result.more)&&<div className="flex justify-between border-t pt-2 text-sm"><button type="button" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page}</span><button type="button" disabled={!result.more} onClick={()=>setPage(p=>p+1)}>Next</button></div>}</div>}</div>;
}
