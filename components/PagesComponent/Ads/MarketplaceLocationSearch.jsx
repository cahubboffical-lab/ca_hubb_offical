import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Search, MapPin } from "lucide-react";
import { getCitiesApi } from "@/utils/api";
import { setSelectedLocation } from "@/redux/reducer/globalStateSlice";
import { useCategorySearchParams } from "@/lib/use-category-search-params";
import { cleanCategoryUrl } from "@/lib/seo-clean-category";
export default function MarketplaceLocationSearch(){
 const params=useCategorySearchParams(), dispatch=useDispatch();
 const [query,Q]=useState(''),[rows,R]=useState([]),[status,S]=useState('idle');
 useEffect(()=>{let active=true;if(query.trim().length<2){R([]);S('idle');return;}S('loading');R([]);const timer=setTimeout(async()=>{try{const res=await getCitiesApi.getCities({search:query.trim(),page:1});const data=res?.data?.data?.data;if(!Array.isArray(data)||res?.data?.error===true)throw Error('search');if(active){R(data);S('ready')}}catch{if(active)S('error')}},350);return()=>{active=false;clearTimeout(timer)}},[query]);
 function select(city){if(!city?.name)return;const next=new URLSearchParams(params);for(const key of ['country','state','area','areaId','lat','lng','km_range'])next.delete(key);next.set('city',city.name);if(city.country?.name)next.set('country',city.country.name);if(city.state?.name)next.set('state',city.state.name);if(city.latitude!=null&&city.longitude!=null&&Number.isFinite(Number(city.latitude))&&Number.isFinite(Number(city.longitude))){next.set('lat',city.latitude);next.set('lng',city.longitude)}dispatch(setSelectedLocation(city));window.history.pushState(null,'',cleanCategoryUrl('/ads?'+next.toString()));Q('');R([]);S('idle');}
 return <div className="cah-location-search"><label><Search size={15}/><input aria-label="Search city" placeholder="Search city..." value={query} onChange={e=>Q(e.target.value)}/></label>{status==='loading'&&<small>Searching cities...</small>}{status==='error'&&<small>City search unavailable. Use the location tree below.</small>}{status==='ready'&&!rows.length&&<small>No cities found.</small>}{rows.length>0&&<ul>{rows.map(city=><li key={city.id}><button type="button" onClick={()=>select(city)}><MapPin size={13}/>{city.translated_name||city.name}{city.state?.name?' — '+city.state.name:''}</button></li>)}</ul>}</div>;
}
