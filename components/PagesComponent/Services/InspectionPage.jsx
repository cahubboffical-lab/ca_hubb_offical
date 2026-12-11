'use client';
import {useState} from 'react';
import Link from 'next/link';
import {findCaService} from '@/lib/caServiceCatalog';
import {CAHubbServiceForm, Packages} from '@/components/PagesComponent/Services/ServiceDetail';
import styles from './MotorsPages.module.css';
const service=findCaService('car-inspection');
export default function InspectionPage(){
 const [pkg,setPkg]=useState({id:'',name:''});
 return <main className={`${styles.page} ${styles.inspectionPage}`}>
 <section className={styles.hero}><div className={styles.crumb}><Link href="/">Home</Link> / <Link href="/motors">Motors</Link> / Car Inspection</div><div className={styles.heroGrid}><div className={styles.inspectionIntro}><p className={styles.eyebrow}>CA HUBB MOTORS</p><h1>{service.hero}</h1><p>{service.description}</p><ul className={styles.inspectionBenefits}>{service.points.map(point=><li key={point}><span aria-hidden="true">✓</span>{point}</li>)}</ul><img className={styles.art} src="/ca-hubb-app/services/inspection-card.webp" alt="CA HUBB car inspection illustration"/></div><div className={styles.form}><CAHubbServiceForm service={service} selectedPackageName={pkg.name} fromMotors={true} embedded/>{pkg.name&&<p>Selected package: {pkg.name}</p>}</div></div></section>
 <section className={styles.section}><h2>Inspection services</h2><div className={styles.cards}>{service.points.map((p,i)=><article key={p}><span className={styles.number}>0{i+1}</span><h3>{p}</h3></article>)}</div></section>
 <section className={styles.section}><Packages type={service.packageType} heading={service.packageHeading} selected={pkg.id} onChoose={(id,name)=>{setPkg({id,name});document.getElementById('cah-service-request')?.scrollIntoView({behavior:'smooth',block:'center'});}}/></section>
 <section className={styles.section}><h2>What does the inspection report cover?</h2><div className={styles.report}><svg viewBox="0 0 240 300" role="img" aria-label="Illustrative vehicle outline, not an actual inspection report"><rect x="58" y="20" width="124" height="260" rx="43" fill="#eef4f8" stroke="#123c55" strokeWidth="3"/><rect x="45" y="62" width="15" height="48" rx="5" fill="#123c55"/><rect x="180" y="62" width="15" height="48" rx="5" fill="#123c55"/><rect x="45" y="200" width="15" height="48" rx="5" fill="#123c55"/><rect x="180" y="200" width="15" height="48" rx="5" fill="#123c55"/><path d="M70 95 Q120 65 170 95 L158 125 H82Z M82 185 H158 L170 215 Q120 235 70 215Z" fill="#91adbd" stroke="#123c55"/><rect x="82" y="127" width="76" height="56" rx="10" fill="#fff" stroke="#123c55"/><circle cx="70" cy="52" r="6" fill="#ecae40"/><circle cx="170" cy="150" r="6" fill="#ecae40"/><circle cx="120" cy="248" r="6" fill="#ecae40"/></svg><div><h3>Detailed inspection checkpoints</h3><p>{service.description}</p><p>Ask the CA HUBB team for the exact checkpoint list and sample report for your selected package.</p><p className={styles.note}>Illustration only — no vehicle condition or score is represented.</p><a className={styles.cta} href="#cah-service-request">Request inspection details</a></div></div></section>
 <section className={styles.section}><h2>How it works</h2><div className={styles.cards}>{service.steps.map((s,i)=><article key={s}><span className={styles.number}>0{i+1}</span><p>{s}</p></article>)}</div></section>
 <Link className={styles.back} href="/motors">← Back to Motors</Link></main>;
}

// CAHUBB_INSPECTION_COMPACT_V2
