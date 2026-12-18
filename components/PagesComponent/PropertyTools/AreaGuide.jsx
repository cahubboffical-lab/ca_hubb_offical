"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import dynamic from 'next/dynamic';
import {MapPin, Building2, Search, ArrowRight, School, Hospital, ShoppingBag, Trees, Landmark, Utensils, House, MapPinned, Info} from 'lucide-react';
import PropertyFilterSelect from '../Home/PropertyFilterSelect';
import ToolLocationButton from './ToolLocationButton';
import {getCoutriesApi,getStatesApi,getCitiesApi,getAreasApi,allItemApi} from '@/utils/api';
import {searchPath} from '@/lib/seo-search-url';
import {productSeoPath} from '@/lib/seo-product-url';
import s from './AreaGuide.module.css';
const AreaMap=dynamic(()=>import('./AreaGuideMap'),{ssr:false,loading:()=> <p>Loading map…</p>});
const base='/property/tools/area-guide';
const cities=[{name:'Lahore',state:'Punjab',slug:'lahore'},{name:'Islamabad',state:'Islamabad',slug:'islamabad'},{name:'Karachi',state:'Sindh',slug:'karachi'}];
function getGuideCity(key){
    const fixed=cities.find(c=>c.slug===key);
    if(fixed)return fixed;
    const match=String(key||'').match(/^city-(\d+)--(.+)$/);
    if(!match)return undefined;
    try{
      return {
        id:match[1],
        name:decodeURIComponent(match[2]),
        slug:key
      };
    }catch{return undefined;}
  }
  const facilities=[[School,'Schools'],[Hospital,'Hospitals'],[ShoppingBag,'Markets'],[Trees,'Parks'],[Landmark,'Mosques'],[Utensils,'Restaurants']];
