"use client";
import {StayPrompt} from "@/components/PagesComponent/ShortStay/StayAccess";
import {requiredCode} from "@/components/PagesComponent/ShortStay/core/staySubscription.mjs";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { ArrowLeft, CheckCircle2, HousePlus, Loader2, ShieldCheck } from "lucide-react";
import { firebaseAuth } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import Api from "@/api/AxiosInterceptors";
import { ListingFields, ManualPhotos, SubmissionRecovery, useListingFields, manualInitial } from "@/components/PagesComponent/ShortStay/core/LaravelListingFields";
import { submitListing, errorText, submissionIssues } from "@/components/PagesComponent/ShortStay/core/laravelListingSubmission.mjs";
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#ECAE40] focus:ring-2 focus:ring-[#ECAE40]/20";
const labelClass = "block text-sm font-semibold text-[#09243E]";
export default function NewStayClient() {
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [fields, setFields] = useListingFields(manualInitial());
    const [photos, setPhotos] = useState([]);
    const [meta,setMeta]=useState(null);
    const [progress, setProgress] = useState("");
    const [blocked,setBlocked]=useState(null);
    const lock = useRef(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [successId, setSuccessId] = useState("");
    useEffect(() => onAuthStateChanged(firebaseAuth, (current) => { setUser(current); setAuthReady(true); }), []);
    useEffect(() => {
        if (new URLSearchParams(window.location.search).get("type") === "room")
            setFields(old => ({...old,type:"private",categoryLabel:"Private Room"}));
    }, [setFields]);
    useEffect(() => { setSuccessId(""); setError(""); }, [user?.uid]);
    const issues=submissionIssues({owner:user,meta,fields:{...fields,title,description},photosReady:photos.length>0&&photos.length<=50});
    async function submit(event) {
        event.preventDefault();
        if (!user || lock.current) return;
        if(issues.length){setError(issues.join(" "));return;}
        lock.current = true;
        setBusy(true); setError("");
        try {
            const id = await submitListing({
                api:Api, storage:localStorage, owner:user.uid, scope:"standard",
                currentOwner:()=>firebaseAuth.currentUser?.uid,
                fields:{...fields,title,description}, photos, progress:setProgress
            });
            setSuccessId(id);
        } catch (err) { if(err?.code===requiredCode) setBlocked(err.state); setError(errorText(err)); }
        finally { setBusy(false); lock.current=false; setProgress(""); }
    }
    return <main className="min-h-screen bg-[#F7F8FA] px-4 py-10 text-[#09243E] sm:py-14 dark:bg-background">
    {blocked && <StayPrompt state={blocked} onClose={()=>setBlocked(null)}/>}
    <div className="mx-auto max-w-3xl">
      <Link href="/property/short-stay/host" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#816928]"><ArrowLeft className="size-4"/> Host dashboard</Link>
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#AC7419]">Become a CA HUBB host</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">List your accommodation</h1><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-muted-foreground">Share accurate information and real photos. Every submission is reviewed before it appears to guests.</p></div>
      <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm">Standard listing form — submit to CA HUBB for administrator review.</p>{!authReady ? <p>Checking sign-in…</p> : !user ? <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-card dark:text-foreground"><p className="mb-4">Sign in to register as a host and submit a property.</p><Link href="/property/short-stay/sign-in" className="inline-block rounded-xl bg-[#09243E] px-5 py-3 text-sm font-bold text-white">Sign in</Link></div> : successId ? <div className="rounded-2xl border border-green-200 bg-white p-8 text-center shadow-sm dark:bg-card dark:text-foreground"><CheckCircle2 className="mx-auto size-12 text-green-600"/><h2 className="mt-4 text-2xl font-bold">Submitted for review</h2><p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Your stay is pending administrator review. It is not visible to guests yet, and no bookings can be accepted.</p><p className="mt-3 text-xs text-slate-500 dark:text-muted-foreground">Reference: {successId}</p><SubmissionRecovery owner={user} scope="standard" busy={busy} onVerified={setSuccessId}/><Link href="/property/short-stay/host" className="mt-6 inline-block rounded-xl bg-[#09243E] px-5 py-3 text-sm font-bold text-white">View host dashboard</Link></div> : <form onSubmit={submit} className="space-y-6 rounded-3xl border border-[#E9EBEF] bg-white p-5 shadow-sm sm:p-8 dark:bg-card dark:text-foreground">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-border"><HousePlus className="size-6 text-[#ECAE40]"/><div><h2 className="font-bold">Property details</h2><p className="text-xs text-slate-500 dark:text-muted-foreground">Publicly visible after approval</p></div></div>
        <label className={labelClass}>Listing title<input required minLength={12} maxLength={100} className={inputClass} disabled={busy} value={title} onChange={e => setTitle(e.target.value)} placeholder="Furnished 2-bedroom apartment in DHA Phase 6"/></label>
        <fieldset disabled={busy}><ListingFields fields={fields} setFields={setFields} onMetadata={setMeta}/></fieldset>
        <label className={labelClass}>Describe your stay<textarea required rows={5} minLength={40} maxLength={1500} className={inputClass} disabled={busy} value={description} onChange={e => setDescription(e.target.value)} placeholder="Mention the sleeping arrangements, check-in arrangements, neighborhood, building rules, parking and any important restrictions."/></label>
        <fieldset disabled={busy}><ManualPhotos photos={photos} setPhotos={setPhotos} rooms={fields.rooms}/></fieldset>
        <SubmissionRecovery owner={user} scope="standard" busy={busy} onVerified={setSuccessId}/>
        {progress && <p role="status" className="text-sm">{progress}</p>}
        <div className="rounded-xl bg-[#FFF8E9] p-4 text-xs leading-5 text-[#7C6128]"><ShieldCheck className="mb-2 size-5"/>By submitting, you confirm that you have authority to offer this accommodation, that your photos are genuine, and that applicable property and guest-registration rules will be checked before launch. Submission does not guarantee approval.</div>
        {issues.length>0&&<ul className="list-disc pl-5 text-sm text-amber-800 dark:text-amber-200" role="status">{issues.map(issue=><li key={issue}>{issue}</li>)}</ul>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#09243E] px-6 py-3.5 text-sm font-bold text-white disabled:opacity-50">{busy && <Loader2 className="size-4 animate-spin"/>}{busy ? "Uploading & submitting…" : "Submit for review"}</button>
      </form>}
    </div>
  </main>;
}
