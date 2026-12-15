"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { CheckCircle2, Clock3, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { firebaseAuth } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { checkStayReviewer, reviewStayListing, watchPendingStays, watchReviewedStays } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { staysFirebaseEnabled } from "@/components/PagesComponent/ShortStay/core/stays-domain";
import SmartStayAdminDetails from "./SmartStayAdminDetails"; // PV_SMART_STAY_ADMIN_DETAILS_V1
import { formatPkr } from "@/components/PagesComponent/ShortStay/core/stays-demo";
export default function StaysAdminClient() {
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [ready, setReady] = useState(false);
    const [pending, setPending] = useState([]);
    const [history, setHistory] = useState([]);
    const [notes, setNotes] = useState({});
    const [tab, setTab] = useState("pending");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState("");
    useEffect(() => {
        let currentVersion = 0;
        const unsubscribe = onAuthStateChanged(firebaseAuth, async (current) => {
            const version = ++currentVersion;
            setReady(false);
            setUser(current);
            setIsAdmin(false);
            if (current && staysFirebaseEnabled) {
                try {
                    const allowed = await checkStayReviewer(current);
                    if (version === currentVersion)
                        setIsAdmin(allowed);
                }
                catch (err) {
                    if (version === currentVersion)
                        setError(err instanceof Error ? err.message : "Could not verify administrator access.");
                }
            }
            if (version === currentVersion)
                setReady(true);
        });
        return () => { ++currentVersion; unsubscribe(); };
    }, []);
    useEffect(() => {
        if (!user || !isAdmin || !staysFirebaseEnabled)
            return;
        const stopPending = watchPendingStays(setPending, setError);
        const stopHistory = watchReviewedStays(setHistory, setError);
        return () => { stopPending(); stopHistory(); };
    }, [user, isAdmin]);
    async function review(stay, status) {
        if (!canReview)
            return;
        const note = status === "approved" ? "" : (notes[stay.id] || "").trim();
        if (status === "rejected" && note.length < 10) {
            setError("To reject this listing, provide a reason of at least 10 characters.");
            return;
        }
        if (!window.confirm(`${status === "approved" ? "APPROVE & publish" : "REJECT"} “${stay.title}”? Confirm you have reviewed the property, host authority, photos and applicable requirements.`))
            return;
        setBusy(stay.id);
        setError("");
        try {
            await reviewStayListing(stay.id, status, note);
            // The Firestore listener updates both queues as soon as the write succeeds.
            setNotes(old => { const next = { ...old }; delete next[stay.id]; return next; });
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Could not save the review.");
        }
        finally {
            setBusy("");
        }
    }
    const canReview = staysFirebaseEnabled && ready && !!user && isAdmin;
    return (<main className="min-h-screen bg-[#F7F8FA] px-4 py-9 text-[#09243E] sm:py-12 dark:bg-background">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-[#09243E] p-3 text-[#ECAE40]"><ShieldCheck className="size-7"/></span>
            <div><p className="text-xs font-bold uppercase tracking-widest text-[#AC7419]">CA HUBB · Admin</p><h1 className="mt-1 text-3xl font-extrabold">Stays approvals</h1><p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">Real-time manual review of hosts, entire homes and single rooms.</p></div>
          </div>
          <Link href="/property/short-stay" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold dark:border-border dark:bg-card dark:text-foreground">View Stays catalog</Link>
        </div>
        <p role="status" className="mb-5 rounded-xl bg-amber-50 p-5 text-sm">Disconnected admin interface preview. No administrative access is granted, no live records are loaded, and approvals are disabled.</p><Link href="/property/short-stay/admin/payment-review" className="mb-5 inline-block rounded-xl border bg-white px-4 py-2 font-semibold">Subscription payment review interface</Link>
        {true ? <>
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              <Summary label="Awaiting your review" count={pending.length} icon={<Clock3 className="size-5 text-amber-700"/>}/>
              <Summary label="Approved in recent view" count={history.filter(x => x.approvalStatus === "approved").length} icon={<CheckCircle2 className="size-5 text-emerald-700 dark:text-emerald-300"/>}/>
              <Summary label="Rejected in recent view" count={history.filter(x => x.approvalStatus === "rejected").length} icon={<XCircle className="size-5 text-red-700"/>}/>
            </div>
            <p className="mb-5 rounded-xl border border-amber-200 bg-[#FFF9EA] p-4 text-sm text-[#7E642B]">Publishing is a manual decision. Check the host&apos;s authority to rent, real room/property photos, accurate amenities, and building/society and local accommodation requirements. Approval is not a legal-title certification.</p>
            <div className="mb-5 flex gap-2">
              <button type="button" onClick={() => setTab("pending")} aria-pressed={tab === "pending"} className={`rounded-xl px-5 py-2.5 text-sm font-bold ${tab === "pending" ? "bg-[#09243E] text-white" : "border border-slate-200 bg-white dark:border-border dark:bg-card"}`}>Pending ({pending.length})</button>
              <button type="button" onClick={() => setTab("history")} aria-pressed={tab === "history"} className={`rounded-xl px-5 py-2.5 text-sm font-bold ${tab === "history" ? "bg-[#09243E] text-white" : "border border-slate-200 bg-white dark:border-border dark:bg-card"}`}>Reviewed history</button>
            </div>
            <div aria-live="polite" className="space-y-5">
              {(tab === "pending" ? pending : history).length === 0 ? <p className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500 dark:border-border dark:bg-card dark:text-muted-foreground">{tab === "pending" ? "No review records loaded. Connect the authorized CA HUBB backend to populate this queue." : "No approved or rejected stays found yet."}</p>
                : (tab === "pending" ? pending : history).map(stay => (<article key={stay.id} className="overflow-hidden rounded-2xl border border-[#E9EBEF] bg-white shadow-sm sm:flex dark:bg-card dark:text-foreground">
                  <div className="relative h-52 w-full shrink-0 bg-slate-100 sm:h-auto sm:w-64 dark:bg-muted dark:text-foreground">
                    {stay.imageUrls[0] && <Image src={stay.imageUrls[0]} alt={`Photo submitted for ${stay.title}`} fill sizes="(max-width:640px) 100vw, 256px" unoptimized className="object-cover"/>}
                  </div>
                  <div className="min-w-0 flex-1 p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-lg font-bold">{stay.title}</h2><span className={`rounded-full px-3 py-1 text-xs font-bold ${stay.approvalStatus === "approved" ? "bg-green-50 text-green-700" : stay.approvalStatus === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{stay.approvalStatus}</span></div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">{stay.category} · {stay.area}, {stay.city} · Up to {stay.maxGuests} guests · {stay.bedrooms} bedroom(s)</p>
                    {stay.bathroomAccess && stay.bathroomAccess !== "Not applicable" && <p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">{stay.bathroomAccess} bathroom</p>}
                    <p className="mt-2 font-bold">{formatPkr(stay.nightlyRatePkr)} / night <span className="text-xs font-normal text-slate-500 dark:text-muted-foreground">(asking rate)</span></p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-muted-foreground">{stay.description}</p>
                    {stay.smartStay && <SmartStayAdminDetails details={stay.smartStay}/>}
                    <p className="mt-3 break-all text-xs text-slate-500 dark:text-muted-foreground">Host UID: {stay.ownerId} · {stay.imageUrls.length} photo(s) · ID: {stay.id}</p>
                    {tab === "pending" ? <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-border">
                      <label className="block text-sm font-semibold">Rejection reason {" "}<span className="font-normal text-slate-500 dark:text-muted-foreground">(required for rejection; visible to the host, not published)</span><textarea value={notes[stay.id] || ""} maxLength={500} rows={2} onChange={event => setNotes(old => ({ ...old, [stay.id]: event.target.value }))} placeholder="e.g. Please provide clear photos of the room and bathroom." className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#ECAE40] dark:border-border"/></label>
                      <div className="flex flex-wrap gap-3">
                        <button type="button" disabled={!canReview || busy === stay.id} onClick={() => review(stay, "approved")} className="inline-flex items-center gap-2 rounded-xl bg-[#09243E] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy === stay.id ? <Loader2 className="size-4 animate-spin"/> : <CheckCircle2 className="size-4"/>} Approve & publish</button>
                        <button type="button" disabled={!canReview || busy === stay.id} onClick={() => review(stay, "rejected")} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-700 disabled:opacity-50"><XCircle className="size-4"/> Reject listing</button>
                      </div>
                    </div> : <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-background dark:text-muted-foreground"><p>Reviewed by {stay.reviewedBy || "admin (legacy record)"}</p>{stay.reviewNote && <p className="mt-1 whitespace-pre-wrap">Review note: {stay.reviewNote}</p>}</div>}
                  </div>
                </article>))}
            </div>
          </> : null}
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      </div>
    </main>);
}
function Summary({ label, count, icon }) {
    return <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-border dark:bg-card dark:text-foreground"><div><div className="text-3xl font-extrabold">{count}</div><p className="mt-1 text-xs text-slate-500 dark:text-muted-foreground">{label}</p></div>{icon}</div>;
}
