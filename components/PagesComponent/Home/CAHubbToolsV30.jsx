"use client";
import { useEffect, useState } from "react";
import { Calculator, Ruler, ShieldCheck, BadgeCheck, RefreshCw, ArrowUpRight, DollarSign } from "lucide-react";

const format = (value, decimals = 2) => Number.isFinite(value) ? value.toLocaleString("en-PK", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : "—";
const positive = (v) => Number.isFinite(Number(v)) && Number(v) >= 0;

function LoanCard() {
  const [price, setPrice] = useState("");
  const [down, setDown] = useState("");
  const [years, setYears] = useState("3");
  const [rate, setRate] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const calculate = (e) => {
    e.preventDefault();
    const p = Number(price), d = Number(down), y = Number(years), annual = Number(rate);
    if (![price, down, years, rate].every(v => v.trim() !== "") || !positive(p) || !positive(d) || !positive(y) || !positive(annual) || p <= 0 || d >= p || y <= 0 || y > 40 || annual > 100) {
      setResult(null); setError("Enter valid price, down payment, years and annual interest rate."); return;
    }
    const principal = p - d, n = Math.round(y * 12), r = annual / 1200;
    const emi = r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
    setResult({ emi, total: emi * n, interest: emi * n - principal }); setError("");
  };
  return <section className="cah-v30-tool" aria-label="Car loan calculator">
    <h3><Calculator size={18}/> Car loan calculator</h3>
    <form onSubmit={calculate} className="cah-v30-form">
      <input aria-label="Car price PKR" type="number" min="1" placeholder="Car price (PKR)" value={price} onChange={e=>setPrice(e.target.value)}/>
      <input aria-label="Down payment PKR" type="number" min="0" placeholder="Down payment (PKR)" value={down} onChange={e=>setDown(e.target.value)}/>
      <div className="cah-v30-pair"><input aria-label="Loan years" type="number" min="1" max="40" step="1" placeholder="Years" value={years} onChange={e=>setYears(e.target.value)}/><input aria-label="Annual interest percent" type="number" min="0" max="100" step="0.01" placeholder="Rate % / year" value={rate} onChange={e=>setRate(e.target.value)}/></div>
      <button type="submit">Calculate monthly payment</button>
    </form>
    {error && <p className="cah-v30-alert" role="alert">{error}</p>}
    {result && <div className="cah-v30-output" aria-live="polite"><strong>PKR {format(result.emi)} / month</strong><small>Total interest: PKR {format(result.interest)}</small></div>}
    <div className="cah-v58-guide" aria-label="How to use the car loan calculator">
      <h4>How to use this calculator</h4>
      <p>Estimate your monthly car financing payment in four simple steps.</p>
      <ol>
        <li>Enter the car price in PKR.</li>
        <li>Add your down payment amount.</li>
        <li>Enter the loan term in years and annual interest rate (%).</li>
        <li>Select <strong>Calculate monthly payment</strong> to view your estimate.</li>
      </ol>
    </div>
    <small className="cah-v30-footnote">Estimate only; enter lender's quoted interest rate. Fees/taxes excluded.</small>
  </section>;
}

const UNIT_SQFT = {"Marla (225 sq ft)":225,"Marla (272.25 sq ft)":272.25,"Kanal (20 × 225 sq ft)":4500,"Sq ft":1,"Sq yd":9,"Sq m":10.76391041671};
function AreaCard() {
  const [amount,setAmount] = useState("5");
  const [from,setFrom] = useState("Marla (225 sq ft)");
  const [to,setTo] = useState("Sq ft");
  const converted = amount.trim() !== "" && Number(amount) >= 0 && Number.isFinite(Number(amount)) ? Number(amount)*UNIT_SQFT[from]/UNIT_SQFT[to] : null;
  return <section className="cah-v30-tool" aria-label="Area converter">
    <h3><Ruler size={18}/> Marla & kanal converter</h3>
    <input aria-label="Area amount" type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)}/>
    <div className="cah-v30-unit-row"><select aria-label="Convert from" value={from} onChange={e=>setFrom(e.target.value)}>{Object.keys(UNIT_SQFT).map(k=><option key={k}>{k}</option>)}</select><button type="button" className="cah-v30-swap" title="Swap units" onClick={()=>{setFrom(to);setTo(from)}}>⇄</button><select aria-label="Convert to" value={to} onChange={e=>setTo(e.target.value)}>{Object.keys(UNIT_SQFT).map(k=><option key={k}>{k}</option>)}</select></div>
    <div className="cah-v30-output" aria-live="polite"><strong>{converted === null ? "Enter an area" : format(converted,2)} {to}</strong></div>
    <div className="cah-v58-guide" aria-label="How to use the land area converter">
      <h4>How to use this converter</h4>
      <p>Convert property measurements in four simple steps.</p>
      <ol>
        <li>Enter the land area value.</li>
        <li>Select the original unit (Marla, Kanal or another unit).</li>
        <li>Choose the unit you want to convert into.</li>
        <li>View the result instantly, or use ⇄ to reverse the units.</li>
      </ol>
    </div>
    <small className="cah-v30-footnote">Marla sizes vary across Pakistan. Choose 225 or 272.25 sq ft; kanal uses 20 × 225 sq ft here.</small>
  </section>;
}
function CurrencyCard() {
  const [state,setState] = useState({status:"loading",rates:null,date:""});
  const reload = () => { setState({status:"loading",rates:null,date:""}); fetch("https://open.er-api.com/v6/latest/USD",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Rate service unavailable");return r.json()}).then(j=>{if(j.result!=="success"||!j.rates?.PKR)throw Error("Invalid exchange rate");setState({status:"ready",rates:j.rates,date:j.time_last_update_utc||""})}).catch(()=>setState({status:"failed",rates:null,date:""})); };
  // CA HUBB V31 FX REFRESH: refresh the API every hour while this tab remains open.
  useEffect(()=>{reload(); const timer = setInterval(reload, 60*60*1000); return ()=>clearInterval(timer)},[]);
  return <section className="cah-v30-tool" aria-label="Currency exchange rates">
    <div className="cah-v30-title-row"><h3><DollarSign size={18}/> Currency rates</h3><button type="button" aria-label="Refresh exchange rates" title="Refresh" onClick={reload}><RefreshCw size={15}/></button></div>
    {state.status==="loading" && <p className="cah-v30-muted">Loading live rates…</p>}
    {state.status==="failed" && <p className="cah-v30-alert">Live rates unavailable. No estimated or cached rates displayed.</p>}
    {state.status==="ready" && <div className="cah-v30-rates">{["USD","SAR","AED","GBP"].map(cur=><div key={cur}><span>1 {cur}</span><strong>PKR {format(state.rates.PKR/state.rates[cur])}</strong></div>)}</div>}
    <small className="cah-v30-footnote">Reference market rates • Source: Open ExchangeRate-API. {state.date ? `Updated: ${state.date}` : "Not a bank's buying/selling rate."}</small>
  </section>;
}
function ExternalCard({title,description,href,icon:Icon,cta}) {
  return <section className="cah-v30-tool cah-v30-external"><h3><Icon size={18}/>{title}</h3><p>{description}</p><a href={href} target="_blank" rel="noopener noreferrer">{cta}<ArrowUpRight size={16}/></a><small className="cah-v30-footnote">Official Punjab government portal opens in a new tab. Verification takes place there, not on CA HUBB.</small></section>
}
export default function CAHubbToolsV30({motorsOnly = false} = {}) {
  // CAHUBB_MOTORS_TOOLS_V1
  if(motorsOnly) return <><LoanCard/><ExternalCard title="Vehicle verification" description="Check Punjab vehicle registration details through the official MTMIS service." href="https://mtmis.excise.punjab.gov.pk/" cta="Verify vehicle" icon={ShieldCheck}/><ExternalCard title="License verification" description="Verify a Punjab driving license using the official DLIMS portal." href="https://dlims.punjab.gov.pk/verify" cta="Verify license" icon={BadgeCheck}/></>;
  return <>
  <LoanCard/>
  <AreaCard/>
  <CurrencyCard/>
  <ExternalCard title="Vehicle verification" description="Check Punjab vehicle registration details through the official MTMIS service." href="https://mtmis.excise.punjab.gov.pk/" cta="Verify vehicle" icon={ShieldCheck}/>
  <ExternalCard title="License verification" description="Verify a Punjab driving license using the official DLIMS portal." href="https://dlims.punjab.gov.pk/verify" cta="Verify license" icon={BadgeCheck}/>
</>}
