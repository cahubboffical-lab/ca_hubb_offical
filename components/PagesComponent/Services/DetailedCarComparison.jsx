'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useSelector} from 'react-redux';
import {CurrentLanguageData} from '@/redux/reducer/languageSlice';
import {getFilteredCustomFields} from '@/utils';
import {allItemApi} from '@/utils/api';
import {unpackListings} from '@/lib/marketplace-listing-scope';
import {productSeoPath} from '@/lib/seo-product-url';
import CustomImage from '@/components/Common/CustomImage';
import Link from 'next/link';
import styles from './CarComparisonHero.module.css';

const schema = [
 ['Overview',['Price','Make','Model','Model Year','Variant','Condition','Mileage','Body Type','Color','Registration City','City','Assembly','Ownership']],
 ['Dimensions',['Overall Length','Overall Width','Overall Height','Wheelbase','Ground Clearance','Kerb Weight','Boot Space','Seating Capacity','Number of Doors']],
 ['Engine & Performance',['Engine Type','Engine Capacity','Horsepower','Torque','Number of Cylinders','Cylinder Configuration','Compression Ratio','Valves per Cylinder','Valve Mechanism','Fuel System','Maximum Speed','Acceleration','Battery Capacity','Electric Range','Motor Power']],
 ['Transmission',['Transmission','Gearbox','Drive Type']],
 ['Suspension, Steering & Brakes',['Front Suspension','Rear Suspension','Suspension','Steering Type','Power Assisted Steering','Minimum Turning Radius','Front Brakes','Rear Brakes','Brakes']],
 ['Wheels & Tyres',['Wheel Type','Wheel Size','Tyre Size','PCD','Spare Wheel']],
 ['Fuel Consumption',['Fuel Type','Fuel Tank Capacity','City Fuel Average','Highway Fuel Average','Combined Fuel Average']],
 ['Safety',['Airbags','ABS','Electronic Brakeforce Distribution','Stability Control','Traction Control','Hill Assist','Immobilizer','ISOFIX','Child Lock','Seat Belts','Collision Warning','Lane Assist','Blind Spot Monitoring']],
 ['Exterior',['Headlights','Fog Lights','Daytime Running Lights','Sunroof','Side Mirrors','Rear Wiper','Spoiler']],
 ['Entertainment & Communications',['Infotainment','Display Size','Speakers','Bluetooth','USB','Android Auto','Apple CarPlay','Navigation']],
 ['Comfort & Convenience',['Air Conditioning','Climate Control','Cruise Control','Power Windows','Power Locks','Keyless Entry','Push Start','Reverse Camera','Parking Sensors','Seat Material','Power Seats','Heated Seats','Armrest','Cup Holders']],
 ['Other Specifications',[]]
];
const norm=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases={'manufacturing year':'model year','year':'model year','fuel':'fuel type','transmission type':'transmission','engine cc':'engine capacity','displacement':'engine capacity','km driven':'mileage','kilometers driven':'mileage','kilometres driven':'mileage','brand':'make','colour':'color','wheel base':'wheelbase','no of doors':'number of doors','no of cylinders':'number of cylinders','horse power':'horsepower','max speed':'maximum speed','no of airbags':'airbags','number of airbags':'airbags','tire size':'tyre size','boot capacity':'boot space','fuel average':'combined fuel average','ac':'air conditioning','reverse parking camera':'reverse camera','registration':'registration city'};
const clean=v=>Array.isArray(v)?v.map(clean).filter(x=>x!==null).join(', ')||null:typeof v==='boolean'?(v?'Yes':'No'):typeof v==='number'&&Number.isFinite(v)?String(v):typeof v==='string'&&v.trim()&&!/^(?:not provided|not available|n\/a|unknown|null|undefined|[-–—]+)$/i.test(v.trim())?v.trim():null;
const name=i=>i?.translated_item?.name||i?.name||'Car';
const price=i=>i.formatted_price|| (i.price!=null?'PKR '+i.price:null);
function fields(item,language){
 const map=new Map();
 const put=(label,value)=>{const v=clean(value);const n=norm(label);const key=aliases[n]||n;if(key&&v!==null&&!map.has(key))map.set(key,{label:key===n?label:key.replace(/\b\w/g,c=>c.toUpperCase()),value:v});};
 for(const f of getFilteredCustomFields(item.all_translated_custom_fields,language)){
  if(!f||f.type==='fileinput')continue;
  put(f.translated_name||f.name,f.translated_selected_values ?? f.value);
 }
 // Only values explicitly supplied by the listing, never guessed from title/description.
 for(const [label,key] of [['Make','make'],['Model','model'],['Model Year','year'],['Variant','variant'],['Condition','condition'],['Mileage','mileage'],['Fuel Type','fuel_type'],['Transmission','transmission'],['Engine Capacity','engine_capacity']])put(label,item[key]);
 put('City',item.city);put('Price',price(item));
 for(const [,labels] of schema)for(const label of labels){const key=norm(label).replace(/ /g,'_');put(label,item[key]);}
 return map;
}
export default function DetailedCarComparison({cars}){
 const language=useSelector(CurrentLanguageData)?.id;
 const [details,setDetails]=useState(cars),[loading,setLoading]=useState(true),[failed,setFailed]=useState(0),[hide,setHide]=useState(false),[retry,setRetry]=useState(0);
 const section=useRef(null);
 useEffect(()=>{section.current?.scrollIntoView({behavior:'smooth',block:'start'});},[]);
 useEffect(()=>{let active=true;setLoading(true);setFailed(0);Promise.allSettled(cars.map(async car=>{const p=unpackListings(await allItemApi.getItems({slug:car.slug}));const item=p.data.find(i=>String(i.id)===String(car.id));if(!item)throw Error('Listing unavailable');return {...car,...item};})).then(results=>{if(active){setDetails(results.map((r,i)=>r.status==='fulfilled'?r.value:cars[i]));setFailed(results.filter(r=>r.status==='rejected').length);setLoading(false);}});return()=>{active=false;};},[cars,retry]);
 const sections=useMemo(()=>{
  const maps=details.map(i=>fields(i,language));
  const used=new Set();
  const makeRow=(key,label)=>({key,label,values:maps.map(m=>m.get(key)?.value??null)});
  const visible=r=>r.values.some(v=>v!==null)&&(!hide||!r.values.every(v=>v!==null)||!r.values.every(v=>norm(v)===norm(r.values[0])));
  const rows=schema.map(([label,labels])=>({label,rows:labels.map(text=>{const key=norm(text);used.add(key);return makeRow(key,text);}).filter(visible)}));
  const extras=new Map();maps.forEach(m=>m.forEach((v,k)=>{if(!used.has(k))extras.set(k,v.label);}));
  extras.forEach((label,key)=>{const r=makeRow(key,label);if(visible(r))rows[rows.length-1].rows.push(r);});
  return rows.filter(g=>g.rows.length>0);
 },[details,language,hide]);
 return <section ref={section} className={`${styles.results} ${styles.detailed}`} aria-label="Car comparison results">
 <header className={styles.resultHeading}><div><h2>{details.map(name).join(' vs ')}</h2><p>Compare actual seller listings side by side.</p></div><label className={styles.toggle}><input type="checkbox" checked={hide} onChange={e=>setHide(e.target.checked)}/> Hide common specifications</label></header>
 {loading&&<p role="status">Loading full listing specifications…</p>}{!loading&&failed>0&&<p role="alert">Some listing details could not be refreshed. Showing available listing data. <button type="button" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>}
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:16}} aria-label="Compared cars">{details.map(i=><article key={i.id} style={{minWidth:0,display:'flex',flexDirection:'column',alignItems:'center',textAlign:'center',padding:16,border:'1px solid #d9e1ea',borderRadius:12,background:'#f7f9fb'}}><div style={{width:'100%',height:'clamp(180px,22vw,280px)',display:'flex',alignItems:'center',justifyContent:'center',background:'#fff',borderRadius:8,overflow:'hidden'}}><CustomImage key={i.image||i.id} src={i.image} alt={name(i)} width={520} height={280} style={{width:'100%',height:'100%',objectFit:'contain',objectPosition:'center',display:'block'}}/></div><h3 style={{fontSize:18,fontWeight:700,margin:'14px 0 10px',overflowWrap:'anywhere'}}>{name(i)}</h3><p className={styles.carPrice} style={{marginTop:'auto'}}>{price(i)||'-'}</p><Link className={styles.viewCar} href={productSeoPath(i)}>View Listing</Link></article>)}</div>
 <nav className={styles.specNav} aria-label="Specification categories">{sections.map(g=><a key={g.label} href={'#spec-'+norm(g.label).replace(/ /g,'-')}>{g.label}</a>)}<a href="#spec-description">Seller Description</a></nav>
 <p className={styles.dataNote}>Only specifications available for at least one selected car are shown. “-” means the listing does not supply that value.</p>
 {sections.map(g=><section key={g.label} id={'spec-'+norm(g.label).replace(/ /g,'-')} className={styles.specGroup}><h3>{g.label}</h3><div className={styles.compareScroll}><table className={styles.compareTable}><thead><tr><th scope="col">Specification</th>{details.map(i=><th scope="col" key={i.id}>{name(i)}</th>)}</tr></thead><tbody>{g.rows.length===0&&<tr><td colSpan={details.length+1}>All available specifications in this section are common.</td></tr>}{g.rows.map(r=><tr key={r.key}><th scope="row">{r.label}</th>{r.values.map((v,j)=><td key={details[j].id} className={v===null?styles.missing:undefined}>{v??'-'}</td>)}</tr>)}</tbody></table></div></section>)}
 {sections.length===0&&<p>No matching structured specifications are available.</p>}
 <section id="spec-description" className={styles.specGroup}><h3>Seller Description</h3><div className={styles.compareScroll}><table className={styles.compareTable}><thead><tr><th scope="col">Listing details</th>{details.map(i=><th scope="col" key={i.id}>{name(i)}</th>)}</tr></thead><tbody><tr><th scope="row">Description</th>{details.map(i=><td key={i.id} className={styles.description}>{clean(i.translated_item?.description||i.description)||'-'}</td>)}</tr></tbody></table></div></section>
 </section>;
}
