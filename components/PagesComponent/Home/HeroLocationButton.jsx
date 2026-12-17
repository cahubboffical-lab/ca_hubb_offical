'use client';
import {useState} from 'react';

import dynamic from 'next/dynamic';
import {MapPin,ChevronDown} from 'lucide-react';

import {locationLabel} from './heroLocation.mjs';
import styles from './PropertyHero.module.css';
const LocationModal=dynamic(()=>import('@/components/Location/LocationModal.jsx'),{ssr:false});
export default function HeroLocationButton({className,disabled,compact=false,location={},radius=0,onSave,onReset}) {
  const [open,setOpen]=useState(false);

  const label=locationLabel(location);
  return <><button type="button" className={className||styles.control+' '+styles.location} disabled={disabled} onClick={()=>setOpen(true)} title={label} aria-label={'Select location: '+label} aria-haspopup="dialog" aria-expanded={open}><MapPin size={compact?16:19} aria-hidden="true"/><span style={{flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',textAlign:'left'}}>{label}</span>{!compact&&<ChevronDown size={17} aria-hidden="true"/>}</button>{open&&<LocationModal IsLocationModalOpen={open} setIsLocationModalOpen={setOpen} stayOnPage heroMode initialToolLocation={location} initialToolRadius={radius} onToolSave={onSave} onToolReset={()=>{onReset?.();setOpen(false);}}/>}</>;
}
