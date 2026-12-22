'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {Search,Mic,House,MapPin,ArrowRight,Wallet} from 'lucide-react';
import PropertyFilterSelect from '../Home/PropertyFilterSelect';
import ToolLocationButton from './ToolLocationButton';
import {uniquePropertyCategories} from '../Home/propertyCategoryPresentation';
import {categoryApi,getParentCategoriesApi,getCitiesApi,getAreasApi,allItemApi,getCustomFieldsApi} from '@/utils/api';
import {searchPath} from '@/lib/seo-search-url';
import {productSeoPath} from '@/lib/seo-product-url';
import {parseSmart,blank} from './smartParser.mjs';
import s from './SmartPropertySearch.module.css';
const examples=['5 Marla house in DHA Lahore under 2 crore','Islamabad mein 10 marla plot','2 bedroom flat for rent in Karachi under 50k','Commercial shop in Lahore under 50 lakh'];
const norm=x=>String(x||'').trim().toLowerCase();
const kinds=['house','plot','apartment','shop','office','floor','commercial'];
const opts=a=>a.map(x=>({label:x[0],value:x[1]}));
const money=n=>Number.isFinite(Number(n))&&n!==null&&n!==''?'PKR '+Number(n).toLocaleString('en-PK'):'Price on request';
const rows=r=>{if(r?.data?.error===true||!Array.isArray(r?.data?.data?.data))throw Error('Directory unavailable');return r.data.data;};
async function categories(purpose){const p=await getParentCategoriesApi.getPaymentCategories({slug:purpose,tree:0});const id=p?.data?.data?.at(-1)?.id;if(!id)throw Error('Property categories unavailable');let all=[];for(let page=1;page<=10;page++){const d=rows(await categoryApi.getCategory({category_id:id,page}));all.push(...d.data);if(page>=Number(d.last_page||1))break;}return uniquePropertyCategories(all);}


