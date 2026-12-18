'use client';
import {useState} from 'react';
import dynamic from 'next/dynamic';
import {MapPin,ChevronDown} from 'lucide-react';
import {toast} from 'sonner';
import styles from '../Home/PropertyHero.module.css';
const LocationModal=dynamic(()=>import('@/components/Location/LocationModal.jsx'),{ssr:false});
const norm=v=>String(v??'').trim().toLowerCase();
export default function ToolLocationButton({value,onChange,options,placeholder='Select city',allowAll=false,dynamicCities=false}){
 const [open,setOpen]=useState(false);
 const selected=options?.find(x=>x.value===value);
 const label=selected?.label||value||placeholder;
 function save(data){
  const city=String(data?.city||'').trim();
  if(!city){toast.error('Please select a city from the city dropdown.');return false;}
  if(data.country&&norm(data.country)!=='pakistan'){toast.error('Please select a city in Pakistan.');return false;}
  const match=options?.find(x=>norm(x.label)===norm(city));
  if(options&&!match&&!dynamicCities){toast.error('This tool currently supports: '+options.map(x=>x.label).join(', '));return false;}
  if(dynamicCities){
    if(!data.cityId && !match){
      toast.error('Please select a city from the city dropdown.');
      return false;
    }
    onChange(match?.value||city,data);
    return true;
  }
  onChange(match?.value||city);return true;
 }
 return <><button type="button" className={styles.control+' '+styles.location} style={{width:'100%',minWidth:0,textAlign:'left'}} onClick={()=>setOpen(true)} aria-label={'City: '+label} aria-haspopup="dialog" aria-expanded={open}><MapPin size={19}/><span style={{flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{label}</span><ChevronDown size={17}/></button>{open&&<LocationModal IsLocationModalOpen={open} setIsLocationModalOpen={setOpen} stayOnPage heroMode initialToolLocation={value?{city:label,formattedAddress:label,country:'Pakistan',searchMode:'city'}:{}} onToolSave={save} onToolReset={allowAll?()=>{onChange('');setOpen(false)}:undefined}/>}</>;
}
