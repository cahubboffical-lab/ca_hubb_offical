"use client";
import {useEffect,useState,useMemo} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {MapPin,MapPinned,Layers,Search,Bookmark,Share2,Navigation,X,ChevronRight,ArrowLeft} from 'lucide-react';
import {getCoutriesApi,getStatesApi,getCitiesApi,getAreasApi} from '@/utils/api';
import s from './PlotFinder.module.css';
const Map=dynamic(()=>import('./PlotFinderMap'),{ssr:false,loading:()=> <div className={s.loading}>Loading map…</div>});
const norm=x=>String(x??'').trim().toLowerCase();
const key=f=>String(f.properties.id);
const pakistan=[30.3753,69.3451];
const centers={lahore:[31.5204,74.3587],islamabad:[33.6844,73.0479],rawalpindi:[33.5651,73.0169],karachi:[24.8607,67.0011]};
function coords(r){const a=r?.latitude??r?.lat,b=r?.longitude??r?.lng??r?.lon??r?.long;if(a==null||b==null||String(a).trim()===''||String(b).trim()==='')return null;const lat=Number(a),lng=Number(b);return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat!==0||lng!==0)?[lat,lng]:null;}
async function pages(call,active){let rows=[];for(let page=1;page<=100;page++){if(!active())return rows;const r=await call(page);const d=r?.data?.data;if(r?.data?.error===true||!Array.isArray(d?.data))throw Error('Location directory unavailable.');rows.push(...d.data);if(page>=Number(d.last_page||1)||!d.data.length)return rows;}throw Error('Location directory exceeds the current pagination limit.');}
const majorCities = [
      'lahore','karachi','islamabad','rawalpindi',
      'faisalabad','multan','peshawar','quetta',
      'gujranwala','sialkot','hyderabad','bahawalpur',
      'sargodha','sukkur','abbottabad','mardan'
    ];

    const sorted=rows=>[...rows].sort((a,b)=>a.name.localeCompare(b.name));

    const cityRank = name => {
      const i = majorCities.indexOf(norm(name));
      return i < 0 ? 999 : i;
    };

    const sortCities = rows => [...rows].sort((a,b)=>
      cityRank(a.name)-cityRank(b.name) ||
      a.name.localeCompare(b.name)
    );

    const validCity = c => {
      const name = norm(c.name);
      const type = norm(c.type || c.location_type);
      const point = coords(c);

      if (!name || /\b(district|division|province|tehsil|taluka)\b/i.test(name)) return false;
      if (['district','division','province','tehsil','taluka'].includes(type)) return false;

      if (point && (
        point[0] < 23.5 || point[0] > 37.5 ||
        point[1] < 60.5 || point[1] > 78.5
      )) return false;

      return true;
    };
const matches=(v,q)=>norm(v).includes(norm(q));
function SearchList({label,placeholder,rows,value,onPick,onClear,busy,error,render,query,setQuery,open,setOpen}){return <div className={s.searchBox}><div className={s.inputRow}><Search size={17}/><input aria-label={label} placeholder={placeholder} value={value||query} onFocus={()=>{if(!value)setOpen(true)}} readOnly={Boolean(value)} onChange={e=>{setQuery(e.target.value);setOpen(true)}}/>{value?<button aria-label={'Clear '+label} onClick={onClear}><X size={17}/></button>:<button aria-label={'Toggle '+label} aria-expanded={open} onClick={()=>setOpen(!open)}><ChevronRight size={17}/></button>}</div>{open&&!value&&<div className={s.options}>{busy&&<p>Loading…</p>}{error&&<p role="alert">{error}</p>}{!busy&&!error&&!rows.length&&<p>No matching records.</p>}{rows.map(r=><button key={r.id} onClick={()=>onPick(r)}>{render(r)}</button>)}</div>}</div>}

// CAHUBB_PLOT_PERFORMANCE_V3

let cityCache = null;
const societyCache = new globalThis.Map();

