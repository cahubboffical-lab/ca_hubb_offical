"use client";
import {useState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {House,Calendar,Percent,Wallet,Calculator,ShieldCheck,ArrowRight,Info} from 'lucide-react';
import PropertyFilterSelect from '../Home/PropertyFilterSelect';
import {calculateLoan} from './homeLoanMath.mjs';
import s from './HomeLoanCalculator.module.css';
const route='/property/tools/home-loan';
const defaults={price:'',down:'30',rate:'15',years:'20'};
const money=n=>'PKR '+Math.round(n).toLocaleString('en-PK');
const compute=f=>Object.values(f).some(v=>String(v).trim()==='')?null:calculateLoan(...['price','down','rate','years'].map(k=>Number(f[k])));
export default function HomeLoanCalculator({resultPage=false}){
 const router=useRouter(); const [form,setForm]=useState(defaults),[result,setResult]=useState(null),[error,setError]=useState('');
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 function read(){const q=new URLSearchParams(window.location.search);const f=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,q.get(k)??v]));setForm(f);setResult(compute(f));}
 useEffect(()=>{if(resultPage){read();window.addEventListener('popstate',read);return ()=>window.removeEventListener('popstate',read);}},[resultPage]);
 function submit(e){e.preventDefault();const r=compute(form);if(!r){setError('Enter a positive property price, down payment below 100%, annual rate from 0 to 100%, and a duration of 1 to 30 years.');return;}setError('');const url=route+'/result?'+new URLSearchParams(form).toString();if(resultPage){window.history.replaceState(null,'',url);setResult(r);}else router.push(url);}
 const estimate=compute(form);
 const fields=<form className={s.form} onSubmit={submit}><label>Property price (PKR)<input type="number" required min="1" max="1000000000000" step="any" placeholder="Enter property price" value={form.price} onChange={e=>set('price',e.target.value)}/></label><label>Down payment (%)<input type="number" required min="0" max="99.99" step="any" value={form.down} onChange={e=>set('down',e.target.value)}/><input aria-label="Down payment slider" type="range" min="0" max="95" step="1" value={Math.min(95,Math.max(0,Number(form.down)||0))} onChange={e=>set('down',e.target.value)}/></label><label>Annual interest / profit rate (%)<input type="number" required min="0" max="100" step="any" value={form.rate} onChange={e=>set('rate',e.target.value)}/><small>15% is an example, not a bank offer. Enter your quoted annual rate.</small></label><div className={s.field}><span>Loan duration</span><PropertyFilterSelect label="Loan duration" placeholder="Select duration" value={form.years} onChange={v=>set('years',v)} Icon={Calendar} options={Array.from({length:30},(_,i)=>({label:`${i+1} ${i===0?'year':'years'}`,value:String(i+1)}))}/></div>{estimate&&<div className={s.loan}><span>Required financing</span><strong>{money(estimate.principal)}</strong></div>}<button className={s.primary} type="submit">Calculate Home Loan <ArrowRight size={18}/></button>{error&&<p role="alert" className={s.error}>{error}</p>}</form>;
 return <main className={s.page}><nav className={s.crumb}><Link href="/">Home</Link> / <Link href="/property">Property</Link> / Home Loan</nav>{!resultPage?<><header className={s.heroHeading}><span className={s.eyebrow}>CA HUBB • PROPERTY FINANCE</span><h1>Plan Your <span>Home Financing</span></h1><p>Calculate your monthly installments and repayment budget.</p></header><section className={s.hero}><div className={s.card}><h2>Financing Details</h2>{fields}</div></section><section className={s.loanAbout}>
    <Calculator size={36}/>
    <div>
        <h2>About Home Loan Calculator</h2>
        <p>
            Estimate your monthly installments and total home financing
            costs based on property price, down payment, annual financing
            rate and loan duration.
        </p>
    </div>
</section></>:<><h1 className={s.heading}>Your Home Loan Estimate</h1><div className={s.layout}><aside className={s.card}><h2>Financing details</h2>{fields}</aside><section className={s.results}>{result?<><div className={s.total}><span>Estimated monthly installment</span><strong>{money(result.monthly)}</strong><small>Per month • fixed-rate estimate</small></div><div className={s.metrics}>{[['Loan amount',result.principal],['Down payment',result.deposit],['Total interest / profit',result.interest]].map(([label,value])=><div className={s.card} key={label}><span>{label}</span><strong>{money(value)}</strong></div>)}</div><div className={s.card}><h2>Repayment breakdown</h2><div className={s.chart}><div role="img" aria-label={`Principal ${money(result.principal)}, interest ${money(result.interest)}`} className={s.donut} style={{background:`conic-gradient(#09243e 0 ${result.principal/result.total*100}%, #ecae40 0 100%)`}}><div><small>Loan repayment</small><strong>{money(result.total)}</strong></div></div><div className={s.legend}><p><i/>Principal <b>{money(result.principal)}</b></p><p><i/>Interest / profit <b>{money(result.interest)}</b></p></div></div><div className={s.line}>Total loan repayment <b>{money(result.total)}</b></div><div className={s.line}>Total including down payment <b>{money(result.overall)}</b></div></div></>:<div className={s.card}><Calculator size={32}/><p>Enter valid financing details to calculate your estimate.</p></div>}</section></div></>}<p className={s.note}><Info size={17}/> Illustrative fixed-rate reducing-balance estimate, not a bank quotation or eligibility decision. Excludes fees, insurance and rate changes. Islamic financing contracts may use different payment schedules.</p></main>;
}