const normal=x=>String(x||'').trim().toLowerCase();
const opts=rows=>rows.map(x=>({label:x.name,value:String(x.id)}));
function unpack(res){if(res?.data?.error!==false||!Array.isArray(res?.data?.data?.data))throw Error('Location data is unavailable.');return res.data.data;}
async function find(call, name) {
    const searched = unpack(await call({search: name}));

    const match = searched.data.find(
        x => normal(x.name) === normal(name)
    );

    if (match) return match;

    for (let page = 1; page <= 100; page++) {
        const d = unpack(await call({page}));

        const found = d.data.find(
            x => normal(x.name) === normal(name)
        );

        if (found) return found;

        if (!d.data.length || page >= Number(d.last_page || 1)) {
            break;
        }
    }

    return null;
}
async function resolveCity(c){if(c.id)return c;const country=await find(p=>getCoutriesApi.getCoutries(p),'Pakistan');if(!country)throw Error('Pakistan was not found in the location directory.');let state=await find(p=>getStatesApi.getStates({...p,country_id:country.id}),c.state);if(!state&&c.slug==='islamabad')state=await find(p=>getStatesApi.getStates({...p,country_id:country.id}),'Islamabad Capital Territory');if(!state)throw Error('Province not found in the location directory.');const city=await find(p=>getCitiesApi.getCities({...p,state_id:state.id}),c.name);if(!city)throw Error('City not found in the location directory.');return city;}
const areaPath=(c,a)=>`${base}/${c.slug}/${encodeURIComponent(String(a.id))}?${new URLSearchParams({name:a.name})}`;
const mapLink=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
function Crumb({city,area}){return <nav className={s.crumb}><Link href="/">Home</Link> / <Link href="/property">Property</Link> / <Link href={base}>Area Guide</Link>{city&&<> / <Link href={`${base}/${city.slug}`}>{city.name}</Link></>}{area&&<> / {area}</>}</nav>}
function CityCards({choose}){return <section className={s.section}><h2>Explore Areas by City</h2><div className={s.cards}>{cities.map(c=><Link key={c.slug} href={`${base}/${c.slug}`} className={s.cityCard} onClick={choose?e=>{e.preventDefault();choose(c.slug);}:undefined}><div className={s.cityArt}><Building2 size={42}/></div><div className={s.cardBody}><h3>{c.name}</h3><p>Explore neighborhoods</p><span>Explore city <ArrowRight size={16}/></span></div></Link>)}</div></section>}
function AreaCards({rows,city}){return <div className={s.cards}>{rows.map(a=><Link key={a.id} href={areaPath(city,a)} className={s.areaCard}><div className={s.areaArt}><MapPinned size={34}/></div><div className={s.cardBody}><h3>{a.name}</h3><p><MapPin size={14}/> {city.name}, Pakistan</p><span>Explore area <ArrowRight size={16}/></span></div></Link>)}</div>}
export default function AreaGuide({citySlug='',areaId=''}){const router=useRouter();const initial=getGuideCity(citySlug);const [cityKey,setCity]=useState(initial?.slug||'');const city=getGuideCity(cityKey);const [record,setRecord]=useState(null),[rows,setRows]=useState([]),[page,setPage]=useState(1),[more,setMore]=useState(false),[selected,setSelected]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[reload,setReload]=useState(0);const detail=Boolean(areaId);const [area,setArea]=useState(null);
useEffect(()=>{setCity(initial?.slug||'');},[citySlug]);
useEffect(()=>{let active=true;setLoading(true);setRows([]);setSelected('');setRecord(null);setArea(null);setError('');setMore(false);setPage(1);if(!city){setLoading(false);return;} (async()=>{try{const c=await resolveCity(city);if(!active)return;setRecord(c);if(!detail)return;if(detail){const name=new URLSearchParams(window.location.search).get('name')||'';let found=null;for(let p=1;p<=5;p++){const d=unpack(await getAreasApi.getAreas({city_id:c.id,search:name||undefined,page:p}));if(!active)return;found=d.data.find(x=>String(x.id)===String(areaId));if(found||Number(d.last_page)<=p)break;}if(!found)throw Error('Area could not be found. Return to the city guide and select it again.');setArea(found);}else{const d=unpack(await getAreasApi.getAreas({city_id:c.id,page:1}));if(!active)return;setRows(d.data);setMore(Number(d.last_page)>1);}}catch(e){if(active)setError(e.message||'Unable to load locations.');}finally{if(active)setLoading(false);}})();return()=>{active=false};},[cityKey,areaId,detail,reload]);
async function loadAreas(search='',next=1){if(!record||loading)return;const current=record.id;setLoading(true);setError('');try{const d=unpack(await getAreasApi.getAreas({city_id:current,page:next,...(search?{search}:{})}));setRows(old=>next===1?d.data:[...new Map([...old,...d.data].map(x=>[x.id,x])).values()]);setPage(next);setMore(Number(d.last_page)>next);if(next===1)setSelected('');}catch(e){setError(e.message||'Unable to load areas.');}finally{setLoading(false);}}
function changeCity(v,data){
    let key=v;
    if(data?.cityId && data?.city){
      key='city-'+String(data.cityId)+'--'+encodeURIComponent(data.city.trim());
    }
    if(key && key!==cityKey){
      setQuery('');
      setSelected('');
      setRows([]);
      setCity(key);
    }
  }
if(citySlug&&!initial)return <main className={s.page}><Crumb/><h1>City not found</h1><Link href={base}>Return to Area Guide</Link></main>;
if(detail)return <main className={s.page}><Crumb city={city} area={area?.name}/>{loading?<p role="status">Loading area information…</p>:error?<div role="alert" className={s.notice}>{error} <Link href={`${base}/${city.slug}`}>Back to city</Link></div>:area&&<AreaDetails city={city} area={area}/>}</main>;
return <main className={s.page}><Crumb city={citySlug?city:undefined}/><header className={s.hero}><h1>Explore Pakistan’s <span>Best Areas</span></h1><p>Discover neighborhoods, explore local facilities and find the right place to live.</p><form className={s.search} onSubmit={e=>{
    e.preventDefault();
    if(city)router.push(base+'/'+city.slug);
  }}><div><ToolLocationButton value={cityKey} onChange={changeCity} dynamicCities={true} options={Array.from(
    new Map([...cities,...(city?[city]:[])].map(c=>[c.slug,c])).values()
  ).map(c=>({label:c.name,value:c.slug}))}/></div><button className={s.primary} disabled={!city}>
    <Search size={18}/> Explore City
  </button></form></header>
{!citySlug&&<CityCards/>}
  {city&&citySlug&&<CityOverview city={city} record={record}/>}
  <section className={s.section}><h2>Find the Right Neighborhood</h2><div className={s.facilities}>{facilities.slice(0,4).map(([Icon,name])=><article key={name}><div><img src={"/area-guide-icons/"+name.toLowerCase()+".svg"} alt="" width={48} height={48}/></div><h3>{name}</h3><p>Explore local {name.toLowerCase()}.</p></article>)}</div></section><section className={s.about}><img src="/area-guide-icons/about.svg" alt="" width={48} height={48}/><div><h2>About CA HUBB Area Guide</h2><p>Discover localities, explore nearby amenities and browse available properties using the CA HUBB location directory.</p></div></section></main>;
}
function AreaDetails({city,area}){const [purpose,setPurpose]=useState('property-for-sale'),[items,setItems]=useState([]),[status,setStatus]=useState('loading'),[tab,setTab]=useState('Overview');const where=`${area.name}, ${city.name}, Pakistan`;const params={category:purpose,city:city.name,area:area.name,areaId:String(area.id)};const href=searchPath(params);const lat=Number(area.latitude),lng=Number(area.longitude);const valid=area.latitude!=null&&area.longitude!=null&&String(area.latitude).trim()!==''&&String(area.longitude).trim()!==''&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&!(lat===0&&lng===0);
useEffect(()=>{let active=true;setStatus('loading');setItems([]);allItemApi.getItems({category_slug:purpose,area_id:area.id,page:1,limit:6}).then(res=>{if(!active)return;const d=unpack(res);setItems(d.data.slice(0,6));setStatus('ready');}).catch(()=>{if(active)setStatus('error');});return()=>{active=false};},[purpose,area.id]);
function jump(name,id){setTab(name);document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});}
return <><header className={s.detailHero}><div><h1>{area.name} <span>Area Guide</span></h1><p><MapPin size={18}/> {city.name}, Pakistan</p><a className={s.primary} href={mapLink(where)} target="_blank" rel="noopener noreferrer">Open in Maps <ArrowRight size={16}/></a></div><div className={s.detailArt}><MapPinned size={76}/></div></header><nav className={s.tabs}>{[['Overview','area-overview'],['Location','area-location'],['Facilities','area-facilities'],['Properties','area-properties']].map(([name,id])=><button key={name} aria-pressed={tab===name} onClick={()=>jump(name,id)}>{name}</button>)}</nav><section id="area-overview" className={s.section}><h2>About {area.name}</h2><p>{area.name} is listed in the CA HUBB location directory for {city.name}. Explore its location, nearby facilities and available property listings below.</p></section><section id="area-location" className={s.section}><h2>Location</h2>{valid?<AreaMap key={area.id} lat={lat} lng={lng} name={area.name}/>:<div className={s.notice}>Map coordinates are not available in the location directory. <a href={mapLink(where)} target="_blank" rel="noopener noreferrer">Search this area in Maps</a></div>}</section><section id="area-facilities" className={s.section}><h2>Nearby Facilities</h2><p>Open Maps to find current facilities around this area.</p><div className={s.facilities}>{facilities.map(([Icon,name])=><a key={name} href={mapLink(`${name} near ${where}`)} target="_blank" rel="noopener noreferrer"><div><img src={"/area-guide-icons/"+name.toLowerCase()+".svg"} alt="" width={48} height={48}/></div><h3>{name}</h3><span>Find nearby <ArrowRight size={14}/></span></a>)}</div></section><section id="area-properties" className={s.section}><div className={s.sectionHead}><h2>Properties in {area.name}</h2><div className={s.tabs}>{[['Buy','property-for-sale'],['Rent','property-for-rent']].map(([label,v])=><button key={v} aria-pressed={purpose===v} onClick={()=>setPurpose(v)}>{label}</button>)}</div></div>{status==='loading'?<p role="status">Loading listings…</p>:status==='error'?<p role="alert">Listings could not be loaded. Use View all properties to search the marketplace.</p>:!items.length?<p>No matching listings currently returned.</p>:<div className={s.cards}>{items.map(item=><Link key={item.id} href={productSeoPath(item)} className={s.listing}>{item.image?<img src={item.image} alt="" loading="lazy"/>:<div className={s.areaArt}><House size={36}/></div>}<div className={s.cardBody}><strong>{item.formatted_price||'Price on request'}</strong><h3>{item.translated_item?.name||item.name||'Property listing'}</h3><p>{where}</p></div></Link>)}</div>}<Link href={href} className={s.more}>View all {purpose==='property-for-sale'?'properties for sale':'rental properties'} <ArrowRight size={16}/></Link></section></>;
}