async function concurrent(items, limit, task) {
    let cursor = 0;

    await Promise.all(
        Array.from(
            {length: Math.min(limit, items.length)},
            async () => {
                while (cursor < items.length) {
                    const index = cursor++;
                    await task(items[index]);
                }
            }
        )
    );
}

async function progressivePages(call, active, publish) {
    let rows = [];

    for (let page = 1; page <= 100; page++) {
        if (!active()) return rows;

        const response = await call(page);
        const d = response?.data?.data;

        if (
            response?.data?.error === true ||
            !Array.isArray(d?.data)
        ) {
            throw Error('Location directory unavailable.');
        }

        rows = [...rows, ...d.data];

        if (active()) publish(rows);

        if (
            page >= Number(d.last_page || 1) ||
            !d.data.length
        ) return rows;
    }

    throw Error('Location pagination limit reached.');
}

function uniqueLocations(rows) {
    return sorted([
        ...new globalThis.Map(
            rows.filter(x => x.id && x.name)
                .map(x => [String(x.id), x])
        ).values()
    ]);
}

export default function PlotFinder(){
 const [city,setCity]=useState({name:'Lahore',id:null,defaultPending:true}),[society,setSociety]=useState(null),[selected,setSelected]=useState(null),[features,setFeatures]=useState([]),[dataStatus,setDataStatus]=useState('loading'),[cityOpen,setCityOpen]=useState(false),[cityQuery,setCityQuery]=useState(''),[cities,setCities]=useState([]),[cityStatus,setCityStatus]=useState('idle'),[cityRetry,setCityRetry]=useState(0),[areas,setAreas]=useState([]),[areaStatus,setAreaStatus]=useState('idle'),[areaRetry,setAreaRetry]=useState(0),[areaQuery,setAreaQuery]=useState(''),[areaOpen,setAreaOpen]=useState(false),[plotQuery,setPlotQuery]=useState(''),[plotOpen,setPlotOpen]=useState(false),[sat,setSat]=useState(false),[overlay,setOverlay]=useState(true),[saved,setSaved]=useState([]),[collections,setCollections]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{let active=true;fetch('/plot-finder/plots.geojson').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(d.type!=='FeatureCollection'||!Array.isArray(d.features))throw Error();const valid=d.features.filter(f=>f.type==='Feature'&&['Polygon','MultiPolygon'].includes(f.geometry?.type)&&f.properties?.id&&f.properties?.city&&f.properties?.society&&f.properties?.plotNumber&&f.properties?.source);if(!active)return;setFeatures(valid);setDataStatus('ready');const id=new URLSearchParams(window.location.search).get('plot');const f=valid.find(f=>key(f)===id);if(f){const p=f.properties;setCity({name:p.city,id:p.cityId||null});setSociety({name:p.society,id:p.societyId||null});setSelected(f)}}).catch(()=>{if(active)setDataStatus('error')});try{const x=JSON.parse(localStorage.getItem('cahubb-plot-collections')||'[]');if(Array.isArray(x))setSaved(x)}catch{}return()=>{active=false}},[]);
 useEffect(() => {
    if (!cityOpen && !city?.defaultPending) return;

    if (cityCache) {
        setCities(cityCache);
        setCityStatus('ready');
        return;
    }

    let active = true;
    setCityStatus('loading');

    (async () => {
        try {
            const countries = await pages(
                page => getCoutriesApi.getCoutries({page}),
                () => active
            );

            const pk = countries.find(
                c => norm(c.name) === 'pakistan'
            );

            if (!pk) throw Error('Pakistan not found.');

            const states = await pages(
                page => getStatesApi.getStates({
                    country_id: pk.id, page
                }),
                () => active
            );

            let all = [];

            await concurrent(states, 3, async state => {
                let previous = 0;

                await progressivePages(
                    page => getCitiesApi.getCities({
                        state_id: state.id, page
                    }),
                    () => active,
                    rows => {
                        all.push(...rows.slice(previous));
                        previous = rows.length;

                        if (active) {
                            setCities(sortCities(uniqueLocations(all).filter(validCity)));
                        }
                    }
                );
            });

            if (active) {
                cityCache = sortCities(uniqueLocations(all).filter(validCity));
                setCities(cityCache);
                setCityStatus('ready');
            }

        } catch (error) {
            console.error("[Plot Finder] City loading failed", {
                message: error?.message,
                status: error?.response?.status,
                endpoint: error?.config?.url
            });
            if (active) setCityStatus('error');
        }
    })();

    return () => {active = false};
}, [cityOpen, cityRetry, city?.defaultPending]);
useEffect(() => {
    const lahore = cities.find(c => norm(c.name) === 'lahore');
    if (!lahore) return;
    setCity(previous =>
        previous?.defaultPending ? lahore : previous
    );
}, [cities]);

 useEffect(() => {
    if (!city?.id) {
        setAreas([]);
        setAreaStatus('idle');
        return;
    }

    if (society) return;

    let active = true;
    const search = areaQuery.trim();
    const cacheKey = `${city.id}:${norm(search)}`;

    if (societyCache.has(cacheKey)) {
        setAreas(societyCache.get(cacheKey));
        setAreaStatus('ready');
        return;
    }

    setAreas([]);
    setAreaStatus('loading');

    const timer = setTimeout(async () => {
        try {
            const response = await getAreasApi.getAreas({
                city_id: city.id,
                ...(search ? {search} : {page: 1})
            });

            if (!active) return;

            const data = response?.data?.data;

            if (
                response?.data?.error === true ||
                !Array.isArray(data?.data)
            ) {
                throw Error('Unable to load societies.');
            }

            const result = uniqueLocations(data.data);

            if (societyCache.size >= 150) {
                societyCache.delete(
                    societyCache.keys().next().value
                );
            }

            societyCache.set(cacheKey, result);

            setAreas(result);
            setAreaStatus('ready');

        } catch {
            if (active) setAreaStatus('error');
        }
    }, search ? 350 : 0);

    return () => {
        active = false;
        clearTimeout(timer);
    };
}, [city?.id, areaQuery, areaRetry, society]);
 const [mapSearch,setMapSearch]=useState(null);

 async function searchMap(){
     const query=areaQuery.trim();
     if(!city?.name||query.length<2)return;

     const searchKey=JSON.stringify([city.name,query]);

     setMapSearch({
         key:searchKey,
         busy:true,
         items:[],
         error:''
     });

     try{
         const params=new URLSearchParams({
             q:query,
             city:city.name
         });

         const response=await fetch(
             '/api/plot-location-search?'+params
         );

         const data=await response.json();

         if(!response.ok){
             throw Error(data.error||'Map search unavailable.');
         }

         setMapSearch(previous=>
             previous?.key===searchKey
             ? {
                 key:searchKey,
                 busy:false,
                 items:data.items||[],
                 error:''
               }
             : previous
         );
     }catch(error){
         setMapSearch(previous=>
             previous?.key===searchKey
             ? {
                 key:searchKey,
                 busy:false,
                 items:[],
                 error:error.message
               }
             : previous
         );
     }
 }

 useEffect(()=>{
     setMapSearch(null);
 },[city?.name,areaQuery,society]);

 const activeMapSearch=
     mapSearch?.key===JSON.stringify([
         city?.name,areaQuery.trim()
     ]) ? mapSearch : null;

 const [addresses,setAddresses]=useState([]);
 const [addressSelected,setAddressSelected]=useState(null);

 useEffect(()=>{
     let active=true;
     fetch('/plot-finder/addresses.geojson')
         .then(r=>r.ok?r.json():null)
         .then(d=>{
             if(active&&Array.isArray(d?.features)){
                 setAddresses(d.features);
             }
         })
         .catch(()=>{});
     return()=>{active=false};
 },[]);

 useEffect(()=>{
     setAddressSelected(null);
 },[city?.name,society?.name]);

 const mappedAddresses=useMemo(()=>
     addresses.filter(f=>
         norm(f.properties.city)===norm(city?.name)&&
         norm(f.properties.society)===norm(society?.name)
     ),[addresses,city,society]);

 function locateAddress(f){
     setSelected(null);
     setAddressSelected(f);
     setPlotQuery(f.properties.number);
     setPlotOpen(false);
 }

 const cityFeatures=useMemo(()=>features.filter(f=>city&&norm(f.properties.city)===norm(city.name)),[features,city]);
 const societyOptions=useMemo(()=>{const m=new globalThis.Map(areas.map(a=>[norm(a.name),a]));for(const f of cityFeatures){const p=f.properties;if(!m.has(norm(p.society)))m.set(norm(p.society),{name:p.society,id:'geo:'+p.society});}return sorted([...m.values()]);},[areas,cityFeatures]);
 const plots=useMemo(()=>society?cityFeatures.filter(f=>norm(f.properties.society)===norm(society.name)):[],[cityFeatures,society]);
 const mapFeatures=society?plots:cityFeatures;
 const cityCenter=coords(city)||centers[norm(city?.name)]||null, societyCenter=coords(society);
 const focus=useMemo(()=>({
    center:addressSelected?[addressSelected.geometry.coordinates[1],addressSelected.geometry.coordinates[0]]:societyCenter||cityCenter||pakistan,
    zoom:addressSelected?19:societyCenter?16:cityCenter?10:6,
    features:society?plots:cityFeatures,
    selected,
    label:addressSelected?'Address '+addressSelected.properties.number:society?.name||city?.name||'',
    marker:addressSelected?[addressSelected.geometry.coordinates[1],addressSelected.geometry.coordinates[0]]:society
        ? societyCenter
        : cityCenter,
    level:society?'society':city?'city':'country',
    city:city?.name||'',
    society:society?.name||''
}),[city,society,selected,plots,cityFeatures,addressSelected]);
 function chooseCity(c){setCity(c);setSociety(null);setSelected(null);setCityOpen(false);setAreaQuery('');setPlotQuery('');setAreaOpen(false);setPlotOpen(false);setMessage('');}
 function chooseSociety(a){setSociety(a);setSelected(null);setAreaOpen(false);setPlotOpen(false);setPlotQuery('');setMessage('');}
 function pick(f){const p=f.properties;if(!city||norm(city.name)!==norm(p.city))setCity(cities.find(c=>norm(c.name)===norm(p.city))||{name:p.city,id:p.cityId||null});if(!society||norm(society.name)!==norm(p.society))setSociety(societyOptions.find(a=>norm(a.name)===norm(p.society))||{name:p.society,id:p.societyId||null});setSelected(f);setPlotOpen(false);setAreaOpen(false);setCollections(false);setMessage('');}
 function save(){if(!selected)return;const id=key(selected),next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];try{localStorage.setItem('cahubb-plot-collections',JSON.stringify(next));setSaved(next)}catch{setMessage('Unable to save on this device.')}}
 async function share(){const url=new URL(window.location.href);url.searchParams.set('plot',key(selected));try{if(navigator.share)await navigator.share({title:'CA HUBB Plot Finder',url:url.href});else{await navigator.clipboard.writeText(url.href);setMessage('Plot link copied.')}}catch{setMessage('Unable to share plot.')}}
 const p=selected?.properties;

    const [phase,setPhase]=useState('');
    const [block,setBlock]=useState('');

    useEffect(()=>{
      setPhase('');
      setBlock('');
    },[city?.name,society?.name]);

    const phases=[...new Set(plots.map(f=>f.properties.phase).filter(Boolean))].sort();

    const blocks=[...new Set(
      plots.filter(f=>!phase||f.properties.phase===phase)
        .map(f=>f.properties.block).filter(Boolean)
    )].sort();

    const filteredPlots=plots.filter(f=>
      (!phase||f.properties.phase===phase)&&
      (!block||f.properties.block===block)
    );
 return <main className={s.page}><Map focus={focus} features={mapFeatures} selected={selected} onPick={pick} satellite={sat} overlay={overlay}/><div className={s.brand}><Link href="/property"><ArrowLeft size={17}/> Property</Link><strong>CA HUBB <span>Plot Finder</span></strong></div><div className={s.stack}>
      <div className={s.panelIntro}>
        <span>PROPERTY LOCATION TOOLS</span>
        <h1>Find your plot</h1>
        <p>Explore available location records and society maps across Pakistan.</p>
      </div>
      <label className={s.fieldLabel}>City</label>
      <button className={s.pill} onClick={()=>{setCityQuery('');setCityOpen(true)}}><MapPin size={18}/>{city?.name||'Select a city'}<ChevronRight size={17}/></button>{city&&<label className={s.fieldLabel}>Area / Society</label>}{city&&<SearchList label="Society" placeholder="Enter society..." rows={societyOptions.filter(a=>matches(a.name,areaQuery))} value={society?.name} onPick={chooseSociety} onClear={()=>{setSociety(null);setSelected(null);setAreaQuery('');setAreaOpen(true);setPlotOpen(false)}} busy={areaStatus==='loading'} error={areaStatus==='error'?'Could not load societies.':''} render={a=>a.name} query={areaQuery} setQuery={setAreaQuery} open={areaOpen} setOpen={setAreaOpen}/>}
{city&&!society&&areaQuery.trim().length>=2&&
    <div className={s.mapSearch}>
        <button
            type="button"
            className={s.mapSearchButton}
            disabled={activeMapSearch?.busy}
            onClick={searchMap}
        >
            <MapPin size={17}/>
            {activeMapSearch?.busy
                ?'Searching map...'
                :'Search on Map'}
        </button>

        {activeMapSearch?.error&&
            <p role="alert">{activeMapSearch.error}</p>}

        {activeMapSearch&&!activeMapSearch.busy&&
         !activeMapSearch.error&&
         !activeMapSearch.items.length&&
            <p>No matching map locations.</p>}

        {activeMapSearch?.items.map(location=>
            <button
                type="button"
                className={s.mapResult}
                key={location.id}
                onClick={()=>chooseSociety(location)}
            >
                <MapPin size={18}/>
                <span>
                    <strong>{location.name}</strong>
                    <small>{location.address}</small>
                    <small>OpenStreetMap location</small>
                </span>
                <ChevronRight size={16}/>
            </button>
        )}
    </div>
} {city&&areaStatus==='error'&&<button className={s.retry} onClick={()=>setAreaRetry(x=>x+1)}>Retry societies</button>}{society&&phases.length>0&&
      <div className={s.filterField}>
        <label htmlFor="plot-phase">Phase</label>
        <select id="plot-phase" value={phase} onChange={e=>{
          setPhase(e.target.value);
          setBlock('');
          setSelected(null);
          setPlotQuery('');
        }}>
          <option value="">All available phases</option>
          {phases.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
      </div>
    }
    {society&&blocks.length>0&&
      <div className={s.filterField}>
        <label htmlFor="plot-block">Block</label>
        <select id="plot-block" value={block} onChange={e=>{
          setBlock(e.target.value);
          setSelected(null);
          setPlotQuery('');
        }}>
          <option value="">All available blocks</option>
          {blocks.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
      </div>
    }
    {society&&<label className={s.fieldLabel}>Plot / Address number</label>}
    {society&&<SearchList label="Plot" placeholder="Search plots..." rows={filteredPlots.filter(f=>matches([f.properties.plotNumber,f.properties.phase,f.properties.block].join(' '),plotQuery)).map(f=>({...f,id:key(f)}))} value={p?'Plot # '+p.plotNumber:''} onPick={pick} onClear={()=>{setSelected(null);setPlotQuery('');setPlotOpen(true)}} busy={dataStatus==='loading'} error={dataStatus==='error'?'Plot dataset unavailable.':!plots.length&&!mappedAddresses.length?'Verified plot maps are not available for this society yet.':''} render={f=>['Plot # '+f.properties.plotNumber,f.properties.phase,f.properties.block].filter(Boolean).join(' · ')} query={plotQuery} setQuery={setPlotQuery} open={plotOpen} setOpen={setPlotOpen}/>}
{society&&plotOpen&&plotQuery.trim()&&
    mappedAddresses.filter(f=>
        matches(f.properties.number,plotQuery)
    ).map(f=>
        <button
            key={f.properties.id}
            className={s.mapResult}
            onClick={()=>locateAddress(f)}
        >
            <MapPin size={18}/>
            <span>
                <strong>Address {f.properties.number}</strong>
                <small>Phase {f.properties.phase} - Block {f.properties.block}</small>
                <small>{f.properties.street}</small>
                <small>OpenStreetMap address</small>
            </span>
        </button>
    )
}
{addressSelected&&
    <p className={s.notice}>
        Address {addressSelected.properties.number} located.
        Official plot boundary not verified.
    </p>
} {city&&!cityCenter&&!cityFeatures.length&&<p className={s.notice}>City coordinates are not available in the directory.</p>}{society&&!societyCenter&&!plots.length&&<p className={s.notice}>Society coordinates and verified boundaries are not available yet.</p>}{p&&<section className={s.details}><button className={s.close} aria-label="Close plot details" onClick={()=>setSelected(null)}><X size={18}/></button><h2>Plot # {p.plotNumber}</h2><p>{p.size?`${p.size} ${p.unit||''}`:'Size not recorded'}</p><p>{[p.society,p.phase,p.block,p.city].filter(Boolean).join(', ')}</p><small>Source: {p.source}</small><div className={s.actions}><button onClick={save}><Bookmark size={16}/>{saved.includes(key(selected))?'Saved':'Save to Collection'}</button><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([`Plot ${p.plotNumber}`,p.block,p.phase,p.society,p.city,'Pakistan'].filter(Boolean).join(', '))} target="_blank" rel="noreferrer"><Navigation size={16}/> Navigate (search)</a><button aria-label="Share plot" onClick={share}><Share2 size={16}/></button></div></section>}{message&&<p role="status" className={s.notice}>{message}</p>}</div><button className={s.collectionButton} onClick={()=>setCollections(x=>!x)}><Bookmark size={18}/> Collections ({saved.length})</button>{collections&&<section className={s.collectionPanel}><button className={s.close} onClick={()=>setCollections(false)} aria-label="Close collections"><X size={18}/></button><h2>Saved plots</h2>{!saved.length?<p>No saved plots.</p>:features.filter(f=>saved.includes(key(f))).map(f=><button key={key(f)} onClick={()=>pick(f)}>Plot {f.properties.plotNumber} · {f.properties.society}</button>)}</section>}<div className={s.controls}>
      <button onClick={()=>{
        setCity(null);
        setSociety(null);
        setSelected(null);
        setCityOpen(false);
        setAreaQuery('');
        setPlotQuery('');
        setPhase('');
        setBlock('');
        setMessage('');
      }}><MapPin size={18}/> Pakistan overview</button>
      <button onClick={()=>setSat(x=>!x)} aria-pressed={sat}><Layers size={18}/>{sat?'Street':'Satellite'}</button><button onClick={()=>setOverlay(x=>!x)} aria-pressed={overlay}><MapPinned size={18}/> Society maps: {overlay?'On':'Off'}</button></div>{cityOpen&&<aside className={s.drawer} aria-label="Select a city"><div className={s.drawerHead}><h2>Select a city</h2><button aria-label="Close city list" onClick={()=>setCityOpen(false)}><X size={22}/></button></div><div className={s.inputRow}><Search size={18}/><input autoFocus placeholder="Search Pakistani cities..." aria-label="Search cities" value={cityQuery} onChange={e=>setCityQuery(e.target.value)}/></div><div className={s.cityList}>{cities.filter(c=>matches(c.name,cityQuery)).map(c=><button key={c.id} onClick={()=>chooseCity(c)}>{c.name}<ChevronRight size={16}/></button>)}{cityStatus==='loading'&&<p>Loading cities…</p>}{cityStatus==='error'&&<p>Unable to load all cities. <button onClick={()=>setCityRetry(x=>x+1)}>Retry</button></p>}{cityStatus==='ready'&&!cities.some(c=>matches(c.name,cityQuery))&&<p>No matching cities.</p>}</div></aside>}<div className={s.foot}>Map boundaries are for reference only.</div></main>
}
