'use client';
import {useEffect,useRef,useState} from 'react';
import {CarFront,ArrowLeftRight,Scale,ClipboardCheck,BarChart3} from 'lucide-react';
import Link from 'next/link';
import {allItemApi} from '@/utils/api';
import {scopeCategories,unpackListings,mergeItems,itemCategoryId} from '@/lib/marketplace-listing-scope';
import {productSeoPath} from '@/lib/seo-product-url';
import DetailedCarComparison from './DetailedCarComparison';
import styles from './CarComparisonHero.module.css';
const carNames=new Set(['cars','used cars','new cars','cars for sale','used cars for sale','new cars for sale']);
const title=i=>i?.translated_item?.name||i?.name||'Car';
const isCar=c=>carNames.has(String(c?.name||'').trim().toLowerCase())||carNames.has(String(c?.slug||'').replace(/-/g,' ').toLowerCase());
function descendants(cats,roots){const allowed=new Set(roots.map(c=>String(c.id)));let changed=true;while(changed){changed=false;for(const c of cats){if(allowed.has(String(c.parent_category_id))&&!allowed.has(String(c.id))){allowed.add(String(c.id));changed=true;}}}return allowed;}
async function fetchBatch(roots,allowed,cursor){const pages=await Promise.all(roots.filter(c=>cursor[c.id]).map(async c=>{const page=cursor[c.id];const p=unpackListings(await allItemApi.getItems({category_id:c.id,status:'approved',page}));return {id:c.id,next:Number(p.last_page||1)>page?page+1:null,items:p.data.filter(i=>i?.id!=null&&i.slug&&allowed.has(itemCategoryId(i)))};}));return {items:mergeItems([],pages.flatMap(p=>p.items)),next:{...cursor,...Object.fromEntries(pages.map(p=>[p.id,p.next]))}};}
const initial=()=>({roots:[],allowed:new Set(),items:[],next:{},loading:true,error:''});
const hasMore=s=>Object.values(s.next).some(Boolean);
export default function CarComparisonHero(){
 const [cars,setCars]=useState(initial),[selected,setSelected]=useState(['','','']),[result,setResult]=useState([]),[retry,setRetry]=useState(0);const generation=useRef(0);const busy=useRef({cars:false});
 useEffect(()=>{const g=++generation.current;busy.current={cars:false};setCars(initial());setSelected(['','','']);setResult([]);(async()=>{try{const cats=await scopeCategories('motors');const motorRoots=cats.filter(c=>[104,455].includes(Number(c.id)));const candidates=cats.filter(isCar);const carRoots=candidates.filter(c=>!candidates.some(p=>String(p.id)!==String(c.id)&&descendants(cats,[p]).has(String(c.id))));if(!motorRoots.length)throw Error('Motor categories unavailable');const load=async(roots,set)=>{const allowed=descendants(cats,roots);const cursor=Object.fromEntries(roots.map(c=>[c.id,1]));try{const b=await fetchBatch(roots,allowed,cursor);if(g===generation.current)set({roots,allowed,...b,loading:false,error:''});}catch{if(g===generation.current)set({roots,allowed,items:[],next:cursor,loading:false,error:'Listings could not be loaded. Please retry.'});}};await load(carRoots,setCars);}catch{if(g===generation.current){const error='Motor categories could not be loaded. Please retry.';setCars({...initial(),loading:false,error});}}})();return()=>{generation.current++;};},[retry]);
 async function more(state,set,key){if(busy.current[key]||state.loading||!hasMore(state))return;busy.current[key]=true;const g=generation.current;set(s=>({...s,loading:true,error:''}));try{const b=await fetchBatch(state.roots,state.allowed,state.next);if(g===generation.current)set(s=>({...s,items:mergeItems(s.items,b.items),next:b.next,loading:false}));}catch{if(g===generation.current)set(s=>({...s,loading:false,error:'Could not load listings. Please retry.'}));}finally{if(g===generation.current)busy.current[key]=false;}}
 const chosen=selected.filter(Boolean);const valid=Boolean(selected[0]&&selected[1]&&new Set(chosen).size===chosen.length&&chosen.every(id=>cars.items.some(i=>String(i.id)===id)));
 return <main className={styles.page}>
 <nav className={styles.crumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/motors">Motors</Link><span>›</span><span>Car Comparison</span></nav>
 <section className={styles.hero} aria-labelledby="comparison-title"><div className={styles.art} aria-hidden="true"/><h1 id="comparison-title">Car Comparison</h1>
 <form className={styles.form} onSubmit={e=>{e.preventDefault();if(valid)setResult(chosen.map(id=>cars.items.find(i=>String(i.id)===id)));}}>{['Select First Car','Select Second Car','Add Another (Optional)'].map((label,index)=>{const Icon=index===2?ArrowLeftRight:CarFront;return <label className={styles.field} key={label}><Icon aria-hidden="true"/><select aria-label={label} value={selected[index]} disabled={!cars.items.length} onChange={e=>{setSelected(prev=>prev.map((v,j)=>j===index?e.target.value:v));setResult([]);}}><option value="">{label}</option>{cars.items.map(i=><option key={i.id} value={String(i.id)} disabled={selected.some((v,j)=>j!==index&&v===String(i.id))}>{title(i)}{i.formatted_price?` — ${i.formatted_price}`:''}</option>)}</select></label>})}<button type="submit" disabled={!valid}><Scale/>Compare Cars</button></form>
 <div className={styles.benefits}><span><Scale/>Side-by-Side Comparison</span><span><ClipboardCheck/>Listing Details &amp; Prices</span><span><BarChart3/>Make a Smarter Choice</span></div></section>
 <div className={styles.status} role="status">{cars.loading?'Loading car listings…':cars.error?cars.error:cars.items.length<2?'Not enough real car listings are currently loaded for comparison.':'Select two or three available cars to compare their published details.'} {hasMore(cars)&&<button disabled={cars.loading} onClick={()=>more(cars,setCars,'cars')}>{cars.error?'Retry':'Load more cars into selectors'}</button>}{cars.error&&!hasMore(cars)&&<button onClick={()=>setRetry(v=>v+1)}>Retry</button>}</div>
 {result.length>=2&&<DetailedCarComparison key={result.map(i=>i.id).join('-')} cars={result}/>}
 </main>;
}
