"use client";
import Link from "next/link";
import { StayRequestChatButton } from "../StayRequestChatButton";
import BookingHistoryPanel from "./BookingHistoryPanel";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { CalendarClock, ChevronLeft } from "lucide-react";
import { firebaseAuth } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { cancelStayRequest, watchStayRequests } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { hasActiveStayRequestHold, staysFirebaseEnabled } from "@/components/PagesComponent/ShortStay/core/stays-domain";
export default function GuestRequestsClient() {
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);
    const [received, setRequests] = useState([]);
    const [error, setError] = useState("");
    const [now, setNow] = useState(() => Date.now());
    const [busy, setBusy] = useState("");
    useEffect(() => onAuthStateChanged(firebaseAuth, (current) => { setUser(current); setReady(true); }), []);
    useEffect(() => {
        if (!user || !staysFirebaseEnabled)
            return;
        return watchStayRequests("guestId", user.uid, (items) => {
            setNow(Date.now());
            setRequests(items);
        }, setError);
    }, [user]);
    const requests = received.filter((request) => request.guestId === user?.uid);
    const nextExpiry = requests.reduce((soonest, request) => hasActiveStayRequestHold(request, now) ? Math.min(soonest, request.holdExpiresAt) : soonest, Infinity);
    useEffect(() => {
        if (!Number.isFinite(nextExpiry))
            return;
        const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, nextExpiry - Date.now()));
        return () => window.clearTimeout(timer);
    }, [nextExpiry]);
    async function cancel(id) { if (!window.confirm("Cancel this request?"))
        return; setBusy(id); setError(""); try {
        await cancelStayRequest(id);
    }
    catch (e) {
        setError(e instanceof Error ? e.message : "Unable to cancel.");
    }
    finally {
        setBusy("");
    } }
    return <main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#09243E] dark:bg-background dark:text-foreground"><div className="mx-auto max-w-3xl"><Link href="/property/short-stay" className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-[#AC7419]"><ChevronLeft className="size-4"/> Stays</Link><Link href="/chat" className="mb-5 ml-4 inline-flex text-sm font-semibold text-[#AC7419]">Messages</Link><h1 className="mb-2 text-3xl font-extrabold">My stay requests</h1><p className="mb-7 text-sm text-slate-600 dark:text-muted-foreground">Message your host to discuss your stay. Sending a request does not reserve dates or charge you.</p>
  <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm">Live booking history and requests are not connected.</p><Link className="mb-4 inline-block font-bold underline" href="/property/short-stay/payment-history">Payment history</Link>{!ready ? <p>Checking your account…</p> : !user ? <p className="rounded-xl bg-white p-5 text-sm dark:bg-card dark:text-foreground">Please <Link href="/property/short-stay/sign-in" className="font-bold underline">sign in</Link> to view your requests.</p> : requests.length === 0 ? <div className="rounded-2xl bg-white p-10 text-center dark:bg-card dark:text-foreground"><CalendarClock className="mx-auto size-9 text-[#ECAE40]"/><h2 className="mt-3 font-bold">No requests yet</h2><Link className="mt-3 inline-block text-sm font-semibold text-[#937228] dark:text-[#F1CC79] underline" href="/property/short-stay">Explore stays</Link></div> : <div className="space-y-3">{requests.map(item => <article key={item.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-border dark:bg-card dark:text-foreground"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">{item.stayTitle}</h2><span className="rounded-full bg-[#FFF4DA] px-3 py-1 text-xs font-bold text-[#866625]">{hasActiveStayRequestHold(item, now) ? "On hold" : item.status}</span></div><p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">{item.checkIn} – {item.checkOut} · {item.guestCount} guest(s)</p>{item.message && <p className="mt-3 text-sm text-slate-500 dark:text-muted-foreground">Your note: {item.message}</p>}<StayRequestChatButton request={item} userId={user.uid} label="Message host"/>{item.status === "pending" && <button disabled={busy === item.id} type="button" className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-border dark:text-foreground" onClick={() => cancel(item.id)}>Cancel request</button>}</article>)}</div>}{error && <p role="alert" className="mt-5 text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}
  {ready && user && (<details className="mt-8 rounded-xl border border-border p-4">
      <summary className="mb-3 cursor-pointer text-sm font-semibold">Booking history</summary>
      <BookingHistoryPanel key={user.uid}/>
    </details>)}
  </div></main>;
}