function CityOverview({city,record}){
  const where=city.name+', Pakistan';
  const lat=Number(record?.latitude);
  const lng=Number(record?.longitude);

  const valid=
    record?.latitude!=null &&
    record?.longitude!=null &&
    String(record.latitude).trim()!=='' &&
    String(record.longitude).trim()!=='' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat)<=90 &&
    Math.abs(lng)<=180 &&
    !(lat===0&&lng===0);

  return <>
    <section className={s.section}>
      <h2>About {city.name}</h2>
      <p>Explore local facilities, discover locations and browse available properties in {city.name}, Pakistan.</p>
    </section>

    <section className={s.section}>
      <h2>City Location</h2>
      {valid
        ? <AreaMap key={city.slug} lat={lat} lng={lng} name={city.name}/>
        : <a className={s.primary} href={mapLink(where)}
            target="_blank" rel="noopener noreferrer">
            Explore City on Maps <ArrowRight size={16}/>
          </a>}
    </section>

    <section className={s.section}>
      <h2>Nearby Facilities</h2>
      <div className={s.facilities}>
        {facilities.map(([Icon,name])=>
          <a key={name}
            href={mapLink(name+' in '+where)}
            target="_blank" rel="noopener noreferrer">
            <div>
              <img src={'/area-guide-icons/'+name.toLowerCase()+'.svg'}
                alt="" width={48} height={48}/>
            </div>
            <h3>{name}</h3>
            <span>Explore <ArrowRight size={14}/></span>
          </a>
        )}
      </div>
    </section>

    <section className={s.section}>
      <h2>Properties in {city.name}</h2>
      <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
        <Link className={s.primary}
          href={searchPath({category:'property-for-sale',city:city.name})}>
          Properties for Sale <ArrowRight size={16}/>
        </Link>
        <Link className={s.primary}
          href={searchPath({category:'property-for-rent',city:city.name})}>
          Properties for Rent <ArrowRight size={16}/>
        </Link>
      </div>
    </section>
  </>;
}
