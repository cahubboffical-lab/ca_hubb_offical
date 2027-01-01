'use client';
import {useState,useRef,useMemo} from 'react';
import {parsePhoneNumberFromString} from 'libphonenumber-js/max';
import {generateSlug} from '@/utils';
import {useAutoFormDraft} from '@/lib/useAutoFormDraft';
import {questions,answer,firstProblem,snapshot,restore,listingData,extractSuggestions,promptFor} from './listingFlow.mjs';

function phoneValid(p){
  const full='+'+p.country_code+p.contact;
  const parsed=parsePhoneNumberFromString(full);
  return !!parsed?.isValid() && parsed.number===full &&
    parsed.countryCallingCode===p.country_code && parsed.country===p.region_code?.toUpperCase();
}
function languageOf(value,previous){
  if(/[ء-يپچٹڈڑژکگںھے]/u.test(value)) return 'ur';
  if(/\b(mera|meri|hai|hain|mujhe|karna|bechna|mein|chahiye|salam|kiraye)\b/i.test(value)) return 'roman';
  if(/\b(hi|hello|selling|want|my|please|with|this|good)\b/i.test(value)) return 'en';
  return previous;
}
export function useListingSession({schema,draftKey,langId,currencies,initialCurrency,profile,send,submit,changeCategory}){
  const result=useMemo(()=>{
    try {return {rows:questions(schema)};} catch(error){return {rows:[],error:error.message};}
  },[schema]);
  const rows=result.rows;
  const [answers,setAnswers]=useState({});
  const [pending,setPending]=useState({});
  const [suggested,setSuggested]=useState({});
  const [index,setIndex]=useState(0);
  const [returnToReview,setReturn]=useState(false);
  const [language,setLanguage]=useState('');
  const [detected,setDetected]=useState('en');
  const [currency,setCurrency]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [posted,setPosted]=useState(false);
  const lock=useRef(false);
  const current=rows[index],key=current?.key;
  const input=pending[key]??answers[key]??'';
  const activeCurrency=currency||initialCurrency||currencies.find(c=>Number(c.selected)===1)?.id||currencies[0]?.id;
  const iso=currencies.find(c=>String(c.id)===String(activeCurrency))?.iso_code;
  const state=snapshot(rows,answers,{pending,suggested,language,detected,currency:activeCurrency,key,review:index===rows.length});
  const dirty=!!(Object.keys(answers).length||Object.keys(pending).length||Object.keys(suggested).length);
  const draft=useAutoFormDraft(draftKey,state,dirty,posted||busy||!!result.error,true);
  const lang=language||detected;
  const prompt=current?promptFor(current,lang,schema,answers,iso):'Review your listing';
  function resume(saved){
    const restored=restore(rows,saved);
    const session=saved.session||{};
    const problem=firstProblem(rows,restored,phoneValid);
    const at=rows.findIndex(r=>r.key===session.key);
    setAnswers(restored);
    setPending(session.pending||{});
    setSuggested({});
    setLanguage(session.language||'');
    setDetected(session.detected||'en');
    setCurrency(session.currency||'');
    setIndex(session.review&&!problem?rows.length:at>=0?at:Math.max(0,rows.indexOf(problem)));
  }
  function update(value,k=key){
    if(k==='name'||k==='description'){setSuggested({});setError('');}
    setPending(prev=>({...prev,[k]:typeof value==='function'?value(prev[k]??answers[k]??''):value}));
    setError('');
  }
  function move(i,edit=false){
    if(i<0||i>rows.length||lock.current) return;
    setSuggested({});setReturn(edit); setIndex(i); setError('');
  }
  function accept(raw=input,skip=false){
    if(!current||lock.current) return;
    try{
      if(skip && current.required) throw Error('This answer is required.');
      const value=skip?null:answer(current,raw,answers);
      if(key==='phone'&&!phoneValid(value)) throw Error('Enter a valid number including its country code.');
      if(typeof raw==='string'&&!language) setDetected(languageOf(raw,detected));
      const next={...answers,[key]:value};
      // Keep a structured answer aligned with its exact confirmed description line.
      if(key==='description'){
        for(const row of rows.filter(r=>r.closed&&!r.multiple)){
          if(Object.hasOwn(pending,row.key)||rows.filter(r=>r.label===row.label).length!==1)continue;
          const find=text=>row.options.filter(o=>String(text||'').split('\n').includes(row.label+': '+o.label));
          const before=find(answers.description), after=find(value);
          const linked=before.length===1&&before[0].value===answers[row.key];
          if(after.length===1&&(linked||!Object.hasOwn(answers,row.key)))next[row.key]=answer(row,after[0].value,next);
          else if(linked&&!after.length)delete next[row.key];
        }
      } else if(current.closed&&!current.multiple&&answers.description){
        const old=current.options.find(o=>o.value===answers[key]);
        const chosen=current.options.find(o=>o.value===value);
        if(old&&old.value!==value){
          const updated=answers.description.split('\n').map(line=>line===current.label+': '+old.label?
            (chosen?current.label+': '+chosen.label:''):line).join('\n').trim();
          if(updated)next.description=answer(rows.find(r=>r.key==='description'),updated);
          else delete next.description;
        }
      }
      // Reconfirm a dependent model when the user changes the make.
      const makeChanged=current.id && /^(?:make|brand|manufacturer)$/i.test(current.rawName?.trim()) &&
        Object.hasOwn(answers,key) && answers[key]!==value;
      const dependent=makeChanged && rows.find(row=>row.id&&/^model(?: name)?$/i.test(row.rawName?.trim()));
      if(dependent) delete next[dependent.key];
      setAnswers(next);
      const rest={...pending};delete rest[key];if(dependent) delete rest[dependent.key];setPending(rest);
      const proposals={...suggested};delete proposals[key];if(dependent) delete proposals[dependent.key];setSuggested(proposals);
      const issue=firstProblem(rows,next,phoneValid);
      const destination=returnToReview||index===rows.length-1 ? (issue?rows.indexOf(issue):rows.length) : Object.hasOwn(answers,key)?index+1:rows.findIndex((row,i)=>i>index&&!Object.hasOwn(next,row.key));
      move(destination<0?(issue?rows.indexOf(issue):rows.length):destination);
      if(issue && index===rows.length-1) setError('Please check '+issue.label+'.');
    }catch(e){setError(e.message);}
  }
  function updatePhotos(files){
    if(lock.current) return;
    if(files.length>5){setError('Choose up to five photos.');return;}
    if(files.length){
      try{answer(rows.find(r=>r.key==='photos'),files);}
      catch(e){setError(e.message);return;}
    }
    setAnswers(prev=>({...prev,photos:files}));setError('');
  }
  const phone=input&&key==='phone'?input:answers.phone||profile;
  function confirmPhone(){
    try{
      const parsed=parsePhoneNumberFromString('+'+phone.country_code+phone.contact);
      if(!parsed?.country||!parsed.isValid()) throw Error('Check your country and phone number.');
      accept({contact:parsed.nationalNumber,country_code:parsed.countryCallingCode,region_code:parsed.country.toLowerCase(),confirmed:true});
    } catch(e){setError(e.message);}
  }
  function confirmSuggestions(){
    if(lock.current) return;
    try{
      const next={...answers},rest={...pending};
      for(const row of rows){
        if(Object.hasOwn(next,row.key)||!Object.hasOwn(suggested,row.key)) continue;
        next[row.key]=answer(row,suggested[row.key],next);
        delete rest[row.key];
      }
      setPending(rest);setAnswers(next);setSuggested({});
      const issue=firstProblem(rows,next,phoneValid);
      move(issue?rows.indexOf(issue):rows.length);
    }catch(e){setError(e.message);}
  }
  async function suggest(){
    if(lock.current||typeof input!=='string'||!input.trim()) return;
    lock.current=true;setBusy(true);setError('');
    try{
      const languageHint=language||languageOf(input,detected);
      const proposed=await extractSuggestions(send,schema,rows,answers,input,languageHint);
      if(!Object.keys(proposed).length) throw Error('No suggestions found. Enter your answer directly.');
      setSuggested(proposed);setDetected(languageHint);
    }catch(e){setError(e.message);}
    finally{setBusy(false);lock.current=false;}
  }
  async function reset(change=false){
    if(lock.current) return;
    lock.current=true;setBusy(true);
    try{
      try { await draft.clear(); } catch(e) { if(!draft.error) throw e; }
      setAnswers({});setPending({});setSuggested({});setIndex(0);setError('');setReturn(false);setCurrency('');
      if(change) changeCategory();
    }catch{setError('Unable to clear the saved draft. Try again.');}
    finally{lock.current=false;setBusy(false);}
  }
  async function publish(){
    if(lock.current||posted||current||!rows.length||draft.status!=='ready') return;
    const issue=firstProblem(rows,answers,phoneValid);
    if(issue){move(rows.indexOf(issue),true);return;}
    if(activeCurrency && !iso){move(2,true);setError('Check your currency.');return;}
    lock.current=true;setBusy(true);setError('');
    try{
      const payload=listingData(rows,answers,phoneValid,langId,activeCurrency,generateSlug);
      const saved=await submit(payload);
      if(!saved?.id&&!saved?.slug) throw Error('Check My Ads before retrying.');
      setPosted(true);
      try{await draft.clear();}catch{setError('Listing saved. Local draft cleanup failed.');}
    }catch(e){setError(e.message);}
    finally{lock.current=false;setBusy(false);}
  }
  return {dirty,draft,resume,rows,current,index,input,answers,pending,update,updatePhotos,move,accept,confirmPhone,phone,
    error,setError,schemaError:result.error,prompt,lang,language,setLanguage,suggest,suggested,confirmSuggestions,dismissSuggestions:()=>setSuggested({}),
    activeCurrency,iso,setCurrency,busy,setBusy,posted,reset,publish};
}
