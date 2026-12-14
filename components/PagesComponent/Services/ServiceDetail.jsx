"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import Api from "@/api/AxiosInterceptors";
import {isValidPhoneNumber} from "libphonenumber-js/max";
import {useSelector} from "react-redux";
import {userSignUpData,getIsLoggedIn} from "@/redux/reducer/authSlice";
import {useAutoFormDraft,DraftPrompt} from "@/lib/useAutoFormDraft";
const modelYears=Array.from({length:new Date().getFullYear()-1899},(_,i)=>String(new Date().getFullYear()-i));
const validPhone=value=>/^03\d{9}$/.test(value)&&isValidPhoneNumber('+92'+value.slice(1));

const WA_NUMBER = "923238408148";
const provinces = ["Punjab","KPK","Sindh","Balochistan","AJK"];
const initial = {
 name:"",phone:"",city:"",car:"",carType:"Used Car",province:"Punjab",filer:"Yes",year:"",variant:"",chassis:"",model:"",tenure:"1",downPayment:"40",rate:"",notes:""
};
function clean(value){return String(value ?? "").replace(/[<>]/g,"").trim().slice(0,250)}
function ButtonGroup({label,options,value,onChange}){return <fieldset className="cah-form-choice"><legend>{label}</legend><div>{options.map(x=><button key={x} type="button" aria-pressed={value===x} className={value===x?"selected":""} onClick={()=>onChange(x)}>{x}</button>)}</div></fieldset>}
function FormField({label,value,onChange,placeholder,type="text",required=false,options,help}){return <label className="cah-form-field"><span>{label}{required&&<em> *</em>}</span>{options?<select required={required} value={value} onChange={e=>onChange(e.target.value)}><option value="">Select {label.toLowerCase()}</option>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>:<input required={required} type={type} maxLength={type==="tel"?11:type==="text"?250:undefined} inputMode={type==="tel"?"numeric":undefined} min={type==="number"?"0":undefined} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder||label}/>} {help&&<small>{help}</small>}</label>}
function Packages({type,heading,onChoose,selected}){
 const [packages,setPackages]=useState([]),[status,setStatus]=useState("loading");
 useEffect(()=>{let active=true;setStatus("loading");Api.get("get-service-packages",{params:{type}}).then(res=>{if(!active)return;const p=res?.data?.data;setPackages(Array.isArray(p)?p:[]);setStatus("ready")}).catch(()=>{if(active)setStatus("error")});return()=>{active=false}},[type]);
 return <section className="ca-v7-detail-section cah-real-packages"><h2>{heading}</h2>{status==="loading"&&<p>Loading packages from CA HUBB…</p>}{status==="error"&&<p>Live package details unavailable. You can still request assistance.</p>}{status==="ready"&&packages.length===0&&<p>No packages currently listed.</p>}{status==="ready"&&packages.length>0&&<div className="ca-v7-packages">{packages.map((p,i)=><article className="ca-v7-package" key={p.id||i}><div className="ca-v7-package-heading"><strong>{p.name}</strong><span>{p.price!=null&&p.price!==""&&Number.isFinite(Number(p.price))?`PKR ${Number(p.price).toLocaleString("en-PK")}`:"Contact for price"}</span></div>{p.type_label&&<p>{p.type_label}</p>}{Array.isArray(p.features)&&<ul>{p.features.map((f,j)=><li key={j}>{f}</li>)}</ul>}<button type="button" className="cah-package-pick" aria-pressed={selected===String(p.id??p.name)} onClick={()=>onChoose(String(p.id??p.name),p.name)}>{selected===String(p.id??p.name)?"Selected":"Choose package"}</button></article>)}</div>}</section>
}
export function CAHubbServiceForm({service,selectedPackageName}){
 const [step,setStep]=useState(0),[data,setData]=useState(initial),[error,setError]=useState("");
 const slug=service.slug;
 const user=useSelector(userSignUpData);
 const token=useSelector(getIsLoggedIn);
 const submitting=useRef(false);
 const [busy,setBusy]=useState(false),[submissionNotice,setSubmissionNotice]=useState(''),[waLink,setWaLink]=useState('');
 const draftKey=`service:${user?.id??'guest'}:${slug}`;
 const [draftPackage,setDraftPackage]=useState("");
 const snapshot=useMemo(()=>({data,step,packageName:selectedPackageName||draftPackage}),[data,step,selectedPackageName,draftPackage]);
 const dirty=step>0||Object.keys(initial).some(k=>data[k]!==initial[k])||Boolean(snapshot.packageName);
 const draft=useAutoFormDraft(draftKey,snapshot,dirty);
 const twoStep=["car-inspection","sell-it-for-me","car-registration","ownership-transfer"].includes(slug);
 const steps=slug==="car-inspection"?3:twoStep?2:1;
 function update(key,value){if(key==='phone')value=value.replace(/\D/g,'').slice(0,11);setData(prev=>({...prev,[key]:value}));setError("")}
 const set=k=>v=>update(k,v);
 const label = slug==="sell-it-for-me"?"Sell It For Me":service.name;
 const activeInputs=slug==="auction-sheet-verification"?["chassis"]:slug==="car-finance"?["city","car","tenure","downPayment"]:slug==="car-inspection"&&step===2?[]:step===0?["name","phone",...(slug==="ownership-transfer"?[]:["city"])]:["car",...(slug==="sell-it-for-me"?["city"]:[])];
 function validate(){
  for(const key of activeInputs){if(!clean(data[key]))return `Please enter ${key==='car'?'car details':key}.`}
  if((activeInputs.includes("phone")||data.phone)&&!validPhone(data.phone))return "Enter a valid Pakistani mobile number (03 followed by 9 digits).";
  if(activeInputs.includes('name')&&!/\p{L}/u.test(data.name))return 'Enter a valid name.';
  if(activeInputs.includes('city')&&!/\p{L}/u.test(data.city))return 'Enter a valid city.';
  if(activeInputs.includes('car')&&!/\p{L}/u.test(data.car))return 'Enter a valid car make and model.';
  if(data.year&&!modelYears.includes(data.year))return 'Select a valid model year.';
  if(slug==='auction-sheet-verification'&&!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(data.chassis.trim()))return 'Enter a valid chassis number (letters, numbers and hyphens).';
  if(slug==='car-finance'&&(!Number.isInteger(Number(data.tenure))||Number(data.tenure)<1))return 'Enter a positive whole number of years.';
  if(slug==='car-finance'&&!Number.isFinite(Number(data.downPayment)))return 'Enter a valid down payment.';
  if(slug==="car-finance"&&(Number(data.downPayment)<0||Number(data.downPayment)>100))return "Down payment must be 0–100%.";
  return ""
 }
 function advance(e){e.preventDefault();const invalid=validate();if(invalid){setError(invalid);return}setError("");if(step+1<steps)setStep(s=>s+1);else submit()}
 async function submit(){
  if(submitting.current)return;
  submitting.current=true;setBusy(true);setSubmissionNotice('');setWaLink('');
  const fields=[];
  const add=(key,value)=>{if(clean(value))fields.push(`${key}: ${clean(value)}`)};
  add("Service",label);add("Name",data.name);add("Phone",data.phone);add("City",data.city);add("Vehicle",data.car);add("Car type",data.carType);
  if(["car-registration","ownership-transfer","sell-it-for-me"].includes(slug))add("Registration province",data.province);
  if(slug==="ownership-transfer")add("Filer",data.filer);
  if(slug==="auction-sheet-verification")add("Chassis number",data.chassis);
  if(slug==="car-finance"){add("Model",data.model);add("Tenure (years)",data.tenure);add("Down payment (%)",data.downPayment)}
  add("Model year",data.year);add("Variant",data.variant);add("Package",selectedPackageName||draftPackage);add("Notes",data.notes);
  const msg=`CA HUBB service enquiry (not a confirmed booking)\n${fields.join("\n")}\nPlease advise next steps and availability.`;
  // Preserve the original WhatsApp enquiry, even when the admin API cannot accept it.
  let popup=null;
  try{popup=window.open('about:blank','_blank');if(popup)popup.opener=null;}catch{}
  let requestId=null;
  let notice='This enquiry has not been saved in the admin panel. You can still send it through WhatsApp.';
  try{
   if(!['auction-sheet-verification','ownership-transfer'].includes(slug)){
    notice='WhatsApp enquiry only: the existing admin booking API needs additional information not collected by this form.';
   }else if(!token){
    notice='Sign in to save requests in the admin panel. You can still continue on WhatsApp.';
   }else{
    let endpoint,payload;
    if(slug==='auction-sheet-verification'){
     const chassis=data.chassis.trim().toUpperCase();
     if(!validPhone(data.phone)||chassis.length>50||!/[A-Z]/.test(chassis)||!/\d/.test(chassis))throw new Error('A valid phone number and chassis number are required by the admin API.');
     endpoint='auction-sheet-verification-requests';payload={chassis_number:chassis,phone_number:data.phone};
    }else{
     if(!clean(data.name)||clean(data.name).length>150||!validPhone(data.phone)||!clean(data.variant)||clean(data.variant).length>150||!/^\d{4}$/.test(data.year)||Number(data.year)<1990||Number(data.year)>new Date().getFullYear()||!provinces.includes(data.province)||!['Yes','No'].includes(data.filer))throw new Error('The admin API needs a valid name, phone, model year, variant, registration province and filer status.');
     const models=await Api.get('get-car-models',{timeout:10000});
     if(models.data?.error!==false||!Array.isArray(models.data?.data))throw new Error('Could not load the admin vehicle catalogue.');
     const norm=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
     const matches=models.data.data.filter(m=>norm([m.brand_name,m.name].filter(Boolean).join(' '))===norm(data.car)||norm(m.name)===norm(data.car));
     if(matches.length!==1||!Number.isSafeInteger(Number(matches[0].id))||Number(matches[0].id)<1)throw new Error('Enter an exact, unique make/model from the admin vehicle catalogue.');
     endpoint='car-ownership-requests';payload={full_name:data.name.trim(),phone_number:data.phone,is_filer:data.filer==='Yes',car_model_id:Number(matches[0].id),model_year:Number(data.year),car_variant:data.variant.trim(),registration_place:data.province};
    }
    const res=await Api.post(endpoint,payload,{timeout:15000,headers:{Accept:'application/json'}});
    if(![200,201].includes(res.status)||res.data?.error!==false||!res.data?.data?.id)throw new Error(res.data?.message||'Admin submission was not confirmed.');
    requestId=res.data.data.id;notice=`Admin request #${requestId} saved. Review and send your WhatsApp message.`;
   }
  }catch(err){
   const errors=err?.response?.data?.errors;
   const reason=errors?Object.values(errors).flat().join(' '):err?.response?.data?.message||err?.message||'Unknown error';
   notice=`Admin submission not confirmed: ${reason} You can still send your WhatsApp enquiry. Check with admin before retrying.`;
  }finally{
   const url=`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(requestId?`${msg}\nAdmin request ID: ${requestId}`:msg)}`;
   setWaLink(url);setSubmissionNotice(notice);
   try{if(popup&&!popup.closed)popup.location.replace(url);}catch{}
   submitting.current=false;setBusy(false);
  }
 }
 function previousStep(){setStep(s=>Math.max(0,s-1));setError("")}
 if(draft.status!=='ready')return <DraftPrompt draft={draft} title={`Continue your ${service.name} draft?`} newLabel="Create New Request" onRestore={saved=>{setData({...initial,...Object.fromEntries(Object.keys(initial).filter(k=>Object.prototype.hasOwnProperty.call(saved.data||{},k)).map(k=>[k,saved.data[k]]))});setDraftPackage(saved.packageName||'');setStep(Math.max(0,Math.min(steps-1,Number(saved.step)||0)));setError('')}}/>;
 /* CAHUBB_SERVICE_BACK_V1 */
 return <main className="ca-v7-detail-main"><header className="ca-v7-detail-nav">{step>0?<button type="button" className="ca-v7-back" aria-label="Previous form step" onClick={previousStep}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>:<Link replace href={`/services/${slug}`} className="ca-v7-back" aria-label={`Back to ${service.name}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></Link>}<h1>{service.name} — Request</h1></header><div className="ca-v7-detail-body"><section className="cah-service-request" id="cah-service-request" aria-label={`${label} request form`}>
  <div className="cah-request-top"><div><p className="cah-request-label">CA HUBB SERVICE REQUEST</p><h2>{slug==="auction-sheet-verification"?"Enter chassis number":slug==="car-finance"?"Car Finance — Enquiry": "Let's get you started"}</h2><p>{slug==="auction-sheet-verification"?"Share your chassis number to enquire about verification.":"Complete the form to prepare your enquiry for the CA HUBB team."}</p></div><span className="cah-request-count">{step+1} / {steps}</span></div>
  {twoStep&&<div className="cah-request-progress"><span className={step===0?"active":"done"}>1 · Basic info</span><span className={step===1?"active":step>1?"done":""}>2 · {slug==="car-inspection"?"Expert visit":slug==="sell-it-for-me"?"Car details":"Car info"}</span>{steps===3&&<span className={step===2?"active":""}>3 · Review</span>}</div>}
  <form onSubmit={advance} noValidate>
   {slug==="auction-sheet-verification"?<div className="cah-request-grid"><FormField label="Chassis number" value={data.chassis} onChange={set("chassis")} required placeholder="e.g. NCP165-1234567"/><FormField label="Contact number (optional)" type="tel" value={data.phone} onChange={set("phone")} placeholder="03xx xxxxxxx"/></div>:
   slug==="car-finance"?<><ButtonGroup label="Choose car type" options={["New Car","Used Car"]} value={data.carType} onChange={set("carType")}/><div className="cah-request-grid"><FormField label="City" value={data.city} onChange={set("city")} required/><FormField label="Car make / model" value={data.car} onChange={set("car")} required/><FormField label="Model year" options={modelYears} value={data.year} onChange={set("year")} placeholder="e.g. 2025"/><FormField label="Variant" value={data.variant} onChange={set("variant")}/><FormField label="Tenure (years)" type="number" value={data.tenure} onChange={set("tenure")} required/><FormField label="Down payment (%)" type="number" value={data.downPayment} onChange={set("downPayment")} required/></div></>:
   slug==="car-inspection"&&step===2?<div className="cah-request-review"><p><strong>Name:</strong> {data.name}</p><p><strong>Phone:</strong> {data.phone}</p><p><strong>City:</strong> {data.city}</p><p><strong>Car:</strong> {data.car}</p><p>Review your details. Continue to WhatsApp to discuss inspector availability and checkout with CA HUBB. No payment is processed here.</p></div>:
   step===0?<div className="cah-request-grid"><FormField label="Full name" value={data.name} onChange={set("name")} required/><FormField label="Phone number" type="tel" value={data.phone} onChange={set("phone")} required placeholder="03xx xxxxxxx"/>{slug!=="ownership-transfer"&&<FormField label="Where do you live?" value={data.city} onChange={set("city")} required placeholder="City"/>}{slug==="ownership-transfer"&&<ButtonGroup label="Are you a filer?" options={["Yes","No"]} value={data.filer} onChange={set("filer")}/>}</div>:
   <><div className="cah-request-grid"><FormField label="Select car / Make-model" value={data.car} onChange={set("car")} required placeholder="e.g. Honda Civic"/>{slug==="sell-it-for-me"&&<FormField label="City" value={data.city} onChange={set("city")} required/>}<FormField label="Model year" options={modelYears} value={data.year} onChange={set("year")}/><FormField label="Variant" value={data.variant} onChange={set("variant")}/></div><ButtonGroup label="Choose car type" options={["Used Car","New Car"]} value={data.carType} onChange={set("carType")}/>{slug!=="car-inspection"&&<ButtonGroup label="Where is the vehicle registered?" options={provinces} value={data.province} onChange={set("province")}/>}</>}
   {error&&<p className="cah-form-error" role="alert">{error}</p>}
   <div className="cah-form-actions">{step>0&&<button type="button" className="secondary" onClick={previousStep}>Back</button>}<button type="submit" className="primary" disabled={busy}>{busy?"Submitting…":step<steps-1?"Continue":"Continue on WhatsApp"}</button></div>
  </form>
  {submissionNotice&&<p role="status">{submissionNotice}</p>}{waLink&&<a href={waLink} target="_blank" rel="noopener noreferrer">Open WhatsApp again</a>}
  {draft.error&&<p role="alert">{draft.error}</p>}
  <p className="cah-form-disclaimer">Requests open WhatsApp with your details for you to review and send. Admin submission is confirmed separately when supported. No payment is processed here.</p>
 </section><div className="ca-v7-detail-home"><Link replace href={`/services/${slug}`}>Back to {service.name}</Link></div></div></main>
}
export default function ServiceDetail({service}){
 const router=useRouter();const [pkg,setPkg]=useState({id:"",name:""});
 return <main className="ca-v7-detail-main"><header className="ca-v7-detail-nav"><Link replace href="/#ca-services-title" aria-label="Back to CA HUBB services" className="ca-v7-back"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></Link><h1>{service.name}</h1></header><div className="ca-v7-detail-body"><section className="ca-v7-hero"><div className="ca-v7-hero-intro"><h2>{service.name}</h2><h3>{service.hero}</h3><p>{service.description}</p></div><div className="ca-v7-hero-art"><img src={`/ca-hubb-app/services/${service.image}`} alt="" /></div>{service.points?.length>0&&<ul className="ca-v7-points">{service.points.map(p=><li key={p}><span aria-hidden="true">✓</span>{p}</li>)}</ul>}{service.action&&!service.comingSoon&&<Link className="cah-v47-hero-action" href={`/services/${service.slug}/request`}>{service.action}</Link>}{service.comingSoon&&<p className="ca-v7-unavailable">Coming Soon</p>}</section>{service.packageType&&<Packages type={service.packageType} heading={service.packageHeading} selected={pkg.id} onChoose={(id,name)=>{router.push(`/services/${service.slug}/request?package=${encodeURIComponent(name)}`)}}/>} {service.slug==="car-finance"&&<section className="cah-v53-finance-panel" aria-label="Car finance comparison"><h2>Best car financing banks and rates in Pakistan</h2><div className="cah-v53-finance-table-wrap"><table className="cah-v53-finance-table"><thead><tr><th>Bank</th><th>Finance</th><th>Insurance</th><th>Fee</th></tr></thead><tbody><tr><td colSpan={4}>Verified bank rates are not connected yet. Contact CA HUBB or the lender for current financing offers.</td></tr></tbody></table></div><p className="cah-v53-finance-note">Rates and eligibility vary. No bank rate or financing approval is guaranteed on this page.</p></section>}{service.steps?.length>0&&<section className="ca-v7-detail-section"><h2>How it works</h2><ol className="ca-v7-steps">{service.steps.map(s=><li key={s}>{s}</li>)}</ol></section>}{service.extra&&<section className="ca-v7-detail-section"><p>{service.extra}</p></section>}<div className="ca-v7-detail-home"><Link replace href="/#ca-services-title">Back to CA HUBB Home</Link></div></div></main>
}
