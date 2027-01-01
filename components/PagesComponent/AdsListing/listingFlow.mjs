import {wordLimits,countWords} from '../../../lib/caListingWords.mjs';
import {question} from './listingSuggestions.mjs';
// Mirrors the app's listing_chat.dart. Options always retain their API values.
const core = (key,label,type='text',required=true) => ({key,label,type,required,options:[]});
const digits = s => String(s).replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)%16));
const norm = s => digits(s).trim().toLowerCase().replace(/[.?!۔؟]+$/u,'');
export function questions({job,priceRequired,fields}) {
  const rows = [core('name',job?'Job title':'Listing title'),core('description','Description')];
  if(job) rows.push(core('min_salary','Minimum salary','money'),core('max_salary','Maximum salary','money'));
  else rows.push(core('price','Asking price','money',priceRequired));
  const seen = new Map();
  for (const f of fields) {
    if(f.id==null || !String(f.name || f.translated_name || '').trim()) throw Error('Incomplete field in category data.');
    const id = String(f.id);
    const options = Array.isArray(f.values) ? f.values.map((v,i)=>({
      value:['string','number'].includes(typeof v)?String(v):'', label:String((Array.isArray(f.translated_value)&&f.translated_value[i]) || v)
    })).filter(o=>o.value.trim()) : [];
    // Same year roll-forward as CustomFieldModel._missingYears in the app.
    if(/^(year|model year|manufacturing year|year of manufacture)$/i.test(String(f.name).trim())){
      const newest=options.reduce((n,o)=>/^\d{4}$/.test(o.value)?Math.max(n,+o.value):n,0);
      if(newest>=1900) for(let i=newest+1;i<=new Date().getFullYear();i++)
        options.unshift({value:String(i),label:String(i)});
    }
    const row = {...core('field:'+id,f.translated_name||f.name,f.type,Number(f.required??f.is_required)===1),
      id, options, rawName:f.name, min:Number(f.min_length)||0, max:Number(f.max_length)||0,
      file:['file','fileinput'].includes(f.type), multiple:f.type==='checkbox',
      closed:['checkbox','radio','dropdown','select'].includes(f.type)};
    if(seen.has(id)) {
      const old=seen.get(id);
      if(old.type!==row.type || old.rawName!==row.rawName) throw Error('Conflicting category fields. Reload this category.');
      old.required ||= row.required;
      if(row.options.length) old.options=row.options;
      continue;
    }
    seen.set(id,row);
    rows.push(row);
  }
  return rows.concat(core('photos','Listing photos','photos'),core('phone','Contact number','phone'),core('location','Location','location'));
}
export function amount(raw) {
  const s=norm(raw).replace(/^(?:asking price|price)\s*(?:is|hai|:)?\s*/,'').replace(/\s+(?:hai|hain)$/,'').replace(/^(?:pkr|rs\.?|روپے)\s*/,'').replace(/\s*(?:pkr|rupees|روپے)$/,'');
  const factors={million:1e6,thousand:1e3,crore:1e7,cr:1e7,کروڑ:1e7,lakh:1e5,lac:1e5,لاکھ:1e5,hazaar:1e3,hazar:1e3,k:1e3,ہزار:1e3};
  if(/^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})$/.test(s)) return s.replaceAll(',','');
  if(/^\d+$/.test(s)) return s;
  let total=0, rest=s, last=Infinity;
  while(rest){
    const m=rest.match(/^(\d+(?:\.\d+)?)\s*(million|thousand|crore|cr|کروڑ|lakh|lac|لاکھ|hazaar|hazar|k|ہزار)\s*/);
    if(!m || factors[m[2]]>=last) return '';
    last=factors[m[2]];
    total+=Number(m[1])*last;
    rest=rest.slice(m[0].length);
  }
  return s && Math.abs(total-Math.round(total))<1e-6 ? String(Math.round(total)) : '';
}
export function answer(q,raw,answers={}) {
  if(q.type==='photos'){
    if(!Array.isArray(raw)||!raw.length||raw.length>5||raw.some(f=>!f?.size||f.size>5242880||!/^image\/(jpeg|png|webp)$/.test(f.type))) throw Error('Add a cover photo. Choose up to five JPG, PNG or WebP files under 5 MB each.');
    return raw;
  }
  if(q.type==='location'){
    if(!['country','state','city','formattedAddress'].every(k=>String(raw?.[k]??'').trim())) throw Error('Select a complete address with city, state and country.');
    const has=k=>String(raw[k]??'').trim()!=='';
    if(has('lat')||has('long')){
      if(!has('lat')||!has('long')||!(Math.abs(raw.lat)<=90&&Math.abs(raw.long)<=180)) throw Error('Select a valid map position.');
      return {...raw,lat:String(raw.lat),long:String(raw.long)};
    }
    return raw;
  }
  if(q.type==='phone'){
    if(!raw?.confirmed||!raw.contact||!raw.country_code||!raw.region_code) throw Error('Confirm a valid phone number.');
    return raw;
  }
  if(q.file){
    if(!raw?.size||!(/\.(png|jpe?g|pdf|svg)$/i.test(raw.name))) throw Error('Choose a valid attachment.');
    return raw;
  }
  const text=String(raw??'').trim();
  if(!text) throw Error(q.required?'This answer is required.':'Enter an answer or choose Skip.');
  if(q.closed && !q.options.length) throw Error('No options returned. Reload category data or try the manual form.');
  if(q.closed){
    const match=v=>{
      const exact=q.options.find(o=>o.value===v);
      if(exact) return exact.value;
      const found=q.options.filter(o=>[norm(o.value),norm(o.label)].includes(norm(v)));
      if(found.length!==1) throw Error('Select a valid option from this category.');
      return found[0].value;
    };
    if(!q.multiple) return match(text);
    if(Array.isArray(raw)) return [...new Set(raw.map(match))];
    try { return [match(text)]; } catch { return [...new Set(text.split(/[,،]/).map(match))]; }
  }
  if(q.type==='money'){
    const n=amount(text);
    if(!/^\d{1,10}$/.test(n)||Number(n)<=0||Number(n)>1000000000) throw Error('Enter a whole amount up to 1,000,000,000.');
    if(q.key==='max_salary' && +n<=Number(answers.min_salary)) throw Error('Maximum salary must exceed minimum salary.');
    return n;
  }
  const limit=wordLimits[q.key];
  if(limit && countWords(text)>limit) throw Error('Use at most '+limit+' words.');
  if(q.key==='description' && /[:：]$/.test(text)) throw Error('Complete the last detail or remove the empty heading.');
  if(q.key==='name' && /^(hi|hello|hey|salam|aoa|assalam o alaikum|السلام علیکم)$/i.test(norm(text))) throw Error('Welcome! Please enter the listing title.');
  if(q.min && text.length<q.min || q.max && text.length>q.max) throw Error('Length must be '+q.min+' to '+(q.max||'unlimited')+' characters.');
  if(/mileage|\bbuilt[\s-]*up area\b|\b(km|kms|kilomet(er|re)s?)\s+driven\b/i.test(q.rawName||'')){
    if(!/^\d{1,8}$/.test(digits(text))) throw Error('Enter up to 8 digits.');
    return digits(text);
  }
  if(q.type==='number'){
    if(!/^\d+(\.\d+)?$/.test(digits(text))) throw Error('Enter a number.');
    return digits(text);
  }
  return text;
}
export function partition(rows,answers) {
  const out={required:{},optional:{}};
  for(const q of rows) if(q.id && answers[q.key]!=null)
    out[q.required?'required':'optional'][q.id]=answers[q.key];
  return out;
}
export function firstProblem(rows,answers,phoneValid){
  for(const q of rows){
    if(!Object.hasOwn(answers,q.key)) return q;
    if(!q.required && answers[q.key]===null) continue;
    try {
      const v=answer(q,answers[q.key],answers);
      if(q.type==='phone'&&!phoneValid(v)) return q;
    } catch { return q; }
  }
}
export function proposals(rows,answers,draft){
  const result={};
  for(const q of rows){
    if(Object.hasOwn(answers,q.key)||q.file||['phone','location','photos'].includes(q.type)) continue;
    const raw=q.id?draft?.fields?.[q.id]:draft?.[q.key];
    if(typeof raw!=='string'&&typeof raw!=='number'&&!(q.multiple&&Array.isArray(raw))) continue;
    try { result[q.key]=answer(q,raw,{...answers,...result}); } catch { /* ask directly */ }
  }
  return result;
}

