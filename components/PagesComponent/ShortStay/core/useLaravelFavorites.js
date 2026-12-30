"use client";
import {useEffect,useRef,useState} from "react";
import Api from "@/api/AxiosInterceptors";
import {useAuthUser} from "./useAuthUser";
import {createLifecycle} from "./laravelStayLifecycle.mjs";
const api=createLifecycle(Api);
export function useLaravelFavorites(){
 const {user}=useAuthUser(),uid=user?.uid;
 const [state,setState]=useState(null),[notice,setNotice]=useState(""),[revision,setRevision]=useState(0);
 const lock=useRef(false),active=useRef(uid);active.current=uid;
 useEffect(()=>{const ctrl=new AbortController();setNotice("");if(!uid)return;setState(null);
  (async()=>{const ids=new Set();let page=1;for(let n=0;page&&n<20;n++){const r=await api.favorites(page,ctrl.signal);r.rows.forEach(x=>ids.add(String(x.id)));page=r.next;}if(page)throw Error("Too many saved properties to load at once.");if(!ctrl.signal.aborted)setState({uid,ids:[...ids]});})().catch(()=>{if(!ctrl.signal.aborted)setNotice("Unable to load saved properties.");});
  return()=>ctrl.abort();
 },[uid,revision]);
 const ready=Boolean(uid&&state?.uid===uid),saved=ready?state.ids:[];
 async function toggle(id){if(!uid){setNotice("Sign in to save a property.");return;}if(!ready){setRevision(n=>n+1);return;}if(lock.current)return;lock.current=true;setNotice("");const wasSaved=saved.includes(String(id));try{await api.favorite(id,!wasSaved);if(!wasSaved&&active.current===uid)window.caPixel?.send("AddToWishlist",{content_category:"short_stay"});if(active.current===uid)setState(old=>old?.uid===uid?{uid,ids:wasSaved?old.ids.filter(x=>x!==String(id)):[...new Set([...old.ids,String(id)])]}:old);}catch{if(active.current===uid)setNotice("Unable to update saved properties.");}finally{lock.current=false;}}
 return {saved,toggle,notice,ready};
}
