"use client";
import { draftKey } from "../draftKey";
import { useEffect, useState } from "react";
import SmartStaySubmitPanel from "./SmartStaySubmitPanel";
import { Eye, FileCheck2, Pencil } from "lucide-react";
import GuestListingPreview from "./GuestListingPreview";
const labels = {
    entire: "Entire place", private: "Private room", hostel: "Shared hostel space",
    house: "House", apartment: "Apartment", guesthouse: "Guesthouse",
    farmhouse: "Farmhouse", cottage: "Cottage", other: "Other entire place",
    "house-room": "Room in a house", "apartment-room": "Room in an apartment",
    "guesthouse-room": "Room in a guesthouse", "farmhouse-room": "Room in a farmhouse",
    "other-room": "Other private room", "hostel-dorm": "Hostel dormitory",
    "hostel-building": "Private hostel building", "hostel-other": "Other managed hostel",
};
const planNames = { hourly: "Hourly", nightly: "Nightly", day24: "24-hour", weekly: "Weekly", monthly: "Monthly" };
const paymentNames = { online: "Online payment", bank: "Bank transfer", cash: "Pay at property" };
export default function SmartReviewStep({ accommodationType, category, location, rooms, listingCopy, pricing, onEdit, fields, officialCategory }) {
    const [photoCount, setPhotoCount] = useState(null);
    const [photoError, setPhotoError] = useState(false);
    const [guestPreview, setGuestPreview] = useState(false);
    useEffect(() => {
        let cancelled = false;
        const request = indexedDB.open(draftKey("cahubb-smart-stay-photo-tour-v1"), 1);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains("draft"))
                request.result.createObjectStore("draft");
        };
        request.onerror = () => {
            if (!cancelled)
                setPhotoError(true);
        };
        request.onsuccess = () => {
            const db = request.result;
            try {
                const tx = db.transaction("draft", "readonly");
                const read = tx.objectStore("draft").get("photo-tour");
                read.onsuccess = () => {
                    if (!cancelled) {
                        const data = read.result;
                        setPhotoCount(Array.isArray(data?.photos) ? data.photos.length : 0);
                    }
                };
                read.onerror = () => {
                    if (!cancelled)
                        setPhotoError(true);
                };
                tx.oncomplete = () => db.close();
                tx.onabort = () => db.close();
            }
            catch {
                if (!cancelled)
                    setPhotoError(true);
                db.close();
            }
        };
        return () => { cancelled = true; };
    }, []);
    const planRows = Object.keys(planNames)
        .filter(key => pricing.availability.plans[key])
        .map(key => ({ name: planNames[key], price: pricing.availability.prices[key] }));
    const section = (step, title, children) => (<section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-border dark:bg-card dark:text-foreground" key={step}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#09243E] dark:text-foreground">{title}</h2>
        <button type="button" onClick={() => onEdit(step)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#09243E] hover:border-[#ECAE40] dark:border-border dark:text-foreground"><Pencil className="size-3.5"/> Edit</button>
      </div>
      {children}
    </section>);
    return <div className="space-y-5">
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Final step · Review</p>
      <h1 className="mt-2 text-2xl font-bold text-[#09243E] md:text-3xl dark:text-foreground">Review your short stay listing</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Review your listing details, photos and policies before submitting for admin approval.</p>
    </div>

    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => setGuestPreview(false)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${!guestPreview ? "bg-[#09243E] text-white" : "border border-slate-200 bg-white text-[#09243E] dark:border-border dark:bg-card dark:text-foreground"}`}><FileCheck2 className="mr-2 inline size-4"/> Review details</button>
      <button type="button" onClick={() => setGuestPreview(true)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${guestPreview ? "bg-[#09243E] text-white" : "border border-slate-200 bg-white text-[#09243E] dark:border-border dark:bg-card dark:text-foreground"}`}><Eye className="mr-2 inline size-4"/> Guest preview</button>
    </div>

    {guestPreview ? (<GuestListingPreview accommodationType={accommodationType} category={category} location={location} rooms={rooms} listingCopy={listingCopy} pricing={pricing}/>) : <>
      {section(1, "Accommodation type", <p className="text-sm text-slate-700 dark:text-muted-foreground">{labels[accommodationType]}</p>)}
      {section(2, "Property category", <p className="text-sm text-slate-700 dark:text-muted-foreground">{officialCategory || labels[category] || category}</p>)}
      {section(3, "Location · Private host details", <div className="space-y-1 text-sm text-slate-700 dark:text-muted-foreground"><p>{[location.area, location.city, location.official?.state?.name, location.official?.country?.name].filter(Boolean).join(", ")}</p><p>{location.address}</p>{location.unit && <p>{location.unit}</p>}<p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">Exact address is for host review only, not the public preview.</p></div>)}
      {section(4, "Rooms, guests & amenities", <div className="space-y-2 text-sm text-slate-700 dark:text-muted-foreground"><p>{rooms.rooms.adults} adults · {rooms.rooms.children} children · {rooms.rooms.bedrooms} bedrooms · {rooms.rooms.beds} beds · {rooms.rooms.bathrooms} bathrooms</p><p>{rooms.amenities.selected.length} amenities selected</p>{accommodationType !== "entire" && <p>Bathroom: {rooms.privacy.bathroom || "Not specified"} · Door lock: {rooms.privacy.bedroomLock || "Not specified"}</p>}</div>)}
      {section(5, "Photo tour", <p className="text-sm text-slate-700 dark:text-muted-foreground">{photoError ? "Photo storage unavailable" : photoCount === null ? "Checking stored photos..." : `${photoCount} locally saved photos`}</p>)}
      {section(6, "Listing title & description", <div className="space-y-2 text-sm text-slate-700 dark:text-muted-foreground"><p className="font-bold">{listingCopy.title || "No title"}</p><p className="line-clamp-3 whitespace-pre-wrap">{listingCopy.description || "No description"}</p></div>)}
      {section(7, "Pricing, availability & policies", <div className="space-y-2 text-sm text-slate-700 dark:text-muted-foreground"><div className="flex flex-wrap gap-2">{planRows.map(plan => <span key={plan.name} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-background dark:text-foreground">{plan.name}: PKR {plan.price || "Not set"}</span>)}</div><p>{pricing.availability.blockedDates.length} blocked dates · {pricing.availability.bookingMode === "instant" ? "Instant booking preference" : "Request to book"}</p><p>Local-only payment preferences: {pricing.acceptedPayments.map(method => paymentNames[method]).join(", ") || "None"}</p><p>Local-only cancellation preference: {pricing.availability.cancellation}</p></div>)}
    </>}

    <SmartStaySubmitPanel fields={fields} ready={!!fields && !photoError && photoCount>0} onEdit={onEdit}/>
  </div>;
}
