"use client";
import {useEffect,useLayoutEffect,useState} from 'react';
import {readDraft,saveDraft,deleteDraft} from './localFormDraft';
const queues=new Map();
function ordered(key,fn){const next=(queues.get(key)||Promise.resolve()).catch(()=>{}).then(fn);queues.set(key,next);const clear=()=>{if(queues.get(key)===next)queues.delete(key)};next.then(clear,clear);return next;}
export function useAutoFormDraft(key,snapshot,dirty,paused=false,saveOnCommit=false){
 const [gate,setGate]=useState({key:null,status:'checking',saved:null});
 const [error,setError]=useState('');
 const status=gate.key===key?gate.status:'checking';
 useEffect(()=>{if(!key)return;let active=true;setError('');ordered(key,()=>readDraft(key)).then(saved=>{if(active)setGate({key,status:saved?'choice':'ready',saved})}).catch(()=>{if(active){setError('Draft storage unavailable. Your changes may not be saved.');setGate({key,status:'ready',saved:null})}});return()=>{active=false}},[key]);
 // Service forms opt in to queue the committed snapshot before browser paint.
 useLayoutEffect(()=>{if(!saveOnCommit||!key||status!=='ready'||paused||!dirty)return;ordered(key,()=>saveDraft(key,snapshot)).catch(()=>setError('Automatic draft saving failed.'));},[key,status,paused,dirty,snapshot,saveOnCommit]);
 useEffect(()=>{if(saveOnCommit||!key||status!=='ready'||paused||!dirty)return;ordered(key,()=>saveDraft(key,snapshot)).catch(()=>setError('Automatic draft saving failed.'));},[key,status,paused,dirty,snapshot,saveOnCommit]);
 async function choose(restore){if(status!=='choice')return;setGate({...gate,status:'working'});try{if(restore)await restore(gate.saved);else await ordered(key,()=>deleteDraft(key));setGate({key,status:'ready',saved:null});}catch{setError('Could not open or discard the draft. Please try again.');setGate({...gate,status:'choice'});}}
 return {status,error,choose,clear:()=>ordered(key,()=>deleteDraft(key))};
}
export function DraftPrompt({draft,title,newLabel,onRestore}){
 if(draft.status==='ready')return null;
 return <div role="dialog" aria-modal="true" aria-labelledby="cah-draft-title" style={{position:'fixed',inset:0,zIndex:10000,background:'rgba(3,35,53,.55)',display:'grid',placeItems:'center',padding:20}}><div style={{width:'min(100%,460px)',background:'#fff',borderRadius:18,padding:32,textAlign:'center',boxShadow:'0 20px 50px #03233533',color:'#09243e'}}><div aria-hidden="true" style={{margin:'0 auto 20px',width:64,height:64,borderRadius:20,background:'#fbf2e3',display:'grid',placeItems:'center',color:'#b98224'}}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 2h8l5 5v15H6zM14 2v6h5M9 12h7M9 16h7"/></svg></div><h2 id="cah-draft-title" style={{fontSize:21,fontWeight:700}}>{title}</h2>{draft.status==='choice'?<><p style={{margin:'14px 0 26px',lineHeight:1.6}}>You already have a saved draft. Continue where you left off, or start fresh.</p><button autoFocus type="button" onClick={()=>draft.choose(onRestore)} style={{width:'100%',padding:14,borderRadius:12,background:'#032b47',color:'#fff',fontWeight:600}}>Continue Existing Draft →</button><button type="button" onClick={()=>draft.choose(null)} style={{width:'100%',padding:14,marginTop:12,border:'1px solid #d7e2ec',borderRadius:12,fontWeight:600}}>× {newLabel}</button></>:<p role="status">Checking saved draft…</p>}{draft.error&&<p role="alert">{draft.error}</p>}</div></div>;
}
