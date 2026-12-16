"use client";
import Link from "next/link";
import OwnerAvailability from "./OwnerAvailability";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarClock, HousePlus, MapPin, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { useAuthUser } from "@/components/PagesComponent/ShortStay/core/useAuthUser";
import { decideStayRequest, manageHostListing, reserveStayRequest, watchMyStays, watchStayRequests } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { hasActiveStayRequestHold, staysFirebaseEnabled } from "@/components/PagesComponent/ShortStay/core/stays-domain";
import { formatPkr } from "@/components/PagesComponent/ShortStay/core/stays-demo";
import { StayRequestChatButton } from "../StayRequestChatButton";
const card = "rounded-2xl border border-[#E9EBEF] bg-white p-5 dark:border-border dark:bg-card dark:text-foreground";
const action = "inline-flex items-center gap-2 rounded-lg bg-[#09243E] px-4 py-2 text-xs font-bold text-white disabled:opacity-60";
const secondary = "inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold dark:border-border disabled:opacity-60";
const danger = "inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-xs font-bold text-red-700 dark:text-red-300 disabled:opacity-60";
const input = "w-full rounded-lg border border-slate-300 bg-background px-3 py-2 dark:border-border";
const muted = "text-slate-600 dark:text-muted-foreground";
const priceLabels = {
    nightly: "Nightly", hourly: "Hourly", day24: "24 hours", weekly: "Weekly", monthly: "Monthly",
};
const pricePlans = Object.keys(priceLabels);
function ListingEditor({ stay, busy, onSave, onCancel }) {
    const legacy = { id: "", plans: { nightly: true }, ratesPkr: { nightly: stay.nightlyRatePkr } };
    const pricing = stay.smartStay?.pricing;
    const multi = ["multiple", "beds"].includes(stay.inventoryType ?? "");
    const groups = multi ? (stay.inventoryCategories ?? []) : [pricing ? { ...pricing, id: "" } : legacy];
    const priceGroups = groups.map((group) => ({
        id: group.id,
        label: group.label || group.name || group.id,
        rates: pricePlans.filter((plan) => group.plans?.[plan] === true).map((plan) => ({
            plan,
            current: group.ratesPkr?.[plan] ?? null,
            field: JSON.stringify([group.id, plan]),
        })),
    })).filter((group) => group.rates.length > 0);
    function submit(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const prices = priceGroups.flatMap((group) => group.rates.flatMap(({ plan, current, field }) => {
            const amount = Number(form.get(field));
            return amount === current ? [] : [{
                    plan, previousAmount: current, amount, ...(group.id ? { categoryId: group.id } : {}),
                }];
        }));
        onSave({
            title: String(form.get("title") ?? ""),
            description: String(form.get("description") ?? ""),
            ...(prices.length ? { prices } : {}),
        });
    }
    return (<form className="mt-4 space-y-3 border-t pt-4 text-sm" onSubmit={submit}>
      <label className="block space-y-1">
        <span>Title</span>
        <input autoFocus className={input} name="title" defaultValue={stay.title} minLength={12} maxLength={100} required/>
      </label>
      <label className="block space-y-1">
        <span>Description</span>
        <textarea className={input} name="description" defaultValue={stay.description} minLength={40} maxLength={1500} rows={5} required/>
      </label>
      {priceGroups.map((group) => (<fieldset key={group.id} className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-semibold">{group.label || "Rental prices"}</legend>
          {group.rates.map(({ plan, current, field }) => (<label key={plan} className="block space-y-1">
              <span>{priceLabels[plan]} price in PKR</span>
              <input className={input} name={field} type="number" defaultValue={current ?? ""} min={multi || plan === "hourly" ? 1 : 1000} max={pricing || multi ? 10000000 : 1000000} step={1} required/>
            </label>))}
        </fieldset>))}
      <p className={muted}>Changed listings go back to admin review before publication.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={action} disabled={busy}>Save changes</button>
        <button type="button" className={secondary} onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>);
}
export default function HostDashboardClient() {
    const { user, loading } = useAuthUser();
    const router = useRouter();
    const [receivedStays, setItems] = useState([]);
    const [receivedRequests, setRequests] = useState([]);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busyId, setBusyId] = useState("");
    const [editing, setEditing] = useState("");
    const [approvedOnly, setApprovedOnly] = useState(false);
    const [openOnly, setOpenOnly] = useState(false);
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!user || !staysFirebaseEnabled)
            return;
        const stopListings = watchMyStays(user.uid, setItems, setError);
        const stopRequests = watchStayRequests("ownerId", user.uid, (items) => {
            setNow(Date.now());
            setRequests(items);
        }, setError);
        return () => { stopListings(); stopRequests(); };
    }, [user]);
    const items = receivedStays.filter((stay) => stay.ownerId === user?.uid);
    const requests = receivedRequests.filter((request) => request.ownerId === user?.uid);
    const approved = items.filter((stay) => stay.approvalStatus === "approved");
    const openRequests = requests.filter((request) => request.status === "pending");
    const nextExpiry = openRequests.reduce((soonest, request) => hasActiveStayRequestHold(request, now) ? Math.min(soonest, request.holdExpiresAt) : soonest, Infinity);
    useEffect(() => {
        if (!Number.isFinite(nextExpiry))
            return;
        const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, nextExpiry - Date.now()));
        return () => window.clearTimeout(timer);
    }, [nextExpiry]);
    async function runAction(id, work) {
        if (busyId)
            return;
        setBusyId(id);
        setError("");
        setNotice("");
        try {
            await work();
        }
        catch (failure) {
            setError(failure instanceof Error ? failure.message : "Could not complete the update. Please try again.");
        }
        finally {
            setBusyId("");
        }
    }
    function updateRequest(request, choice) {
        if (choice === "approve" && !window.confirm("Approve this request and notify the guest?"))
            return;
        if (choice === "decline" && !window.confirm("Reject this request and release the dates?"))
            return;
        void runAction(request.id, async () => {
            if (choice === "hold") {
                const chatId = await reserveStayRequest(request);
                router.push("/chat?chatId=" + encodeURIComponent(chatId));
            }
            else {
                await decideStayRequest(request, choice);
                setNotice(choice === "approve" ? "Request approved. The guest was notified in chat." : "Request rejected. The dates are available again.");
            }
        });
    }
    const stayRows = approvedOnly ? approved : items;
    const requestRows = openOnly ? openRequests : requests;
    const stats = [
        { label: "Your submissions", count: items.length, Icon: HousePlus, href: "#your-stays", select: () => setApprovedOnly(false) },
        { label: "Approved stays", count: approved.length, Icon: ShieldCheck, href: "#your-stays", select: () => setApprovedOnly(true) },
        { label: "Open requests", count: openRequests.length, Icon: CalendarClock, href: "#guest-requests", select: () => setOpenOnly(true) },
    ];
    return (<main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#09243E] dark:bg-background dark:text-foreground">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7">
          <p className="text-xs font-bold uppercase tracking-widest text-[#AC7419] dark:text-[#F1CC79]">CA HUBB Stays</p>
          <h1 className="mt-2 text-3xl font-extrabold">Host dashboard</h1>
          <p className={"mt-2 text-sm " + muted}>Manage accommodation submissions and incoming date requests.</p>
        </header>
        <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm">Live host listings and reservations are not connected. You can continue your local draft.</p>
        <div className="mb-5 flex flex-wrap gap-3"><Link href="/property/short-stay/host/new/smart" className="rounded-xl bg-[#09243E] px-5 py-3 text-sm font-bold text-white">Add / continue Smart Stay</Link><Link href="/property/short-stay/host/new" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold">Standard listing form</Link><Link href="/property/short-stay/payment-history" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold">Payment history</Link><Link href="/property/short-stay/host/new/classic" className="rounded-xl border bg-white px-5 py-3 text-sm font-bold">Detailed classic form</Link></div>
        {loading ? <p>Checking your account…</p>
            : !user ? <p className={card}>Please <Link className="font-bold underline" href="/property/short-stay/sign-in">sign in</Link> to manage your stays.</p>
                : <>
            <nav className="mb-8 grid gap-3 sm:grid-cols-3" aria-label="Host dashboard sections">
              {stats.map(({ label, count, Icon, href, select }) => (<a key={label} href={href} onClick={select} className={card + " shadow-sm hover:border-[#ECAE40] focus-visible:outline-[#ECAE40]"}>
                  <Icon className="mb-3 size-6 text-[#ECAE40]" aria-hidden/>
                  <div className="text-2xl font-extrabold">{count}</div>
                  <p className={"text-sm " + muted}>{label}</p>
                </a>))}
            </nav>
            {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-[#3B2026] dark:text-red-300">{error}</p>}
            {notice && <p role="status" className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-800 dark:bg-[#163427] dark:text-green-300">{notice}</p>}
            <OwnerAvailability stays={approved}/>
            <section id="your-stays" className="mb-9 scroll-mt-24">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold">{approvedOnly ? "Approved stays" : "Your stays"}</h2>
                {approvedOnly && <button type="button" className="text-sm font-semibold underline" onClick={() => setApprovedOnly(false)}>Show all submissions</button>}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {!stayRows.length && <p className={card + " text-sm " + muted}>{approvedOnly ? "No approved stays yet." : "No properties submitted yet."}</p>}
                {stayRows.map((stay) => (<article key={stay.id} className={card}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold">{stay.approvalStatus === "approved"
                            ? <Link href={"/property/short-stay/" + encodeURIComponent(stay.id)} className="hover:underline">{stay.title}</Link>
                            : <button type="button" className="text-left hover:underline" onClick={() => setEditing(stay.id)}>{stay.title}</button>}</h3>
                      <span className={"rounded-full px-2.5 py-1 text-xs font-bold capitalize " + (stay.approvalStatus === "approved"
                            ? "bg-green-50 text-green-800 dark:bg-[#163427] dark:text-green-300"
                            : stay.approvalStatus === "rejected" ? "bg-red-50 text-red-800 dark:bg-[#3B2026] dark:text-red-300"
                                : "bg-amber-50 text-amber-800 dark:bg-[#302719] dark:text-[#F1CC79]")}>{stay.approvalStatus}</span>
                    </div>
                    <p className={"mt-2 flex items-center gap-1 text-sm " + muted}><MapPin className="size-4"/> {stay.area}, {stay.city} · {stay.category}</p>
                    {stay.bathroomAccess && stay.bathroomAccess !== "Not applicable" && <p className={"mt-1 text-xs " + muted}>{stay.bathroomAccess} bathroom</p>}
                    <p className="mt-3 font-semibold">{formatPkr(stay.nightlyRatePkr)} <span className={"text-sm font-normal " + muted}>/ night {stay.smartStay || stay.inventoryCategories?.length ? "(equivalent)" : "(asking rate)"}</span></p>
                    <p className={"mt-3 text-xs " + muted}>{stay.approvalStatus === "approved" ? "Published in the Stays catalog." :
                            stay.approvalStatus === "pending" ? "Awaiting administrator approval." : "Listing declined."}</p>
                    {stay.reviewNote && <p className={"mt-3 text-xs " + muted}><strong>Administrator feedback</strong> {stay.reviewNote}</p>}
                    {editing === stay.id ? <ListingEditor key={stay.id} stay={stay} busy={Boolean(busyId)} onCancel={() => setEditing("")} onSave={(values) => void runAction(stay.id, async () => {
                                const result = await manageHostListing({ stayId: stay.id, action: "edit", ...values });
                                setEditing("");
                                if (result.changed)
                                    setNotice("Changes saved and sent for admin review.");
                            })}/> : <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" onClick={() => setEditing(stay.id)} disabled={Boolean(busyId)} className={secondary}><Pencil className="size-3.5"/> Edit</button>
                        <button type="button" disabled={Boolean(busyId)} className={danger} onClick={() => {
                                if (!window.confirm("Delete this stay from your dashboard and the public catalog? This also closes pending guest requests."))
                                    return;
                                void runAction(stay.id, async () => {
                                    await manageHostListing({ stayId: stay.id, action: "delete" });
                                    setNotice("Stay deleted.");
                                });
                            }}><Trash2 className="size-3.5"/> Delete</button>
                      </div>}
                  </article>))}
              </div>
            </section>
            <section id="guest-requests" className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold">{openOnly ? "Open guest requests" : "Guest requests"}</h2>
                <div className="flex gap-4 text-sm font-semibold">
                  {openOnly && <button type="button" className="underline" onClick={() => setOpenOnly(false)}>Show all requests</button>}
                  <Link href="/chat" className="underline">Messages</Link>
                </div>
              </div>
              <p className={"mb-4 text-sm " + muted}>Reserve the requested dates for 30 minutes while you chat. Return here to approve or reject the request.</p>
              <div className="space-y-3">
                {!requestRows.length && <p className={card + " text-sm " + muted}>{openOnly ? "No open guest requests." : "No guest requests yet."}</p>}
                {requestRows.map((request) => {
                        const held = hasActiveStayRequestHold(request, now);
                        return <article key={request.id} className={card}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold">{request.stayTitle}</h3>
                        <p className={"mt-1 text-sm " + muted}>{request.checkIn} {request.checkInTime} → {request.checkOut} {request.checkOutTime} · {request.guestCount} guest(s){request.quantity ? " · " + request.quantity + " unit(s)" : ""}{request.plan ? " · " + request.plan : ""}</p>
                      </div>
                      <span className="rounded-full bg-[#FFF4DB] px-3 py-1 text-xs font-bold capitalize text-[#846322]">{held ? "On hold" : request.status}</span>
                    </div>
                    {request.message && <p className={"mt-3 rounded-lg bg-slate-50 p-3 text-sm dark:bg-background " + muted}>{request.message}</p>}
                    {(held || request.status === "approved") && user && <StayRequestChatButton request={request} userId={user.uid} label="Message guest"/>}
                    {held && <p className={"mt-3 text-sm " + muted}>Hold expires at {new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit" }).format(request.holdExpiresAt)} PKT.</p>}
                    {request.status === "pending" && <div className="mt-4 flex flex-wrap gap-2">
                      {held ? <>
                        <button type="button" className={action} disabled={Boolean(busyId)} onClick={() => updateRequest(request, "approve")}>Approve request</button>
                        <button type="button" className={danger} disabled={Boolean(busyId)} onClick={() => updateRequest(request, "decline")}>Reject request</button>
                      </> : <button type="button" className={action} disabled={Boolean(busyId)} onClick={() => updateRequest(request, "hold")}>Reserve &amp; message</button>}
                    </div>}
                  </article>;
                    })}
              </div>
            </section>
          </>}
        <div className="mt-8 flex gap-4 text-sm font-semibold text-[#937228] underline dark:text-[#F1CC79]">
          <Link href="/property/short-stay">Explore stays</Link>
          <Link href="/property/short-stay/requests">My guest requests</Link>
        </div>
      </div>
    </main>);
}
