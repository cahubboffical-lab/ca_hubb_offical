'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Search,MapPin,CarFront,Layers} from 'lucide-react';
import {cleanCategoryUrl} from '@/lib/seo-clean-category';
import styles from './MotorsSearchHero.module.css';
import PropertyFilterSelect from './PropertyFilterSelect';
import {browseCarModels} from './BrowseUsedCars';
const makes={"Suzuki":["Alto","Cultus","Mehran","Wagon R","Swift","Bolan","Baleno","Every"],"Toyota":["Corolla","Yaris","Fortuner","Hilux","Revo","Aqua","Prado","Vitz","Prius","Land Cruiser","Passo"],"Honda":["Civic","City","BR-V","Vezel","Fit"],"KIA":["Sportage","Picanto","Stonic","Sorento"],"Hyundai":["Tucson","Elantra","Sonata","Santa Fe"],"Daihatsu":["Mira","Cuore","Move"],"Nissan":["Dayz","Note","Sunny","Juke"],"Changan":["Alsvin","Oshan X7","Karvaan"],"MG":["HS","ZS","MG4"],"BMW":["3 Series","5 Series","7 Series","X1","X3","X5"],"Audi":["A3","A4","A5","A6","Q3","Q5","Q7"],"Mercedes":["A-Class","C-Class","E-Class","S-Class","GLA","GLC","GLE"],"Mitsubishi":["Lancer","Pajero","Ek Wagon","Mirage"],"Mazda":["Mazda 2","Mazda 3","Mazda 6","CX-5"],"Subaru":["Impreza","Forester","Legacy","Outback"],"Isuzu":["D-Max","MU-X"],"FAW":["V2","X-PV"],"Prince":["Pearl"],"United":["Bravo","Alpha"],"Chevrolet":["Joy","Spark","Optra","Cruze"],"Daewoo":["Racer","Matiz"]};
const cities=['Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Gujranwala','Sialkot','Hyderabad','Sargodha','Quetta','Gujrat','Bahawalpur','Abbottabad','Sukkur'];
export default function MotorsSearchHero(){
 const [query,Q]=useState(''),[city,C]=useState(''),[make,M]=useState(''),[model,D]=useState('');
 const models=make ? (makes[make] || []) : [...new Set([...browseCarModels,...Object.values(makes).flat()])];
 function submit(e){e.preventDefault();const p=new URLSearchParams({category:'cars-vehicles'});const term=[query.trim(),make,model].filter(Boolean).join(' ');if(term)p.set('query',term);if(city){p.set('city',city);p.set('country','Pakistan');}window.location.assign(cleanCategoryUrl('/ads?'+p.toString()));}
 return <section className={`container ${styles.outer}`} aria-label="Search vehicles"><div className={styles.hero}><nav className={styles.crumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/motors">Motors</Link><span>›</span><span>Used Cars</span></nav><div className={styles.content}><h1>Find Cars for Sale in <span>Pakistan</span></h1>
<p className={styles.subtitle}>
  Buy and sell cars from trusted sellers across Pakistan.
</p><svg className={styles.underline} viewBox="0 0 300 25" aria-hidden="true"><path d="M2 24 Q150 -19 298 24 Q150 -2 2 24Z" fill="currentColor"/></svg><form className={styles.form} onSubmit={submit} role="search"><div className={styles.top}><label className={styles.field}><Search size={19}/><input aria-label="Search cars" value={query} onChange={e=>Q(e.target.value)} placeholder="Search cars (e.g. Corolla, Civic, Alto...)"/></label><PropertyFilterSelect
  label="Search Location"
  placeholder="Search Location"
  value={city}
  onChange={C}
  Icon={MapPin}
  options={cities.map(v => ({
    value: v,
    label: v
  }))}
/></div><div className={styles.bottom}><PropertyFilterSelect
  label="Make / Brand"
  placeholder="Make / Brand"
  value={make}
  onChange={next => {
    M(next);
    D('');
  }}
  Icon={CarFront}
  options={Object.keys(makes).map(v => ({
    value: v,
    label: v
  }))}
/><PropertyFilterSelect
  label="Model / Type"
  placeholder="Model / Type"
  value={model}
  onChange={D}
  Icon={Layers}
  options={models.map(v => ({
    value: v,
    label: v
  }))}
/><button className={styles.gold} type="submit"><Search size={19}/> Search</button></div></form></div></div></section>;
}

// CAHUBB_MOTORS_MODEL_ORDER_V1

// CAHUBB_SHARED_DROPDOWNS_V1
