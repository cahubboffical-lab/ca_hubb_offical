'use client';
import {useEffect,useRef,useState} from 'react';
import {scopeCategories,scopedPages,locationParams,mergeItems} from '@/lib/marketplace-listing-scope';
import {getCityData,getKilometerRange} from '@/redux/reducer/locationSlice';
import {CurrentLanguageData} from '@/redux/reducer/languageSlice';
import ProductCard from '@/components/Common/ProductCard';
import {useSelector} from 'react-redux';
const featured=i=>[true,1,'1','true'].includes(i.is_feature);
export default function MotorsRealListings({betweenSections = null}){
 const cityData=useSelector(getCityData)||{};const km=useSelector(getKilometerRange);const language=useSelector(CurrentLanguageData);const requestRef=useRef(0);const [items,setItems]=useState([]),[cats,setCats]=useState([]),[next,setNext]=useState({}),[loading,setLoading]=useState(true),[error,setError]=useState(''),[missing,setMissing]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{const request=++requestRef.current;setLoading(true);setError('');setMissing(false);setItems([]);setCats([]);setNext({});(async()=>{try{const cs=await scopeCategories('motors');if(request!==requestRef.current)return;setCats(cs);if(!cs.length){setMissing(true);return;}const result=await scopedPages(cs,Object.fromEntries(cs.map(c=>[c.id,1])),locationParams(cityData,km));if(request!==requestRef.current)return;setItems(result.items);setNext(result.next);}catch(e){if(request===requestRef.current)setError('Could not load motor listings. Please try again.');}finally{if(request===requestRef.current)setLoading(false);}})();return()=>{requestRef.current++;};},[retry,cityData.lat,cityData.long,cityData.areaId,cityData.city,cityData.state,cityData.country,km,language?.id]);
 async function more(){const request=++requestRef.current;setLoading(true);setError('');try{const result=await scopedPages(cats,next,locationParams(cityData,km));if(request!==requestRef.current)return;setItems(prev=>mergeItems(prev,result.items));setNext(result.next);}catch(e){if(request===requestRef.current)setError('Could not load more motors. Please try again.');}finally{if(request===requestRef.current)setLoading(false);}}
 const hasMore=Object.values(next).some(Boolean);
 const like=id=>setItems(prev=>prev.map(i=>i.id===id?{...i,is_liked:!i.is_liked}:i));
 return <div className="cah-real-motors">{betweenSections}<section className="container mt-12 mb-12"><h2 className="text-xl sm:text-2xl font-medium">All Motor Listings</h2>{error&&<p role="alert">{error} <button type="button" onClick={()=>items.length?more():setRetry(v=>v+1)}>Retry</button></p>}{missing&&<p>No motor categories found in the backend. No unrelated listings are displayed.</p>}<div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 mt-6">{items.map(i=><ProductCard key={i.id} item={{...i,is_feature:featured(i)}} handleLike={like} showAllFeatures/>)}</div>{!items.length&&!loading&&!error&&!missing&&<p>No motor listings found.</p>}{loading&&<p role="status">Loading motors…</p>}{hasMore&&<button className="cah-real-more" disabled={loading} onClick={more}>Load more motors</button>}</section><style jsx global>{` .cah-real-more{display:block;margin:20px auto;border:1px solid #09243e;padding:10px 24px;border-radius:8px;color:#09243e}.cah-real-more:disabled{opacity:.45} `}</style></div>;
}

// CAHUBB_MOTORS_MODEL_ORDER_V1