// CAHUBB_SMART_FILTERS_V3
const fieldText=v=>String(v??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

async function resolvePropertyFields(slug,draft){
 const parent=await getParentCategoriesApi.getPaymentCategories({slug,tree:0});
 const categories=parent?.data?.data;

 if(parent?.data?.error===true||!Array.isArray(categories)||!categories.length){
   throw Error('Unable to verify property category.');
 }

 const ids=categories.map(c=>c.id).filter(Boolean).join(',');
 const response=await getCustomFieldsApi.getCustomFields({
   category_ids:ids,
   filter:true
 });

 const fields=response?.data?.data;

 if(response?.data?.error===true||!Array.isArray(fields)){
   throw Error('Property filters could not be loaded.');
 }

 const custom={};
 const unsupported=[];

 function match(label,value,pattern,aliases=[]){
   if(!String(value??'').trim())return;

   const candidates=fields.filter(f=>
     pattern.test(fieldText(f.name))||
     pattern.test(fieldText(f.translated_name))
   );

   const wanted=[value,...aliases].map(fieldText);
   const matches=[];

   for(const f of candidates){
     if(!['checkbox','radio','dropdown'].includes(f.type))continue;
     if(!Array.isArray(f.values))continue;

     for(let i=0;i<f.values.length;i++){
       const option=f.values[i];
       const translated=f.translated_value?.[i];
       if(wanted.includes(fieldText(option))||
          (translated&&wanted.includes(fieldText(translated)))){
         matches.push({f,option});
       }
     }
   }

   if(matches.length!==1){
     unsupported.push(label+': '+value);
     return;
   }

   const {f,option}=matches[0];
   custom[String(f.id)]=f.type==='checkbox'?[option]:option;
 }

 match('Bedrooms',draft.beds,/\b(bedrooms?|bed rooms?|beds?)\b/,
   [draft.beds+' bedrooms',draft.beds+' beds']);

 match('Bathrooms',draft.baths,/\b(bathrooms?|bath rooms?|baths?|washrooms?)\b/,
   [draft.baths+' bathrooms',draft.baths+' baths']);

 match('Furnishing',draft.features,/\b(furnished|furnishing|furniture)\b/);

 if(draft.size){
   match('Property size',draft.size,/\b(size|area|land area|plot size)\b/);
 }

 return {custom,unsupported};
}


export default function SmartPropertySearch(){const [q,Q]=useState(''),[draft,D]=useState(null),[types,T]=useState([]),[catStatus,CS]=useState('idle'),[category,C]=useState(''),[cityRows,CR]=useState([]),[areaRows,AR]=useState([]),[locationStatus,LS]=useState('idle'),[applied,A]=useState(null),[items,I]=useState([]),[page,P]=useState(1),[more,M]=useState(false),[status,S]=useState('idle'),[err,E]=useState(''),[voice,V]=useState(''),[listening,L]=useState(false),[lang,Lang]=useState('en-PK'),[sort,Sort]=useState('new-to-old');const recognition=useRef(null),generation=useRef(0);const results=useRef(null);
useEffect(()=>()=>{recognition.current?.abort();generation.current++;},[]);
function change(k,v){D(d=>({...d,[k]:v,...(k==='city'?{area:'',areaId:''}:{}),...(k==='kind'||k==='purpose'?{}:{})}));if(k==='kind'||k==='purpose')C('');}
function interpret(refine=false){if(!q.trim())return;const parsed=parseSmart(q,refine&&draft?draft:blank);D({...parsed,purpose:parsed.purpose||'property-for-sale'});C('');E('');if(!refine){generation.current++;A(null);I([]);S('idle');} }
useEffect(()=>{if(!draft?.purpose)return;let active=true;T([]);C('');CS('loading');categories(draft.purpose).then(a=>{if(active){T(a);CS('ready')}}).catch(()=>{if(active)CS('error')});return()=>{active=false}},[draft?.purpose]);
useEffect(()=>{if(!draft||catStatus!=='ready')return;const k=draft.kind;if(!k)return;const match=types.find(t=>t.icon===k||(k==='apartment'&&t.icon==='flat'));C(match?.slug||'');},[draft?.kind,catStatus,types]);
useEffect(()=>{if(!draft?.city){CR([]);AR([]);LS('idle');return;}let active=true;LS('loading');CR([]);AR([]);const timer=setTimeout(async()=>{try{const d=rows(await getCitiesApi.getCities({search:draft.city}));if(!active)return;const found=d.data.filter(c=>norm(c.name)===norm(draft.city));CR(found);if(found.length===1){const a=rows(await getAreasApi.getAreas({city_id:found[0].id,...(draft.keyword?{search:draft.keyword}:{page:1})}));if(!active)return;AR(a.data);const exact=a.data.find(x=>norm(x.name)===norm(draft.keyword));if(exact)D(old=>old&&old.city===draft.city&&old.keyword===draft.keyword?{...old,area:exact.name,areaId:String(exact.id),keyword:''}:old);}if(active)LS('ready');}catch{if(active)LS('error')}},350);return()=>{active=false;clearTimeout(timer)}},[draft?.city,draft?.keyword]);
function speak(){if(listening){recognition.current?.stop();return}const API=window.SpeechRecognition||window.webkitSpeechRecognition;if(!API){V('Voice input is unavailable in this browser.');return}try{const r=new API();recognition.current=r;r.lang=lang;r.interimResults=false;r.onresult=e=>Q(e.results[0][0].transcript);r.onerror=()=>{V('Voice input failed. Check microphone permissions.');L(false)};r.onend=()=>L(false);r.start();L(true);V('')}catch{V('Voice input is unavailable.')}}
async function apply(e){e.preventDefault();if(!draft)return;const min=draft.min===''?null:Number(draft.min),max=draft.max===''?null:Number(draft.max);if([min,max].some(v=>v!==null&&(!Number.isFinite(v)||v<0))||(max!==null&&max<=0)||(min!==null&&max!==null&&min>max)){E('Enter a valid budget range.');return}if(draft.kind&&!category){E('Select a matching property category, or clear the detected property type to search all properties.');return}E('');
 const token=++generation.current;
 let mapped;
 try{
   mapped=await resolvePropertyFields(category||draft.purpose,draft);
 }catch(error){
   if(token===generation.current)E(error.message);
   return;
 }
 if(token!==generation.current)return;
 if(mapped.unsupported.length){
   E('Exact filters unavailable: '+mapped.unsupported.join(', ')+'. Edit these requirements before searching.');
   return;
 }
 const f={custom_fields:mapped.custom,category:category||draft.purpose,city:draft.city.trim(),areaId:draft.areaId,area:draft.area,query:draft.keyword.trim(),min_price:draft.min,max_price:draft.max};A(f);P(1);I([]);S('loading');request(f,1,sort);setTimeout(()=>results.current?.scrollIntoView({behavior:'smooth',block:'start'}),100);}
async function request(f,n,order){const g=++generation.current;S('loading');try{const d=rows(await allItemApi.getItems({category_slug:f.category,custom_fields:f.custom_fields,country:f.city?undefined:'Pakistan',city:f.areaId?undefined:f.city||undefined,area_id:f.areaId||undefined,search:f.query||undefined,min_price:f.min_price||undefined,max_price:f.max_price||undefined,sort_by:order,page:n,limit:12}));if(g!==generation.current)return;I(old=>n===1?d.data:[...new Map([...old,...d.data].map(x=>[x.id,x])).values()]);P(n);M(n<Number(d.last_page||1));S('ready')}catch{if(g===generation.current)S('error')}}
const marketplace=applied?searchPath(Object.fromEntries(Object.entries({
 ...applied,
 custom_fields:undefined,
 ...Object.fromEntries(Object.entries(applied.custom_fields||{}).map(([k,v])=>[k,Array.isArray(v)?v.join(','):v])),
 sort_by:sort
 }).filter(([,v])=>v))):'/property';
return <main className={`container ${s.page}`}><nav className={s.crumb}><Link href="/">Home</Link> / <Link href="/property">Property</Link> / Smart Property Search</nav><header className={s.hero}><h1>Find Your Property, <span>Your Way</span></h1><p>Describe what you need in English, Urdu or Roman Urdu.</p><form className={s.prompt} onSubmit={e=>{e.preventDefault();interpret(false)}}><textarea aria-label="Property requirements" maxLength={500} value={q} onChange={e=>Q(e.target.value)} placeholder="Find me a 5 Marla house in DHA Lahore under 2 crore…"/><div className={s.actions}><button type="button" className={s.secondary} onClick={speak} aria-pressed={listening}><Mic size={18}/>{listening?'Stop':'Voice'}</button><select aria-label="Voice language" value={lang} onChange={e=>Lang(e.target.value)}><option value="en-PK">English</option><option value="ur-PK">Urdu</option></select>{draft&&<button type="button" className={s.secondary} onClick={()=>interpret(true)} disabled={!q.trim()}>Refine</button>}<button className={s.primary} disabled={!q.trim()}><Search size={18}/> Find Property</button></div>{voice&&<p role="status">{voice}</p>}</form><div className={s.examples}>{examples.map(x=><button key={x} onClick={()=>Q(x)}>{x}</button>)}</div></header>
{draft&&<section className={s.panel}><h2>Detected requirements</h2><p>Review the details before searching. Buy is the default if no purpose is specified.</p><form onSubmit={apply}><div className={s.fields}><div><label>Purpose</label><PropertyFilterSelect label="Purpose" placeholder="Select purpose" Icon={House} value={draft.purpose} onChange={v=>change('purpose',v||'property-for-sale')} options={opts([['Buy','property-for-sale'],['Rent','property-for-rent']])}/></div><div><label>Property type</label><PropertyFilterSelect label="Property type" placeholder={catStatus==='loading'?'Loading types…':'All property types'} Icon={House} value={category} disabled={catStatus==='loading'} onChange={v=>{C(v);D(d=>({...d,kind:''}))}} options={types.map(t=>({label:t.label,value:t.slug,icon:t.icon}))}/>{draft.kind&&!category&&<small>Detected: {draft.kind}. Choose the matching category or <button type="button" onClick={()=>change('kind','')}>clear type</button>.</small>}</div><div><label>City</label><ToolLocationButton value={draft.city} onChange={v=>change('city',v)} placeholder="Any city in Pakistan" allowAll/></div><div><label>Area / Society</label><PropertyFilterSelect label="Area / Society" placeholder={locationStatus==='loading'?'Loading areas…':'Any area'} Icon={MapPin} value={draft.areaId} onChange={v=>D(d=>({...d,areaId:v,area:areaRows.find(a=>String(a.id)===v)?.name||'',keyword:v?'':d.keyword}))} options={[...(draft.areaId&&!areaRows.some(a=>String(a.id)===draft.areaId)?[{id:draft.areaId,name:draft.area}]:[]),...areaRows].filter(a=>a.id&&a.name).map(a=>({label:a.name,value:String(a.id)}))}/></div><div><label>Minimum price (PKR)</label><input type="number" min="0" value={draft.min} onChange={e=>change('min',e.target.value)}/></div><div><label>Maximum price (PKR)</label><input type="number" min="1" value={draft.max} onChange={e=>change('max',e.target.value)}/></div><div><label>Listing keyword</label><input value={draft.keyword} onChange={e=>change('keyword',e.target.value)} placeholder="Optional keyword"/></div></div>{catStatus==='error'&&<p role="alert">Property categories could not be loaded. <button type="button" onClick={()=>{change('kind','')}}>Search all property types</button></p>}{locationStatus==='error'&&<p>Area directory unavailable; city and keyword search remain available.</p>}
<div className={s.fields}>
 <div>
  <label htmlFor="smart-size">Property size</label>
  <input id="smart-size" value={draft.size||''}
   onChange={e=>change('size',e.target.value)}
   placeholder="e.g. 5 Marla"/>
 </div>
 <div>
  <label htmlFor="smart-beds">Bedrooms</label>
  <input id="smart-beds" type="number" min="0"
   value={draft.beds||''}
   onChange={e=>change('beds',e.target.value)}/>
 </div>
 <div>
  <label htmlFor="smart-baths">Bathrooms</label>
  <input id="smart-baths" type="number" min="0"
   value={draft.baths||''}
   onChange={e=>change('baths',e.target.value)}/>
 </div>
 <div>
  <label htmlFor="smart-furnishing">Furnishing</label>
  <select id="smart-furnishing" value={draft.features||''}
   onChange={e=>change('features',e.target.value)}>
   <option value="">Any</option>
   <option value="Furnished">Furnished</option>
   <option value="Unfurnished">Unfurnished</option>
   <option value="Semi Furnished">Semi Furnished</option>
  </select>
 </div>
</div>
<p>Additional requirements are matched against available property filters before searching.</p>
{err&&<p role="alert" className={s.notice}>{err}</p>}<button className={s.primary} disabled={catStatus==='loading'}><Search size={17}/> Show matching properties</button></form></section>}
{applied&&<section ref={results} className={s.panel}><div className={s.head}><h2>Matching Properties</h2><Link href={marketplace}>Open full marketplace <ArrowRight size={16}/></Link></div><p>Results use your submitted category, location, budget, keyword and supported property filters.</p><PropertyFilterSelect label="Sort results" placeholder="Newest" Icon={Wallet} value={sort} onChange={v=>{const next=v||'new-to-old';Sort(next);I([]);request(applied,1,next)}} options={opts([['Newest','new-to-old'],['Price low to high','price-low-to-high'],['Price high to low','price-high-to-low']])}/>{status==='error'&&<p role="alert">Listings unavailable. <button onClick={()=>request(applied,1,sort)}>Retry</button></p>}{status==='loading'&&<p role="status">Loading listings…</p>}{status==='ready'&&!items.length&&<p>No listings were returned for your selected requirements. Try adjusting the budget, location or property details.</p>}<div className={s.cards}>{items.map(x=><Link key={x.id} href={productSeoPath(x)} className={s.card}>{x.image?<img src={x.image} alt="" loading="lazy"/>:<div className={s.placeholder}><House size={30}/></div>}<div><strong>{x.formatted_price||money(x.price)}</strong><h3>{x.translated_item?.name||x.name||'Property listing'}</h3><p>{[x.area,x.city].filter(y=>typeof y==='string').join(', ')}</p></div></Link>)}</div>{more&&<button className={s.secondary} disabled={status==='loading'} onClick={()=>request(applied,page+1,sort)}>Load more</button>}</section>}
<section className={s.panel}><h2>How Smart Search Works</h2><div className={s.steps}>{[['describe','Describe','Tell us what you need.'],['understand','Understand','Review automatically detected requirements.'],['discover','Discover','Explore actual property listings.']].map(([icon,title,desc])=><article key={icon}><img src={'/smart-property-search/'+icon+'.svg'} width={56} height={56} alt=""/><h3>{title}</h3><p>{desc}</p></article>)}</div></section><section className={s.about}><img src="/smart-property-search/describe.svg" alt="" width={48} height={48}/><div><h2>About Smart Property Search</h2><p>Search using everyday language. Supported phrases are interpreted using local rules, not a paid AI service. Review the detected filters for accuracy.</p></div></section></main>}