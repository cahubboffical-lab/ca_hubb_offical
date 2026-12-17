"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { ArrowLeft, CheckCircle2, HousePlus, ImagePlus, Loader2, ShieldCheck } from "lucide-react";
import { firebaseAuth } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { submitStayListing, uploadStayPhotos } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { stayAmenities, stayTypes } from "@/components/PagesComponent/ShortStay/core/stays-demo";
import { staysFirebaseEnabled } from "@/components/PagesComponent/ShortStay/core/stays-domain";
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#ECAE40] focus:ring-2 focus:ring-[#ECAE40]/20";
const labelClass = "block text-sm font-semibold text-[#09243E]";
export default function NewStayClient() {
    const [user, setUser] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [title, setTitle] = useState("");
    const [area, setArea] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("Apartment");
    const [bathroomAccess, setBathroomAccess] = useState("Not applicable");
    const [nightlyRatePkr, setNightlyRatePkr] = useState("12000");
    const [bedrooms, setBedrooms] = useState("1");
    const [bathrooms, setBathrooms] = useState("1");
    const [maxGuests, setMaxGuests] = useState("2");
    const [amenities, setAmenities] = useState(["Wi-Fi", "Air conditioning"]);
    const [photos, setPhotos] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [successId, setSuccessId] = useState("");
    useEffect(() => onAuthStateChanged(firebaseAuth, (current) => { setUser(current); setAuthReady(true); }), []);
    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (new URLSearchParams(window.location.search).get("type") === "room") {
                setCategory("Single room");
                setBedrooms("1");
                setMaxGuests("2");
                setBathroomAccess("Shared");
            }
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);
    function changeCategory(next) {
        setCategory(next);
        if (next === "Single room") {
            setBedrooms("1");
            setMaxGuests(current => String(Math.min(Number(current) || 1, 2)));
        }
        setBathroomAccess(next === "Single room" || next === "Private room" ? "Shared" : "Not applicable");
    }
    async function submit(event) {
        event.preventDefault();
        if (!staysFirebaseEnabled || !user)
            return;
        setError("");
        setBusy(true);
        try {
            if (photos.length === 0)
                throw new Error("Upload at least one accommodation photo.");
            // No public listing appears until an administrator approves the submission.
            const imageUrls = await uploadStayPhotos(photos);
            const id = await submitStayListing({ title, description, area, category, city: "Lahore", nightlyRatePkr: Number(nightlyRatePkr), bedrooms: Number(bedrooms), bathrooms: Number(bathrooms), maxGuests: Number(maxGuests), bathroomAccess, amenities, imageUrls });
            setSuccessId(id);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Could not submit this listing.");
        }
        finally {
            setBusy(false);
        }
    }
    return <main className="min-h-screen bg-[#F7F8FA] px-4 py-10 text-[#09243E] sm:py-14 dark:bg-background">
    <div className="mx-auto max-w-3xl">
      <Link href="/property/short-stay/host" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#816928]"><ArrowLeft className="size-4"/> Host dashboard</Link>
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#AC7419]">Become a CA HUBB host</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">List your accommodation</h1><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-muted-foreground">Lahore pilot. Share accurate information and real photos. Every submission is reviewed before it appears to guests.</p></div>
      <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm">Standard listing form — publishing is not connected. Use Smart Stay for automatic local drafts.</p>{!authReady ? <p>Checking sign-in…</p> : !user ? <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-card dark:text-foreground"><p className="mb-4">Sign in to register as a host and submit a property.</p><Link href="/property/short-stay/sign-in" className="inline-block rounded-xl bg-[#09243E] px-5 py-3 text-sm font-bold text-white">Sign in</Link></div> : successId ? <div className="rounded-2xl border border-green-200 bg-white p-8 text-center shadow-sm dark:bg-card dark:text-foreground"><CheckCircle2 className="mx-auto size-12 text-green-600"/><h2 className="mt-4 text-2xl font-bold">Submitted for review</h2><p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Your stay is pending administrator review. It is not visible to guests yet, and no bookings can be accepted.</p><p className="mt-3 text-xs text-slate-500 dark:text-muted-foreground">Reference: {successId}</p><Link href="/property/short-stay/host" className="mt-6 inline-block rounded-xl bg-[#09243E] px-5 py-3 text-sm font-bold text-white">View host dashboard</Link></div> : <form onSubmit={submit} className="space-y-6 rounded-3xl border border-[#E9EBEF] bg-white p-5 shadow-sm sm:p-8 dark:bg-card dark:text-foreground">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5 dark:border-border"><HousePlus className="size-6 text-[#ECAE40]"/><div><h2 className="font-bold">Property details</h2><p className="text-xs text-slate-500 dark:text-muted-foreground">Publicly visible after approval</p></div></div>
        <label className={labelClass}>Listing title<input required minLength={12} maxLength={100} className={inputClass} value={title} onChange={e => setTitle(e.target.value)} placeholder="Furnished 2-bedroom apartment in DHA Phase 6"/></label>
        <div className="grid gap-4 sm:grid-cols-2"><label className={labelClass}>City<input disabled value="Lahore (pilot)" className={`${inputClass} bg-slate-50 dark:bg-muted`}/></label><label className={labelClass}>Area / housing society<input required minLength={3} maxLength={80} className={inputClass} value={area} onChange={e => setArea(e.target.value)} placeholder="DHA Phase 6"/></label></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className={labelClass}>Accommodation type<select className={inputClass} value={category} onChange={e => changeCategory(e.target.value)}>{stayTypes.map(t => <option key={t}>{t}</option>)}</select></label><label className={labelClass}>Nightly asking rate (PKR)<input type="number" min="1000" max="1000000" step="1" required className={inputClass} value={nightlyRatePkr} onChange={e => setNightlyRatePkr(e.target.value)}/></label></div>
        {category === "Single room" && <div className="rounded-2xl border border-[#E4D7B0] bg-[#FFFAEC] p-4 text-sm text-[#725921]"><p className="font-bold">Listing one room, not the entire house</p><p className="mt-1 leading-6">Guests book just this bedroom. Describe whether the bathroom is shared, and include actual room, bathroom and common-area photos. Single rooms support 1–2 guests in this pilot.</p></div>}
        {(category === "Single room" || category === "Private room") && <fieldset className="rounded-2xl border border-slate-200 p-4 dark:border-border"><legend className="px-2 text-sm font-semibold">Bathroom access for guests</legend><div className="mt-1 flex flex-wrap gap-6">{["Private", "Shared"].map(option => <label key={option} className="flex items-center gap-2 text-sm"><input type="radio" name="bathroomAccess" className="accent-[#ECAE40]" checked={bathroomAccess === option} onChange={() => setBathroomAccess(option)}/>{option} bathroom</label>)}</div></fieldset>}
        <div className="grid gap-4 sm:grid-cols-3"><label className={labelClass}>{category === "Single room" ? "Bedrooms (one room)" : "Bedrooms"}<input type="number" min="1" max={category === "Single room" ? "1" : "20"} disabled={category === "Single room"} required className={inputClass} value={bedrooms} onChange={e => setBedrooms(e.target.value)}/></label><label className={labelClass}>Bathrooms<input type="number" min="1" max="20" required className={inputClass} value={bathrooms} onChange={e => setBathrooms(e.target.value)}/></label><label className={labelClass}>Maximum guests<input type="number" min="1" max={category === "Single room" ? "2" : "30"} required className={inputClass} value={maxGuests} onChange={e => setMaxGuests(e.target.value)}/></label></div>
        <label className={labelClass}>Describe your stay<textarea required rows={5} minLength={40} maxLength={1500} className={inputClass} value={description} onChange={e => setDescription(e.target.value)} placeholder="Mention the sleeping arrangements, check-in arrangements, neighborhood, building rules, parking and any important restrictions."/></label>
        <fieldset><legend className={`${labelClass} mb-3`}>Amenities</legend><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{stayAmenities.map(item => <label key={item} className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-muted-foreground"><input type="checkbox" className="accent-[#ECAE40]" checked={amenities.includes(item)} onChange={() => setAmenities(old => old.includes(item) ? old.filter(x => x !== item) : [...old, item])}/>{item}</label>)}</div></fieldset>
        <label className={`${labelClass} block rounded-2xl border-2 border-dashed border-slate-200 p-5 text-center dark:border-border`}><ImagePlus className="mx-auto mb-2 size-7 text-[#ECAE40]"/>Add real accommodation photos (1–8, max 8 MB each)<input type="file" required accept="image/jpeg,image/png,image/webp" multiple className="mt-3 block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF3D2] file:px-3 file:py-2 file:font-semibold dark:text-muted-foreground" onChange={e => { const items = Array.from(e.target.files ?? []); setPhotos(items); setError(items.length > 8 ? "Maximum 8 photos." : ""); }}/><span className="mt-2 block text-xs font-normal text-slate-500 dark:text-muted-foreground">{photos.length ? `${photos.length} photo(s) selected` : "Photos will be uploaded securely to Firebase Storage."}</span></label>
        <div className="rounded-xl bg-[#FFF8E9] p-4 text-xs leading-5 text-[#7C6128]"><ShieldCheck className="mb-2 size-5"/>By submitting, you confirm that you have authority to offer this accommodation, that your photos are genuine, and that applicable property and guest-registration rules will be checked before launch. Submission does not guarantee approval.</div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={!staysFirebaseEnabled || busy || photos.length === 0 || photos.length > 8} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#09243E] px-6 py-3.5 text-sm font-bold text-white disabled:opacity-50">{busy && <Loader2 className="size-4 animate-spin"/>}{busy ? "Uploading & submitting…" : "Submit for review"}</button>
      </form>}
    </div>
  </main>;
}
