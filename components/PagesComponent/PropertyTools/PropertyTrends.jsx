'use client';
import {useEffect,useState,useMemo} from 'react';
import Link from 'next/link';
import {MapPin,House,CalendarDays,Search,ChartNoAxesCombined} from 'lucide-react';
import PropertyFilterSelect from '../Home/PropertyFilterSelect';
import ToolLocationButton from './ToolLocationButton';
import {uniquePropertyCategories} from '../Home/propertyCategoryPresentation';
import {allItemApi,categoryApi,getParentCategoriesApi} from '@/utils/api';
import s from './PropertyTrends.module.css';
const options=a=>a.map(x=>({label:x,value:x}));
const norm=x=>String(x??'').trim().toLowerCase();
const money=x=>Number.isFinite(x)?'PKR '+(x>=1e7?(x/1e7).toFixed(2)+' Cr':x>=1e5?(x/1e5).toFixed(2)+' Lakh':Math.round(x).toLocaleString('en-PK')):'—';
const day=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);
const sum=(a,fn)=>a.reduce((n,x)=>n+fn(x),0);
const number=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const mean=a=>{const n=sum(a,x=>x.count);return n?sum(a,x=>x.totalPrice)/n:null};
function Line({values}){const max=Math.max(1,...values);return <svg className={s.spark} viewBox="0 0 100 32" role="img" aria-label="Daily search volume"><polyline fill="none" stroke="#ac7419" strokeWidth="2" points={values.map((v,i)=>`${2+i*96/Math.max(1,values.length-1)},${29-v/max*26}`).join(' ')}/></svg>}
function Graph({rows,label,format}){const [selected,setSelected]=useState(null);const point=rows.find(r=>r.date===selected)||rows.at(-1);if(rows.length<2)return <p className={s.empty}>Not enough recorded dates to show a trend.</p>;const max=Math.max(1,...rows.map(r=>r.value));return <div className={s.graph}><div className={s.graphBars}>{rows.map(r=><button type="button" key={r.date} title={`${r.date}: ${format(r.value)}`} aria-label={`${r.date}: ${format(r.value)}`} onClick={()=>setSelected(r.date)} onFocus={()=>setSelected(r.date)} onMouseEnter={()=>setSelected(r.date)} className={s.barSlot}><div style={{height:`${r.value/max*100}%`}}/></button>)}</div><div className={s.axis}><span>{rows[0].date}</span><span>{label}</span><span>{rows.at(-1).date}</span></div><p className={s.muted} aria-live="polite">{point?.date}: {point?format(point.value):"-"} | Peak: {format(Math.max(...rows.map(r=>r.value)))}</p></div>}
function Panel({title,children,sub}){return <section className={s.panel}><h2>{title}</h2>{sub&&<p className={s.muted}>{sub}</p>}{children}</section>}
function SelectField({label,Icon,value,onChange,items,placeholder}){return <div className={s.field}><label>{label}</label><PropertyFilterSelect label={label} Icon={Icon} value={value} onChange={onChange} options={items} placeholder={placeholder}/></div>}
const initial={city:'',type:'',purpose:'property-for-sale',days:'30'};
export default function PropertyTrends(){
 const [draft,setDraft]=useState(initial),[filter,setFilter]=useState(initial),[types,setTypes]=useState([]),[dataset,setDataset]=useState(null),[dataError,setDataError]=useState(false),[sample,setSample]=useState({status:'loading'}),[retry,setRetry]=useState(0),[query,setQuery]=useState(''),[limit,setLimit]=useState(15);
 const change=(k,v)=>setDraft(d=>({...d,[k]:v,...(k==='purpose'?{type:''}:{})}));
 useEffect(()=>{let active=true;setDataError(false);setDataset(null);fetch('/property-trends/aggregates.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!Array.isArray(d.searches)||!Array.isArray(d.prices))throw Error();if(active)setDataset(d)}).catch(()=>{if(active)setDataError(true)});return()=>{active=false}},[retry]);
 useEffect(()=>{let active=true;setTypes([]);(async()=>{try{const p=await getParentCategoriesApi.getPaymentCategories({slug:draft.purpose,tree:0});const id=p?.data?.data?.at(-1)?.id;if(!id)return;const rows=[];for(let page=1;page<=10&&active;page++){const r=await categoryApi.getCategory({category_id:id,page});const d=r?.data?.data;if(!Array.isArray(d?.data))break;rows.push(...d.data);if(!(Number(d.last_page)>page))break}if(active)setTypes(uniquePropertyCategories(rows))}catch{}})();return()=>{active=false}},[draft.purpose]);

 useEffect(()=>{
   let active=true;
   setSample({status:'loading',pages:0});

   async function loadPrices(){
     const seen=new Set();
     let total=0;
     let count=0;
     let lastPage=1;
     let expectedTotal=null;

     try{
       for(let page=1;page<=lastPage;page++){
         if(!active)return;

         const r=await allItemApi.getItems({
           category_slug:filter.type||filter.purpose,
           country:'Pakistan',
           city:filter.city||undefined,
           page,
           limit:100
         });

         if(!active)return;

         const d=r?.data?.data;

         if(r?.data?.error===true||!Array.isArray(d?.data)){
           throw Error("Invalid listing response");
         }

         const reportedLast=Number(d.last_page);

         if(!Number.isInteger(reportedLast)||reportedLast<1){
           throw Error("Pagination metadata unavailable");
         }

         if(page===1){
           lastPage=reportedLast;

           if(lastPage>200){
             throw Error("Dataset requires server-side aggregation");
           }

           if(d.total!=null&&Number.isInteger(Number(d.total))){
             expectedTotal=Number(d.total);
           }
         }else if(reportedLast!==lastPage){
           throw Error("Listing dataset changed. Please retry.");
         }

         if(d.current_page!=null&&Number(d.current_page)!==page){
           throw Error("Unexpected API page");
         }

         let added=0;

         for(const item of d.data){
           if(item.id==null||seen.has(String(item.id)))continue;

           seen.add(String(item.id));
           added++;

           const price=Number(item.price);

           if(Number.isFinite(price)&&price>0){
             total+=price;
             count++;
           }
         }

         if(page>1&&added===0){
           throw Error("Repeated or empty API page");
         }

         setSample({
           status:'loading',
           pages:page,
           lastPage
         });
       }

       if(expectedTotal!==null&&seen.size!==expectedTotal){
         throw Error("Incomplete listing dataset");
       }

       if(active)setSample({
         status:'ready',
         count,
         listingCount:seen.size,
         average:count?total/count:null,
         date:new Date().toLocaleString('en-PK')
       });

     }catch(error){
       if(active)setSample({
         status:'error',
         message:error?.message||'Unable to calculate prices'
       });
     }
   }

   loadPrices();

   return()=>{active=false};
 },[filter.city,filter.type,filter.purpose,retry]);

 const cities=useMemo(()=>[...new Set(['Lahore','Karachi','Islamabad','Rawalpindi','Multan','Faisalabad','Peshawar','Quetta',...(dataset?.searches||[]).map(x=>x.city),...(dataset?.prices||[]).map(x=>x.city)].filter(Boolean))].sort(),[dataset]);
 const analysis=useMemo(()=>{const end=Date.parse(iso(Date.now())+'T00:00:00Z'),days=Number(filter.days)||30,start=end-days*day,prev=start-days*day;const match=r=>r.purpose===filter.purpose&&(!filter.city||norm(r.city)===norm(filter.city))&&(!filter.type||r.type===filter.type);const time=r=>Date.parse(r.date+'T00:00:00Z');const range=(r,a,b)=>time(r)>=a&&time(r)<b;const searches=(dataset?.searches||[]).filter(r=>match(r)&&number(r.count)&&typeof r.keyword==='string'&&r.keyword.trim());const prices=(dataset?.prices||[]).filter(r=>match(r)&&number(r.count)&&r.count>0&&number(r.totalPrice));const current=searches.filter(r=>range(r,start,end)),previous=searches.filter(r=>range(r,prev,start));const complete=(c,a,b)=>c?.start&&c?.end&&c.start<=iso(a)&&c.end>=iso(b-day);const coverage=complete(dataset?.searchCoverage,start,end),prior=coverage&&complete(dataset?.searchCoverage,prev,start);const counts=new Map();for(const r of current){const k=norm(r.keyword);if(!counts.has(k))counts.set(k,{keyword:r.keyword,count:0,days:new Map()});const x=counts.get(k);x.count+=r.count;x.days.set(r.date,(x.days.get(r.date)||0)+r.count)}const old=new Map();for(const r of previous)old.set(norm(r.keyword),(old.get(norm(r.keyword))||0)+r.count);const ranks=[...counts.values()].filter(x=>x.count>=5).sort((a,b)=>b.count-a.count||a.keyword.localeCompare(b.keyword)).map((x,i)=>({...x,rank:i+1,change:prior&&old.get(norm(x.keyword))>0?(x.count/old.get(norm(x.keyword))-1)*100:null,series:Array.from({length:days},(_,j)=>x.days.get(iso(start+j*day))||0)}));const daily=Array.from({length:days},(_,j)=>{const date=iso(start+j*day);return {date,value:sum(current.filter(r=>r.date===date),r=>r.count)}});const p=prices.filter(r=>range(r,start,end));const dates=[...new Set(p.map(r=>r.date))].sort();const history=dates.map(date=>({date,value:mean(p.filter(r=>r.date===date))}));const areaMap=new Map();for(const r of current){if(!r.area)continue;const k=r.city+' / '+r.area;areaMap.set(k,(areaMap.get(k)||0)+r.count)}const cityMap=new Map();for(const r of current){if(r.city)cityMap.set(r.city,(cityMap.get(r.city)||0)+r.count)}const rankMap=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,10);const typeMap=new Map();for(const r of current){if(r.type)typeMap.set(r.typeLabel||r.type,(typeMap.get(r.typeLabel||r.type)||0)+r.count)}const priceAreas=new Map();for(const r of p){if(!r.area)continue;const k=r.city+' / '+r.area;priceAreas.set(k,[...(priceAreas.get(k)||[]),r])}return {ranks,daily,history,coverage,total:sum(current,r=>r.count),cities:rankMap(cityMap),areas:rankMap(areaMap),types:rankMap(typeMap),priceAreas:[...priceAreas].map(([name,rows])=>({name,value:mean(rows),count:sum(rows,r=>r.count)})).sort((a,b)=>b.count-a.count).slice(0,10)}},[dataset,filter]);
 const visible=analysis.ranks.filter(r=>norm(r.keyword).includes(norm(query)));const empty= dataError?'Analytics data could not be loaded.':!dataset?'Loading analytics…':'Search analytics are not available for this period yet.';
 function rankings(rows){return rows.length?<div className={s.rankList}>{rows.map(([name,count])=><div key={name}><span>{name}</span><strong>{count.toLocaleString()} ({(count/Math.max(1,analysis.total)*100).toFixed(1)}%)</strong><div className={s.track}><i style={{width:`${count/Math.max(1,analysis.total)*100}%`}}/></div></div>)}</div>:<p className={s.empty}>{empty}</p>}
 return <main className={`container ${s.page}`}><nav className={s.crumb}><Link href="/">Home</Link> / <Link href="/property">Property</Link> / Property Trends</nav><header className={s.hero}><h1>Pakistan Property <span>Trends</span></h1><p>Explore search demand and property asking prices in one place.</p><form className={s.filters} onSubmit={e=>{e.preventDefault();setFilter({...draft});setRetry(x=>x+1);setLimit(15);setQuery('')}}><div className={s.field}><label>City</label><ToolLocationButton value={draft.city} onChange={v=>change('city',v)} placeholder="All Pakistan" allowAll/></div><SelectField label="Property type" Icon={House} value={draft.type} onChange={v=>change('type',v)} items={types.map(x=>({label:x.label,value:x.slug,icon:x.icon}))} placeholder="All properties"/><SelectField label="Time period" Icon={CalendarDays} value={draft.days} onChange={v=>change('days',v||'30')} items={[7,30,90,180,365].map(n=>({label:`Last ${n} days`,value:String(n)}))} placeholder="Last 30 days"/><button className={s.primary}><Search size={17}/> View Trends</button></form></header><div className={s.kpis}><div><small>Recorded searches</small><strong>{analysis.coverage?analysis.total.toLocaleString():'—'}</strong><p>Selected historical period</p></div><div><small>Top searched keyword</small><strong>{analysis.coverage?analysis.ranks[0]?.keyword||'—':'—'}</strong><p>Submitted search terms</p></div><div><small>Current average asking price</small><strong>{sample.status==='loading'?'Loading...':sample.status==='ready'?money(sample.average):'—'}</strong><p>{sample.status==='ready'
   ? sample.count
     ? sample.count+' valid prices across '+sample.listingCount+' matching listings'
     : 'No valid asking prices found'
   : sample.status==='loading'
     ? 'Loading listing pages: '+(sample.pages||0)+' / '+(sample.lastPage||'...')
     : 'Unable to calculate complete average'}</p>{sample.status==='error'&&<><p role='alert'>{sample.message}</p><button onClick={()=>setRetry(x=>x+1)}>Retry</button></>}</div></div><Panel title="Top Property Search Keywords" sub={`${filter.city||'Pakistan'} · Last ${filter.days} completed days · Exact submitted keywords (case-insensitive)`}><input className={s.search} aria-label="Filter keywords" placeholder="Find a keyword…" value={query} onChange={e=>{setQuery(e.target.value);setLimit(15)}}/>{analysis.coverage&&visible.length?<><div className={s.tableWrap}><table><thead><tr>{['Rank','Search keyword','Trend','Searches','Change'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{visible.slice(0,limit).map(r=><tr key={r.keyword}><td>{r.rank}</td><td>{r.keyword}</td><td><Line values={r.series}/></td><td>{r.count.toLocaleString()}</td><td className={r.change>0?s.up:r.change<0?s.down:''}>{r.change===null?'—':`${r.change>0?'+':''}${r.change.toFixed(1)}%`}</td></tr>)}</tbody></table></div>{visible.length>limit&&<button className={s.secondary} onClick={()=>setLimit(n=>n+15)}>Show more</button>}</>:<p className={s.empty}>{analysis.coverage?'No matching keywords with at least 5 recorded searches.':empty}</p>}<p className={s.muted}>Change compares the preceding equal period. Low-volume keywords are excluded.</p></Panel><Panel title="Property Search Activity" sub="Daily recorded searches">{analysis.coverage?<Graph rows={analysis.daily} label="Searches" format={n=>n.toLocaleString()}/>:<p className={s.empty}>{empty}</p>}</Panel><div className={s.two}><Panel title="Most Searched Cities">{analysis.coverage?rankings(analysis.cities):<p className={s.empty}>{empty}</p>}</Panel><Panel title="Most Searched Societies">{analysis.coverage?rankings(analysis.areas):<p className={s.empty}>{empty}</p>}</Panel></div><Panel title="Most Searched Property Types">{analysis.coverage?rankings(analysis.types):<p className={s.empty}>{empty}</p>}</Panel><Panel title="Property Price History" sub="Recorded asking-price snapshots, not completed sale prices">{filter.type?<Graph rows={analysis.history} label="Average asking price" format={money}/>:<p className={s.empty}>Select a property type to compare like-for-like categories. Differences in property size and quality can still affect averages.</p>}</Panel><Panel title="Area-wise Price Comparison" sub="Listing snapshot averages; counts are recorded observations, not unique transactions">{filter.type&&analysis.priceAreas.length?<div className={s.tableWrap}><table><thead><tr><th>Area</th><th>Average asking price</th><th>Observations</th></tr></thead><tbody>{analysis.priceAreas.map(x=><tr key={x.name}><td>{x.name}</td><td>{money(x.value)}</td><td>{x.count}</td></tr>)}</tbody></table></div>:<p className={s.empty}>Comparable historical price records are not available for this selection.</p>}</Panel><section className={s.about}><img src="/property-trends/chart.svg" alt="" width={48} height={48}/><div><h2>About CA HUBB Property Trends</h2><p>Search trends reflect recorded CA HUBB search activity. Current asking prices use all successfully retrieved matching listing pages. They are not completed sale prices or market valuations. Historical charts require published aggregate data.</p></div></section></main>
}