export function promptFor(q,lang,schema,answers,currency) {
  const tr=(en,roman,ur)=>lang==='ur'?ur:lang==='roman'?roman:en;
  if(q.key==='phone') return tr('Which number should buyers use?', 'Contact number confirm karein.', 'رابطے کا نمبر تصدیق کریں۔');
  if(q.key==='location') return tr('Where is the listing located?', 'Location select karein.', 'مقام منتخب کریں۔');
  if(q.key==='photos') return tr('Add a cover photo and any gallery photos.', 'Cover photo aur doosri tasveerein lagayein.', 'سرورق اور دیگر تصاویر شامل کریں۔');
  if(q.file) return tr('Attach ','File lagayein — ','فائل شامل کریں — ')+q.label;
  const history=Object.entries(answers).filter(([,v])=>typeof v==='string').map(([key,text])=>({role:'user',key:key.replace('field:','field.'),text}));
  const text=question({...q,key:q.key.replace('field:','field.'),name:q.label,choices:q.options.map(o=>o.value)},lang,schema,history);
  return q.type==='money'?text.replace(/PKR|روپے/g,currency||'').replace(/ in \?| \(\)\?/,'?'):text;
}

export function snapshot(rows,answers,session) {
  const {required,optional}=partition(rows,answers);
  const core={}, skipped=[];
  for(const q of rows) {
    if(answers[q.key]===null) skipped.push(q.key);
    else if(!q.id && answers[q.key]!=null) core[q.key]=answers[q.key];
  }
  return {required,optional,core,skipped,session};
}
export function restore(rows,saved) {
  const out={};
  for(const q of rows) {
    const v=q.id?saved.required?.[q.id]??saved.optional?.[q.id]:saved.core?.[q.key];
    if(v==null) {
      if(!q.required && saved.skipped?.includes(q.key)) out[q.key]=null;
      continue;
    }
    try { out[q.key]=answer(q,v,out); } catch { /* schema changed, ask again */ }
  }
  return out;
}

