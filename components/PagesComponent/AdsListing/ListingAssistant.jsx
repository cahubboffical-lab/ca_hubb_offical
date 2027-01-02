"use client";
import {useEffect,useRef,useState} from 'react';
import {Pencil,Camera,Image as GalleryIcon,MapPin,Mic,Square,Send,Plus,Volume2,MessageCircle,ChevronLeft,ChevronRight,X} from 'lucide-react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import {generateSlug} from '@/utils';
import {DraftPrompt} from '@/lib/useAutoFormDraft';
import {countWords,wordLimits} from '@/lib/caListingWords.mjs';
import {chatHints,addDetail} from './listingSuggestions.mjs';
import {partition,promptFor} from './listingFlow.mjs';
import {useListingSession} from './useListingSession';
import {useListingVoice,listingAiFetch} from './useListingVoice';
import ComponentFive from './ComponentFive';
import css from './ListingAssistant.module.css';

function Photo({file}) {
  const [src,setSrc]=useState('');
  useEffect(()=>{
    const url=URL.createObjectURL(file);
    setSrc(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  return src?<img alt={file.name} src={src}/>:null;
}

function display(q,value,iso){
  if(value==null) return 'Not provided';
  if(q.key==='location') return [value.formattedAddress,value.lat!=null && value.long!=null ? [value.lat,value.long].join(', ') : ''].filter(Boolean).join(' · ');
  if(q.key==='phone') return '+'+value.country_code+' '+value.contact;
  if(q.key==='photos') return value.map(f=>f.name).join(', ');
  if(q.file) return value.name;
  if(q.type==='money') return [iso,value].filter(Boolean).join(' ');
  return [value].flat().map(v=>q.options.find(o=>o.value===v)?.label||v).join(', ');
}

export default function ListingAssistant(props){
  const {mode,manual,schema,currencies,remember}=props;
  const savedAudio=useRef(null);
  const retryLock=useRef(false);
  const [canRetry,setCanRetry]=useState(false);
  const voiceMode=mode==='voice';
  const send=voiceMode?voiceRequest:listingAiFetch;
  const s=useListingSession({...props,send});
  const {rows,current:q,index,input,answers,update,accept,move,busy,error,setError,lang,iso}=s;
  const {recording,startRecording,stopRecording}=useListingVoice({busy,setBusy:s.setBusy,setError,setInput:update,voiceLanguage:s.language,sendAudio:voiceMode?sendAudio:listingAiFetch});
  const filePicker=useRef(null);
  const anchor=useRef(null);
  const rememberRef=useRef(remember);
  rememberRef.current=remember;
  const locked=busy||recording;
  const key=q?.key;
  useEffect(()=>{savedAudio.current=null;setCanRetry(false);},[key,s.draft.status]);
  async function sendAudio(opts){
    savedAudio.current=null;
    setCanRetry(false);
    try{
      const res=await voiceRequest(opts);
      if(!res.ok){
        const info=await res.clone().json().catch(()=>({}));
        if(info.temporary||[429,500,503,504].includes(res.status)){
          savedAudio.current=opts;
          setCanRetry(true);
        }
      }
      return res;
    }catch(err){
      if(err instanceof TypeError){savedAudio.current=opts;setCanRetry(true);}
      throw err;
    }
  }
  async function retryRecording(){
    if(locked||retryLock.current||!savedAudio.current)return;
    retryLock.current=true;s.setBusy(true);setError('');
    try{
      const res=await sendAudio(savedAudio.current);
      const data=await res.json();
      if(!res.ok||!data.text)throw Error(data.error||'Transcription failed.');
      update(prev=>(String(prev||'')+' '+data.text).trim());
    }catch(err){setError(err.message);}
    finally{retryLock.current=false;s.setBusy(false);}
  }
  const photos=answers.photos||[];
  const selected=Array.isArray(input)?input:[];
  const text=typeof input==='string'?input:'';
  const limit=wordLimits[key];
  const {title,groups,starter,starters}=chatHints(schema,rows,lang,answers);
  const editor=useRef(null);
  const camera=useRef(null);
  const thread=useRef(null);
  const [showMap,setShowMap]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const categoryRows=rows.filter(row=>row.id);
  const prior=rows.slice(0,index).filter(r=>Object.hasOwn(answers,r.key));
  useEffect(()=>{
    setExpanded(false);
    setShowMap(false);
    if(thread.current)thread.current.scrollTop=thread.current.scrollHeight;
  },[index,s.draft.status]);
  const proposed=s.suggested[key];
  const proposals=rows.filter(r=>s.suggested[r.key]!=null&&!Object.hasOwn(answers,r.key));
  const tr=(en,roman,ur)=>lang==='ur'?ur:lang==='roman'?roman:en;
  const canType=q&&!q.file&&!['phone','photos','location'].includes(key);
  useEffect(()=>{
    if(s.draft.status==='ready') rememberRef.current(s.dirty&&!s.posted);
  },[s.dirty,s.draft.status,s.posted]);
  useEffect(()=>{
    if(anchor.current && anchor.current.getBoundingClientRect().top<0) anchor.current.scrollIntoView({block:'start'});
    return ()=>window.speechSynthesis?.cancel();
  },[index]);
  function read(){
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance) return setError('Playback is unavailable in this browser.');
    const speech=new SpeechSynthesisUtterance(s.prompt);
    speech.lang=lang==='ur'?'ur-PK':'en-PK';
    window.speechSynthesis.cancel();window.speechSynthesis.speak(speech);
  }
  function addPhotos(e){
    const list=[...photos];
    for(const f of Array.from(e.target.files||[])){
      if(!list.some(x=>x.size===f.size&&x.name===f.name&&x.lastModified===f.lastModified)) list.push(f);
    }
    e.target.value='';
    s.updatePhotos(list);
  }
  function toggle(v){
    if(!q.multiple) return accept(v);
    update(selected.includes(v)?selected.filter(x=>x!==v):[...selected,v]);
  }
  function next(){
    if(locked) return;
    if(proposals.length&&['name','description'].includes(key)) return setError('Confirm or edit the suggestions first.');
    if(key==='name'&&(countWords(text)>15||/\b(i want|i am selling|i have|mujhe|karna hai|dena hai|bechna|kiraye par|lakh|crore)\b|بیچنا|کرائے پر|لاکھ|کروڑ/i.test(text)))return s.suggest();
    if(key==='location'&&!showMap&&!input?.formattedAddress)return setShowMap(true);
    if(key==='phone') return s.confirmPhone();
    if(!q.required && typeof input==='string' && /^(skip|chor dein|چھوڑ دیں)$/i.test(input.trim())) return accept('',true);
    if(!q.required && (input==='' || (Array.isArray(input)&&!input.length))) return accept('',true);
    accept();
  }
  function handoff(){
    const {name,description,price,min_salary,max_salary,phone,location}=answers;
    const {required,optional}=partition(rows,answers);
    manual({name:name||'',description:description||'',slug:generateSlug(name||''),price:price||'',min_salary,max_salary,
      currency_id:s.activeCurrency,...(phone||{})},{...required,...optional},photos,location);
  }
  const pictures=photos.length>0 && <div className={css.pictures}>
    {photos.map((file,i)=><div key={i+'-'+file.name}>
      <Photo file={file}/>
      {q&&<button type="button" aria-label={'Remove '+file.name} onClick={()=>s.updatePhotos(photos.filter((_,j)=>j!==i))}><X size={15}/></button>}
      {i===0?<small>Cover</small>:q?<button type="button" onClick={()=>s.updatePhotos([file,...photos.filter((_,j)=>j!==i)])}>Make cover</button>:<small>Gallery</small>}
    </div>)}
  </div>;
  function summary(fields){
    return fields.map(row=><div className={css.entry} key={row.key}>
      <div><small>{row.label}</small><div dir="auto">{display(row,answers[row.key],iso)}</div>
        {row.key==='photos'&&pictures}</div>
      <button type="button" disabled={locked} aria-label={'Edit '+row.label} onClick={()=>move(rows.indexOf(row),!q)}>Edit</button>
    </div>);
  }
  if(s.schemaError) return <p role="alert">{s.schemaError} <button type="button" onClick={props.changeCategory}>Change category</button></p>;
  if(s.posted) return <div role="status">Listing saved. {error} <a href="/my-ads">My Ads</a></div>;
  if(s.draft.status!=='ready') return <DraftPrompt draft={s.draft} title="AI listing" newLabel="Start a new listing" onRestore={s.resume}/>;
  return <section className={css.panel} aria-label="AI listing assistant" ref={anchor}>
    <div className={css.header}>
      <MessageCircle size={22} aria-hidden="true"/>
      <h2>{mode==='voice'?'AI Voice Listing':'AI Chat Listing'}</h2>
      <span>{q?'Step '+(index+1)+' of '+rows.length:'Review'}</span>
    </div>
    <progress aria-label="Listing progress" max={rows.length} value={q?index+1:rows.length}/>
    <div className={css.tools}>
      <select aria-label="Question language" disabled={locked} value={s.language} onChange={e=>s.setLanguage(e.target.value)}>
        <option value="">Auto detect</option><option value="en">English</option><option value="roman">Roman Urdu</option><option value="ur">اردو</option>
      </select>
        {q&&<button type="button" disabled={locked} title="Listen to question" aria-label="Listen to question" onClick={read}><Volume2 size={18}/></button>}
      <button type="button" disabled={locked} onClick={()=>{if(window.confirm('Discard these answers and change category?')) s.reset(true);}}>Change category</button>
      <button type="button" disabled={locked} onClick={()=>{if(window.confirm('Delete this saved draft and start over?')) {savedAudio.current=null;setCanRetry(false);s.reset();}}}>Clear chat</button>
    </div>
    <fieldset disabled={busy} className={css.body}>
      <div className={css.path}>{schema.category.join(' / ')} {q&&<strong>{q.required?tr('Required','Zaroori','لازمی'):tr('Optional','Ikhtiyari','اختیاری')}</strong>}</div>
      {q&&prior.length>0&&<div ref={thread} className={css.thread} role="log" aria-label="Conversation" tabIndex={0}>
        {prior.map(row=><div className={css.turn} key={row.key}>
          <div dir="auto" className={css.bubble}>{row.id?row.label:promptFor(row,lang,schema,answers,iso)}</div>
          <button type="button" className={css.reply} disabled={locked} aria-label={'Edit '+row.label} onClick={()=>move(rows.indexOf(row),true)}>
            <span dir="auto">{display(row,answers[row.key],iso)}</span><Pencil size={15}/>
          </button>
        </div>)}
      </div>}
      <div className={q?.id||['photos','phone','location'].includes(key)?css.card:css.basic}>
      {q?.id&&<strong className={css.counter}>{tr('Category question','Category sawal','زمرے کا سوال')} {categoryRows.indexOf(q)+1} / {categoryRows.length}</strong>}
      {['phone','location'].includes(key)&&<h4>Contact and location</h4>}
      {key==='location'&&answers.phone&&<div className={css.entry}>{display({key:'phone'},answers.phone)}
        <button type="button" disabled={locked} onClick={()=>move(index-1)}>Edit contact</button></div>}
      <div className={css.ask} aria-live="polite"><h3 dir="auto">{q?.id?q.label+(q.required?' *':''):s.prompt}</h3>
      </div>
      {q ? <>
        {q.type==='money' && currencies.length>0 && <label>Currency <select value={s.activeCurrency||''} onChange={e=>s.setCurrency(e.target.value)}>
          {currencies.map(c=><option key={c.id} value={c.id}>{c.iso_code} {c.symbol}</option>)}</select></label>}
        {(proposals.length>1||(proposals.length===1&&proposed==null))&&['name','description'].includes(key)?<div className={css.proposal}>
          <strong>{tr('Check what I understood','Jawab check karein','جوابات دیکھیں')}</strong>
          {proposals.map(r=><p key={r.key} dir="auto">{r.label} — {display(r,s.suggested[r.key],iso)}</p>)}
          <button type="button" disabled={locked} onClick={s.confirmSuggestions}>{tr('Confirm these answers','Jawab confirm karein','تصدیق کریں')}</button>
          <button type="button" disabled={locked} onClick={s.dismissSuggestions}>{tr('Discard suggestions','Suggestions hata dein','تجاویز ہٹا دیں')}</button>
        </div>:proposed!=null&&<div className={css.proposal}><small>AI suggestion · Check before using</small><p dir="auto">{display(q,proposed,iso)}</p>
          <button type="button" disabled={locked} onClick={()=>accept(proposed)}>Confirm answer</button>
          <button type="button" disabled={locked} onClick={()=>update(proposed)}>Edit suggestion</button><button type="button" disabled={locked} onClick={s.dismissSuggestions}>Discard</button></div>}
        {key==='name'&&!text&&title&&<div className={css.chips} aria-label="Suggested title">
          <button type="button" disabled={locked} onClick={()=>{if(/ for (sale|rent)$/i.test(title))accept(title);else{update(title+" ");editor.current?.focus();}}}>{title}</button>
          {/ for (sale|rent)$/i.test(title)&&<button type="button" disabled={locked} onClick={()=>{update(title+' ');editor.current?.focus();}}>{tr('Customize title','Title badlein','عنوان بدلیں')}</button>}
        </div>}
        {key==='description'&&groups.map(group=><div key={group.key}>
          <small>{group.label}</small>
          <div className={css.chips}>{group.options.slice(0,12).map((o,i)=><button key={i} type="button"
            disabled={locked} aria-pressed={text.split('\n').includes(group.label+': '+o.label)}
            onClick={()=>{update(addDetail(text,group.label,o.label));editor.current?.focus();}}>{o.label}</button>)}</div>
        </div>)}
        {key==='name'&&starter&&<div><small>{starter.label}</small><div className={css.chips}>
          {starters.slice(0,10).map((o,i)=><button key={i} type="button" disabled={locked} onClick={()=>{update(o.value+' ');editor.current?.focus();}}>{o.label}</button>)}
        </div></div>}
        {q.options.length>0&&<div className={css.chips} aria-label="Suggested answers">
          {(expanded?q.options:q.options.slice(0,12)).map((o,i)=><button key={i} type="button" disabled={locked} aria-pressed={q.multiple?selected.includes(o.value):input===o.value} onClick={()=>toggle(o.value)}>{(q.multiple?selected.includes(o.value):input===o.value)?'✓ ':''}{o.label}</button>)}
          {q.options.length>12&&<button type="button" onClick={()=>setExpanded(!expanded)}>{expanded?'Show less':'Show all ('+q.options.length+')'}</button>}
        </div>}
        {q.multiple&&<small>Choose all that apply, then select Next.</small>}
        {q.file&&<label>Attachment <input type="file" accept=".png,.jpg,.jpeg,.pdf,.svg" onChange={e=>{if(e.target.files[0]) update(e.target.files[0]);}}/>{input?.name}</label>}
        {key==='phone'&&<div className={css.phone}>
          <PhoneInput country={s.phone.region_code||'pk'} value={String(s.phone.country_code||'')+String(s.phone.contact||'')}
            inputProps={{'aria-label':'Contact number',autoComplete:'tel'}} enableSearch
            onChange={(v,c)=>{const dial=c.dialCode||'';update({contact:v.startsWith(dial)?v.slice(dial.length):v,country_code:dial,region_code:c.countryCode||'',confirmed:false});}}/>
          <small>Edit the number above, then confirm it for this listing.</small>
        </div>}
        {key==='location'&&!showMap&&<button type="button" className={css.photoAdd} onClick={()=>setShowMap(true)}><MapPin size={18}/> Select location</button>}
        {key==='location'&&!showMap&&input?.formattedAddress&&<p>{input.formattedAddress}</p>}
        {key==='location'&&showMap&&<ComponentFive embedded location={input||{}} setLocation={v=>update(v,'location')}/>}
        <input type="file" hidden ref={filePicker} multiple accept="image/png,image/jpeg,image/webp" onChange={addPhotos}/>
        {key==='photos'&&<div><button type="button" className={css.photoAdd} onClick={()=>filePicker.current.click()}><GalleryIcon size={17}/> Gallery</button>{' '}
          <input type="file" hidden ref={camera} capture="environment" accept="image/jpeg,image/png,image/webp" onChange={addPhotos}/>
          <button type="button" className={css.photoAdd} onClick={()=>camera.current?.click()}><Camera size={17}/> Camera</button> <small>JPG, PNG or WebP · 5 MB each · 5 maximum</small></div>}
        {(key==='photos'||canType)&&pictures}
        {key==='name'&&<small>{tr('Type a title or share the details by voice or text. Review AI suggestions before saving.','Title likhein ya tafseel bol kar batayein. Jawab save karne se pehle check karein.','عنوان لکھیں یا تفصیل بول کر بتائیں۔ محفوظ کرنے سے پہلے جوابات دیکھیں۔')}</small>}
        {canType&&<>
          <div className={css.composer}>
            <button type="button" aria-label="Attach photos" title="Attach photos" disabled={locked} onClick={()=>filePicker.current.click()}><Plus size={21}/></button>
            <textarea ref={editor} aria-label={q.label} rows={key==='description'?3:1} dir="auto" disabled={locked} value={text}
              placeholder={recording?'Recording…':tr('Type your answer…','Jawab likhein…','جواب لکھیں…')}
              inputMode={q.type==='number'?'decimal':'text'}
              onChange={e=>update(e.target.value)}
              onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();next();}}}/>
            {mode!=='voice'&&<button type="button" className={css.mic} aria-label={recording?'Stop recording':'Start recording'} aria-pressed={recording} onClick={recording?stopRecording:startRecording}>
              {recording?<Square size={17}/>:<Mic size={20}/>}
            </button>}
            <button type="button" className={css.send} aria-label="Send answer" disabled={locked||!text.trim()} onClick={next}><Send size={18}/></button>
          </div>
          {mode==='voice'&&<button type="button" className={css.voiceSpeak}
            aria-label={recording?'Stop recording':'Start recording'} aria-pressed={recording}
            onClick={recording?stopRecording:startRecording}>
            <span aria-hidden="true">{recording?<Square size={22}/>:<Mic size={27}/>}</span>
            {recording?tr('Tap to stop','Rokne ke liye tap karein','روکنے کے لیے دبائیں'):tr('Tap to speak','Bolne ke liye tap karein','بولنے کے لیے دبائیں')}
          </button>}
          <div className={css.hints}>
            {key==='name'&&text.trim()&&countWords(text)<=15&&<button type="button" disabled={locked} onClick={()=>accept(text)}>Use as title</button>}
            {limit&&<small>{countWords(text)} / {limit} words</small>}
            {['name','description'].includes(key)&&<button type="button" disabled={locked||!text.trim()} onClick={s.suggest}>Suggest answers from my text</button>}
          </div>
        </>}
      </>:<>
        <p>Check each answer before publishing. You can edit any row.</p>
        <h4>Required</h4>{summary(rows.filter(row=>row.required))}
        {rows.some(row=>!row.required)&&<><h4>Optional</h4>{summary(rows.filter(row=>!row.required))}</>}
      </>}
      {recording&&<p role="status">Recording… Tap stop to review the transcript.</p>}
      {busy&&<p role="status">{q?'Working…':'Saving listing…'}</p>}
      {s.draft.error&&<p role="alert">{s.draft.error}</p>}
      {error&&<p role="alert">{error}</p>}
      {voiceMode&&canRetry&&canType&&<div className={css.chips}>
        <button type="button" disabled={locked} onClick={retryRecording}>Retry recording</button>
        <button type="button" disabled={locked} onClick={()=>{savedAudio.current=null;setCanRetry(false);setError('');}}>Discard recording</button>
      </div>}
      <div className={css.nav}>
        <button type="button" disabled={!index||locked} onClick={()=>move(index-1)}><ChevronLeft size={15}/>Previous</button>
        {q&&!q.required&&<button type="button" disabled={locked} onClick={()=>accept('',true)}>Skip</button>}
        {q?(key==='location'&&!showMap&&!input?.formattedAddress?null:<button type="button" disabled={locked} className={css.primary} onClick={next}>{key==='phone'?'Confirm contact':key==='location'&&!showMap&&!input?.formattedAddress?'Select location':key==='location'?'Review listing':'Next'}<ChevronRight size={15}/></button>)
        :<button type="button" className={css.primary} onClick={()=>{if(window.confirm('Submit this listing to CA HUBB?')) s.publish();}}>Create Listing</button>}
      </div>
      </div>
      {categoryRows.length>0&&(!q||['phone','photos','location'].includes(key))&&<details className={css.history}>
        <summary>Edit category answers</summary>{summary(categoryRows)}
      </details>}
      <button className={css.manual} type="button" disabled={locked} onClick={handoff}>Continue in manual form</button>
    </fieldset>
  </section>;
}

// Only AI Voice Listing calls this helper. Never retry listing submissions.
async function voiceRequest(options){
  const headers=new Headers(options.headers);
  headers.set('X-CAHUBB-Mode','voice');
  const request={...options,headers};
  const response=await listingAiFetch(request);
  if(response.ok||![429,503].includes(response.status))return response;
  const info=await response.clone().json().catch(()=>({}));
  const delay=response.headers.get('retry-after');
  const wait=delay==null?1000:/^\d+$/.test(delay)?Number(delay)*1000:Date.parse(delay)-Date.now();
  if(!Number.isFinite(wait)||wait>2500)return response;
  if(response.status===429?delay==null:!info.temporary)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(600,wait)));
  return listingAiFetch(request);
}
