"use client";
import {StayPrompt} from "@/components/PagesComponent/ShortStay/StayAccess";
import {requiredCode} from "@/components/PagesComponent/ShortStay/core/staySubscription.mjs";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react";
import Api from "@/api/AxiosInterceptors";
import { firebaseAuth } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { readSmartStayLocalPhotos } from "@/components/PagesComponent/ShortStay/core/smart-stay-photo-bridge";
import { SubmissionRecovery, useStayOwner } from "@/components/PagesComponent/ShortStay/core/LaravelListingFields";
import { submitListing, errorText } from "@/components/PagesComponent/ShortStay/core/laravelListingSubmission.mjs";
const SUBMISSION_KEY = "cahubb-smart-stay-submission-v1";
export default function SmartStaySubmitPanel({fields,ready,onEdit}) {
    const owner=useStayOwner();
    const [agreed, setAgreed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState("");
    const [error, setError] = useState("");
    const [successId, setSuccessId] = useState("");
    const [blocked,setBlocked]=useState(null);
    const lock = useRef(false);
    useEffect(()=>{setSuccessId("");setError("");},[owner?.uid]);
    async function submit() {
        if (lock.current || successId) return;
        if(!owner||!ready||!agreed||!fields)return;
        lock.current = true; setBusy(true); setError("");
        try {
            const current = firebaseAuth.currentUser;
            if (!current || current.uid !== owner.uid) throw new Error("Please sign in to your owner account.");
            const saved = JSON.parse(localStorage.getItem(SUBMISSION_KEY) || "null");
            if (saved?.ownerId === current.uid && saved.status === "pending")
                throw new Error("This Smart Stay draft has already been submitted. Reference: "+saved.listingId+". Use the existing draft workflow to start a different property.");
            const photos = await readSmartStayLocalPhotos();
            const id = await submitListing({
                api:Api, storage:localStorage, owner:current.uid, scope:"smart",
                currentOwner:()=>firebaseAuth.currentUser?.uid,
                fields,
                photos, progress:setProgress
            });
            setSuccessId(id);
            // Retain existing submission marker for the Smart Stay draft gate.
            try {localStorage.setItem(SUBMISSION_KEY,JSON.stringify({ownerId:current.uid,listingId:id,status:"pending"}));}
            catch {setError("Listing submitted, but the legacy local marker could not be saved. Reference: "+id);}
        } catch (cause) { if(cause?.code===requiredCode) setBlocked(cause.state); setError(errorText(cause)); }
        finally { setProgress("");setBusy(false);lock.current=false; }
    }
    return <section className="rounded-2xl border border-[#E2D4B5] bg-[#FFF9EE] p-4 sm:p-6 dark:bg-[#302719]">
    {blocked && <StayPrompt state={blocked} onClose={()=>setBlocked(null)}/>}
    <div className="flex items-start gap-3">
      <ShieldCheck className="mt-0.5 size-6 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
      <div>
        <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">Submit your listing for admin approval</h2>
        <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-muted-foreground">Photos and listing details are checked before submission. Your exact address is held by the authenticated host API and is not returned in the public listing resource. A submitted property remains pending until admin approval.</p>
      </div>
    </div>
    {!owner && <p className="mt-3 text-sm">Sign in to submit this property.</p>}
    {!ready&&<p className="mt-3 text-sm">Checking saved listing and photo readiness. If no photos are available, <button type="button" className="underline" onClick={()=>onEdit(5)}>open Photo Tour</button>.</p>}
    <SubmissionRecovery owner={owner} scope="smart" busy={busy} onDifferent={prior=>{const saved=JSON.parse(localStorage.getItem(SUBMISSION_KEY)||"null");if(saved?.ownerId===owner?.uid && String(saved.listingId)===String(prior.id)) localStorage.removeItem(SUBMISSION_KEY);}} onVerified={id=>{if(id){setSuccessId(id);try{localStorage.setItem(SUBMISSION_KEY,JSON.stringify({ownerId:owner.uid,listingId:id,status:"pending"}));}catch{}}else setSuccessId("");}}/>
    {successId ? <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-[#163427]"><CheckCircle2 className="mr-2 inline size-4"/>Submitted for review. Reference: <strong>{successId}</strong>. It is not yet published.</div> : <>
      <label className="mt-4 flex items-start gap-3 text-sm text-[#09243E] dark:text-foreground">
        <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} disabled={busy || !owner} className="mt-1 accent-[#ECAE40]"/>
        <span>I confirm the property details, photos, prices and room information are accurate and that I have authority to list this property.</span>
      </label>
      <button type="button" onClick={() => void submit()} disabled={busy||!ready||!owner||!agreed} className="pv-primary-button mt-4 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:focus-visible:ring-2 dark:focus-visible:ring-ring">
        {busy ? <Loader2 className="size-4 animate-spin"/> : <Send className="size-4"/>}
        {busy ? "Submitting..." : "Submit for Approval"}
      </button>
      {progress && <p role="status" className="mt-3 text-sm text-[#09243E] dark:text-foreground">{progress}</p>}
      {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:bg-[#3B2026] dark:text-[#FCA5A5]">{error}</p>}
    </>}
    <p className="mt-3 text-xs text-slate-600 dark:text-muted-foreground">Your local draft is not deleted when you submit. Submitting a listing does not collect payments or confirm reservations.</p>
  </section>;
}