export function listingData(rows,answers,phoneValid,langId,currencyId,slugify){
  const bad=firstProblem(rows,answers,phoneValid);
  if(!langId || bad) throw Error(bad?'Check '+bad.label:'Waiting for the listing language.');
  const {required,optional}=partition(rows,answers);
  const {name,description,phone,photos,location,price,min_salary,max_salary}=answers;
  const details={name,description,slug:slugify(name),price:price??'',min_salary,max_salary,
    contact:phone.contact,country_code:phone.country_code,region_code:phone.region_code,currency_id:currencyId};
  // The marketplace identifies required fields by category field ID. Do not add new API keys.
  return {details, extras:{[langId]:{...required,...optional}},location,cover:[photos[0]],gallery:photos.slice(1)};
}

export async function extractSuggestions(send,schema,rows,answers,text,language) {
  const fields=rows.filter(q=>q.id&&!q.file&&!Object.hasOwn(answers,q.key)).map(q=>({
    id:q.id,name:q.rawName||q.label,type:q.type,values:q.options.map(o=>o.value)
  }));
  const message=JSON.stringify({category:schema.category,job:schema.job,fields,language,
    instruction:'Extract only explicitly stated listing details from the input. Leave unknown keys blank. Never infer condition, status, age, health, model, prices or other facts. Do not use contact details. Use the input language unless requested otherwise.',input:text});
  if(message.length>24000) throw Error('Too many choices for AI. Enter each answer directly.');
  const response=await send({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({operation:'draft',language,message})});
  const data=await response.json();
  if(!response.ok||!data.text) throw Error(data.error||'No AI result. Enter answers directly.');
  const raw=data.text.trim();
  const draft=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));
  return proposals(rows,answers,draft);
}
