"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import Api from "@/api/AxiosInterceptors";
import {Dialog,DialogContent,DialogTitle,DialogDescription,DialogFooter} from "@/components/ui/dialog";
import {allowed,checkStayAccess,denial,planUrl,preview} from "./core/staySubscription.mjs";

export function StayPrompt({state,onClose}) {
  return <Dialog open={Boolean(state)} onOpenChange={open=>{if(!open) onClose();}}>
    <DialogContent className="max-w-[min(92vw,28rem)]">
      <DialogTitle>{state==="pending" ? "Payment under review" : "Short Stay Subscription Required"}</DialogTitle>
      <DialogDescription>{denial(state)}</DialogDescription>
      {preview && <small>Local preview only</small>}
      <DialogFooter className="gap-3">
        <button type="button" onClick={onClose}>Cancel</button>
        {state!=="pending" && <Link className="rounded-xl bg-[#09243E] px-4 py-3 text-center text-sm font-bold text-white" href={planUrl}>View Short Stay Packages</Link>}
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}

export default function StayAccess({owner,children}) {
  const router=useRouter();
  const [state,setState]=useState("loading");
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const ctrl=new AbortController();
    checkStayAccess(Api,owner,ctrl.signal).then(value=>{
      if(!ctrl.signal.aborted) setState(value);
    }).catch(()=>{if(!ctrl.signal.aborted) setState("error");});
    return ()=>ctrl.abort();
  },[owner,attempt]);
  if(allowed(state)) return children;
  if(state==="loading") return <p role="status">Checking your Short Stay allowance…</p>;
  return <div className="space-y-4">
    {state==="error" ? <p role="alert">Unable to verify your Short Stay allowance.</p> :
      <StayPrompt state={state} onClose={()=>router.replace("/property/short-stay")}/>}
    <button type="button" className="underline" onClick={()=>{setState("loading");retry(n=>n+1);}}>Check again</button>
    <Link className="ml-4 underline" href="/property/short-stay">Back to Short Stay</Link>
  </div>;
}
