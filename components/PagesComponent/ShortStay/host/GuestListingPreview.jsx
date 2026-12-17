"use client";
import { draftKey } from "../draftKey";
/* eslint-disable @next/next/no-img-element -- Browser-local Blob URLs cannot use Next image optimization. */
import { useEffect, useState } from "react";
import { BedDouble, Bath, MapPin, Users, Images, CalendarDays, Star, Wifi, Snowflake, Thermometer, Tv, Droplets, BatteryCharging, Bed, CookingPot, Refrigerator, Microwave, WashingMachine, Shirt, UtensilsCrossed, CarFront, ArrowUpDown, Sun, Trees, ShieldCheck, Laptop, Dumbbell, Waves, Flame, BriefcaseMedical, Coffee, Wind, LockKeyhole, Lightbulb, DoorOpen, Sofa, Sparkles, Utensils, PlugZap, Cctv, House, Check, ChevronDown, ChevronUp, } from "lucide-react";
import GuestPhotoTour from "./GuestPhotoTour";
const accommodationLabels = {
    entire: "Entire place",
    private: "Private room",
    hostel: "Shared hostel accommodation",
};
const rentalPlans = [
    { key: "hourly", label: "per hour" },
    { key: "nightly", label: "per night" },
    { key: "day24", label: "per 24 hours" },
    { key: "weekly", label: "per week" },
    { key: "monthly", label: "per month" },
];
const amenityIcons = {
    "wi-fi": { Icon: Wifi, category: "Essentials" },
    "wifi": { Icon: Wifi, category: "Essentials" },
    "air conditioning": { Icon: Snowflake, category: "Essentials" },
    "heating": { Icon: Thermometer, category: "Essentials" },
    "tv": { Icon: Tv, category: "Comfort & Leisure" },
    "hot water": { Icon: Droplets, category: "Essentials" },
    "electricity backup": { Icon: BatteryCharging, category: "Essentials" },
    "bed linen": { Icon: Bed, category: "Essentials" },
    "towels": { Icon: Bath, category: "Essentials" },
    "hair dryer": { Icon: Wind, category: "Essentials" },
    "kitchen": { Icon: CookingPot, category: "Kitchen & Laundry" },
    "refrigerator": { Icon: Refrigerator, category: "Kitchen & Laundry" },
    "microwave": { Icon: Microwave, category: "Kitchen & Laundry" },
    "washing machine": { Icon: WashingMachine, category: "Kitchen & Laundry" },
    "washer": { Icon: WashingMachine, category: "Kitchen & Laundry" },
    "iron": { Icon: Shirt, category: "Kitchen & Laundry" },
    "dining area": { Icon: UtensilsCrossed, category: "Kitchen & Laundry" },
    "coffee maker": { Icon: Coffee, category: "Kitchen & Laundry" },
    "free parking": { Icon: CarFront, category: "Parking & Building" },
    "free parking on premises": { Icon: CarFront, category: "Parking & Building" },
    "paid parking": { Icon: CarFront, category: "Parking & Building" },
    "elevator": { Icon: ArrowUpDown, category: "Parking & Building" },
    "balcony": { Icon: Sun, category: "Parking & Building" },
    "garden": { Icon: Trees, category: "Parking & Building" },
    "private entrance": { Icon: DoorOpen, category: "Parking & Building" },
    "workspace": { Icon: Laptop, category: "Comfort & Leisure" },
    "dedicated workspace": { Icon: Laptop, category: "Comfort & Leisure" },
    "gym": { Icon: Dumbbell, category: "Comfort & Leisure" },
    "swimming pool": { Icon: Waves, category: "Comfort & Leisure" },
    "pool": { Icon: Waves, category: "Comfort & Leisure" },
    "bbq area": { Icon: Flame, category: "Comfort & Leisure" },
    "security / cctv": { Icon: Cctv, category: "Safety & Security" },
    "first aid kit": { Icon: BriefcaseMedical, category: "Safety & Security" },
    "fire extinguisher": { Icon: Flame, category: "Safety & Security" },
    "door lock": { Icon: LockKeyhole, category: "Safety & Security" },
};
const amenityCategories = [
    { category: "Essentials", Icon: Sparkles },
    { category: "Kitchen & Laundry", Icon: CookingPot },
    { category: "Parking & Building", Icon: House },
    { category: "Comfort & Leisure", Icon: Sofa },
    { category: "Safety & Security", Icon: ShieldCheck },
    { category: "Other facilities", Icon: Lightbulb },
];
function describeAmenity(label) {
    const normalized = label.toLowerCase().trim().replace(/\s+/g, " ");
    const exact = amenityIcons[normalized];
    if (exact)
        return { label, ...exact };
    if (/fridge|refrigerator/.test(normalized))
        return { label, Icon: Refrigerator, category: "Kitchen & Laundry" };
    if (/parking|garage/.test(normalized))
        return { label, Icon: CarFront, category: "Parking & Building" };
    if (/wifi|internet/.test(normalized))
        return { label, Icon: Wifi, category: "Essentials" };
    if (/bed|mattress/.test(normalized))
        return { label, Icon: BedDouble, category: "Essentials" };
    if (/wash|laundry/.test(normalized))
        return { label, Icon: WashingMachine, category: "Kitchen & Laundry" };
    if (/pool|swim/.test(normalized))
        return { label, Icon: Waves, category: "Comfort & Leisure" };
    if (/security|camera|cctv/.test(normalized))
        return { label, Icon: Cctv, category: "Safety & Security" };
    if (/kitchen|cooking|stove/.test(normalized))
        return { label, Icon: CookingPot, category: "Kitchen & Laundry" };
    if (/socket|charger|power/.test(normalized))
        return { label, Icon: PlugZap, category: "Essentials" };
    if (/meal|dining/.test(normalized))
        return { label, Icon: Utensils, category: "Kitchen & Laundry" };
    return { label, Icon: Sparkles, category: "Other facilities" };
}
function roomIcon(label) {
    const normalized = label.toLowerCase();
    if (/bed|sleep|dorm/.test(normalized))
        return BedDouble;
    if (/bath|washroom|toilet/.test(normalized))
        return Bath;
    if (/kitchen/.test(normalized))
        return CookingPot;
    if (/living|lounge|sitting/.test(normalized))
        return Sofa;
    if (/balcony|terrace|roof|outdoor/.test(normalized))
        return Sun;
    if (/garden|lawn|courtyard/.test(normalized))
        return Trees;
    if (/entrance|hall/.test(normalized))
        return DoorOpen;
    return House;
}
export default function GuestListingPreview({ accommodationType, category, location, rooms, listingCopy, pricing }) {
    const [photos, setPhotos] = useState([]);
    const [coverId, setCoverId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [photoError, setPhotoError] = useState(false);
    const [showAllPhotos, setShowAllPhotos] = useState(false);
    const [selectedTourRoom, setSelectedTourRoom] = useState(null);
    const [showDescription, setShowDescription] = useState(false);
    const [showEveryAmenity, setShowEveryAmenity] = useState(false);
    useEffect(() => {
        let cancelled = false;
        const urlsCreated = [];
        const request = indexedDB.open(draftKey("cahubb-smart-stay-photo-tour-v1"), 1);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains("draft")) {
                request.result.createObjectStore("draft");
            }
        };
        request.onerror = () => {
            if (!cancelled) {
                setPhotoError(true);
                setLoading(false);
            }
        };
        request.onsuccess = () => {
            const db = request.result;
            try {
                const tx = db.transaction("draft", "readonly");
                const read = tx.objectStore("draft").get("photo-tour");
                read.onsuccess = () => {
                    const stored = read.result;
                    if (!cancelled) {
                        const next = [];
                        for (const photo of stored?.photos ?? []) {
                            if (typeof photo.id !== "string" || !(photo.blob instanceof Blob))
                                continue;
                            const url = URL.createObjectURL(photo.blob);
                            urlsCreated.push(url);
                            next.push({
                                id: photo.id,
                                name: typeof photo.name === "string" ? photo.name : "Property photo",
                                room: typeof photo.room === "string" ? photo.room : "Additional photos",
                                caption: typeof photo.caption === "string" ? photo.caption : "",
                                url,
                            });
                        }
                        setPhotos(next);
                        setCoverId(typeof stored?.coverId === "string" ? stored.coverId : null);
                        setLoading(false);
                    }
                };
                read.onerror = () => {
                    if (!cancelled) {
                        setPhotoError(true);
                        setLoading(false);
                    }
                };
                tx.oncomplete = () => db.close();
                tx.onabort = () => db.close();
            }
            catch {
                if (!cancelled) {
                    setPhotoError(true);
                    setLoading(false);
                }
                db.close();
            }
        };
        return () => {
            cancelled = true;
            for (const url of urlsCreated)
                URL.revokeObjectURL(url);
        };
    }, []);
    const ordered = photos.length ? [
        ...photos.filter(photo => photo.id === coverId),
        ...photos.filter(photo => photo.id !== coverId),
    ] : [];
    const main = ordered[0];
    const occupiedRooms = [...new Set(photos.map(photo => photo.room))];
    const plans = rentalPlans.filter(plan => pricing.availability.plans[plan.key] && pricing.availability.prices[plan.key]);
    const guestCount = rooms.rooms.adults + rooms.rooms.children;
    const amenities = rooms.amenities.selected.map(describeAmenity);
    const displayedAmenities = showEveryAmenity
        ? amenities
        : amenities.slice(0, 10);
    const visibleCategories = amenityCategories
        .map(group => ({
        ...group,
        items: displayedAmenities.filter(item => item.category === group.category),
    }))
        .filter(group => group.items.length > 0);
    return (<div className="space-y-7 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Guest listing preview · Not published</p>
        <span className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-border dark:text-muted-foreground">Preview only</span>
      </div>

      {/* Standard guest listing order: title, image gallery, all details. */}
      <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#09243E] sm:text-4xl dark:text-foreground">
        {listingCopy.title || "Your property title"}
      </h2>

      {loading ? (<div className="flex aspect-[16/7] items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-600 dark:bg-muted dark:text-muted-foreground">Loading your photos...</div>) : photoError ? (<div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:bg-[#302719]">Photos could not be loaded from this browser.</div>) : ordered.length === 0 ? (<div className="flex aspect-[16/7] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 dark:bg-background dark:text-muted-foreground dark:border-border">
          <Images className="size-8"/>
          <span className="text-sm">Add photos in Step 5 to preview your gallery.</span>
        </div>) : (<div className="relative grid h-64 grid-cols-4 grid-rows-2 gap-1.5 overflow-hidden rounded-2xl sm:h-80 md:h-96">
          <button type="button" onClick={() => { setSelectedTourRoom(null); setShowAllPhotos(true); }} aria-label="Open full property photo tour" className="col-span-2 row-span-2 overflow-hidden bg-slate-100 text-left focus-visible:outline-4 focus-visible:outline-[#ECAE40] dark:bg-muted dark:text-foreground">
            <img src={main.url} alt={main.name} className="h-full w-full object-cover transition hover:scale-[1.02]"/>
          </button>
          {[1, 2, 3, 4].map(index => (<button type="button" key={index} disabled={!ordered[index]} onClick={() => { setSelectedTourRoom(null); setShowAllPhotos(true); }} aria-label={ordered[index] ? `Open photo tour: ${ordered[index].name}` : "No photo"} className="relative overflow-hidden bg-slate-100 text-left focus-visible:outline-4 focus-visible:outline-[#ECAE40] dark:bg-muted dark:text-foreground">
              {ordered[index] ? <img src={ordered[index].url} alt={ordered[index].name} className="h-full w-full object-cover transition hover:scale-[1.03]"/> : <span className="flex h-full items-center justify-center text-slate-300"><Images className="size-6"/></span>}
            </button>))}
          <button type="button" onClick={() => { setSelectedTourRoom(null); setShowAllPhotos(true); }} className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#09243E] shadow-sm hover:bg-slate-50 dark:border-border dark:bg-card dark:hover:bg-muted dark:text-foreground">
            <Images className="size-4"/> Show all {photos.length} photos
          </button>
        </div>)}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-[#E8EDF3] bg-gradient-to-br from-white via-white to-[#F6F9FC] p-5 shadow-sm sm:p-7 dark:border-border dark:from-card dark:via-card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ECAE40] dark:text-[#F1CC79]">Your next stay</p>
                <h3 className="mt-2 text-xl font-extrabold leading-tight text-[#09243E] sm:text-2xl dark:text-foreground">
                  {accommodationLabels[accommodationType]} in {location.city || "Pakistan"}
                </h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-muted-foreground">
                  <MapPin className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
                  {[location.area, location.city, "Pakistan"].filter(Boolean).join(", ")}
                </p>
              </div>
              <span className="rounded-full border border-[#E8D6AD] bg-[#FFF7E5] px-3 py-1.5 text-xs font-bold text-[#85631D]">
                {category ? category.replace(/-/g, " ") : "Short stay"}
              </span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
            { Icon: Users, value: String(guestCount), label: "Guests" },
            { Icon: BedDouble, value: String(rooms.rooms.bedrooms), label: "Bedrooms" },
            { Icon: Bed, value: String(rooms.rooms.beds), label: "Beds" },
            { Icon: Bath, value: String(rooms.rooms.bathrooms), label: "Bathrooms" },
        ].map(({ Icon, value, label }) => (<div key={label} className="flex items-center gap-3 rounded-xl border border-[#E8EDF3] bg-white px-3 py-3 shadow-sm dark:border-border dark:bg-card dark:text-foreground">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF8E8] text-[#A67C20] dark:bg-[#302719]">
                    <Icon className="size-5" strokeWidth={1.8} aria-hidden="true"/>
                  </span>
                  <div className="min-w-0"><p className="text-lg font-extrabold tabular-nums text-[#09243E] dark:text-foreground">{value}</p><p className="text-xs text-slate-500 dark:text-muted-foreground">{label}</p></div>
                </div>))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-border dark:bg-card dark:text-foreground">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#FFF8E8] text-[#ECAE40] dark:bg-[#302719] dark:text-[#F1CC79]"><House className="size-5"/></span>
              <div><p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Get to know the space</p><h3 className="text-xl font-extrabold text-[#09243E] dark:text-foreground">About this place</h3></div>
            </div>
            <p className={`whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-muted-foreground ${showDescription ? "" : "line-clamp-6"}`}>
              {listingCopy.description || "Your listing description will appear here."}
            </p>
            {listingCopy.description.length > 260 && <button type="button" onClick={() => setShowDescription(value => !value)} className="mt-2 text-sm font-semibold text-[#09243E] underline dark:text-foreground">{showDescription ? "Show less" : "Show more"}</button>}
            {listingCopy.highlights.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{listingCopy.highlights.map(item => <span key={item} className="rounded-full bg-[#FFF8E8] px-3 py-1.5 text-xs font-semibold text-[#09243E] dark:bg-[#302719] dark:text-foreground"><Star className="mr-1 inline size-3 text-[#ECAE40] dark:text-[#F1CC79]"/>{item}</span>)}</div>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-border dark:bg-card dark:text-foreground">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#FFF8E8] text-[#ECAE40] dark:bg-[#302719] dark:text-[#F1CC79]"><BedDouble className="size-5"/></span>
              <div><p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Explore each room</p><h3 className="text-xl font-extrabold text-[#09243E] dark:text-foreground">Where you&apos;ll sleep and stay</h3></div>
            </div>
            {occupiedRooms.length > 0 ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {occupiedRooms.map(room => {
                const photo = ordered.find(item => item.room === room);
                return <button type="button" key={room} onClick={() => { setSelectedTourRoom(room); setShowAllPhotos(true); }} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#ECAE40] hover:shadow-lg dark:border-border dark:bg-card dark:text-foreground" aria-label={`View all photos of ${room}`}>
                  {photo && <img src={photo.url} alt={photo.name} className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]"/>}
                  <div className="p-3">
  <p className="flex items-center gap-2 text-sm font-bold text-[#09243E] dark:text-foreground">
    {(() => {
                        const Icon = roomIcon(room);
                        return <Icon className="size-4 text-[#ECAE40] dark:text-[#F1CC79]" aria-hidden="true"/>;
                    })()}
    {room}
  </p>
  <p className="mt-1 text-xs text-slate-500 dark:text-muted-foreground">
    {photos.filter(item => item.room === room).length} photos
  </p>
                </div>
                </button>;
            })}
            </div> : <p className="text-sm text-slate-500 dark:text-muted-foreground">Room photos will appear here after upload.</p>}
          </section>

          <section className="py-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-[#09243E] dark:text-foreground">
                What this place offers
              </h3>
              {amenities.length > 0 && (<span className="rounded-full bg-[#FFF8E8] px-3 py-1 text-xs font-semibold text-[#09243E] dark:bg-[#302719] dark:text-foreground">
                  {amenities.length} amenities
                </span>)}
            </div>

            {amenities.length === 0 ? (<p className="text-sm text-slate-500 dark:text-muted-foreground">
                No amenities have been selected yet.
              </p>) : (<div className="space-y-6">
                {visibleCategories.map(group => {
                const CategoryIcon = group.Icon;
                return (<div key={group.category}>
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#09243E] dark:text-foreground">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-[#FFF8E8] text-[#ECAE40] dark:bg-[#302719] dark:text-[#F1CC79]">
                          <CategoryIcon className="size-[18px]" aria-hidden="true"/>
                        </span>
                        {group.category}
                      </h4>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {group.items.map(({ label, Icon }) => (<div key={label} className="flex items-center gap-3 rounded-xl border border-[#E6EBF2] bg-[#FBFCFE] px-3 py-3 text-sm text-slate-700 transition hover:border-[#D4B56E] hover:bg-[#FFFBF2] dark:text-muted-foreground">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-[#09243E] dark:border-border dark:bg-background dark:text-foreground">
                              <Icon className="size-5" strokeWidth={1.8} aria-hidden="true"/>
                            </span>
                            <span className="min-w-0 font-medium">
                              {label}
                            </span>
                            <Check className="ml-auto size-4 shrink-0 text-emerald-600" aria-label="Included"/>
                          </div>))}
                      </div>
                    </div>);
            })}

                {amenities.length > 10 && (<button type="button" onClick={() => setShowEveryAmenity(value => !value)} aria-expanded={showEveryAmenity} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#09243E] hover:border-[#ECAE40] hover:bg-[#FFF8E8] dark:bg-card dark:text-foreground dark:hover:bg-[#302719] dark:border-border">
                    {showEveryAmenity ? (<ChevronUp className="size-4"/>) : (<ChevronDown className="size-4"/>)}
                    {showEveryAmenity
                    ? "Show fewer amenities"
                    : `Show all ${amenities.length} amenities`}
                  </button>)}
              </div>)}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-border dark:bg-card dark:text-foreground">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#FFF8E8] text-[#ECAE40] dark:bg-[#302719] dark:text-[#F1CC79]"><CalendarDays className="size-5"/></span>
              <div><p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Plan with confidence</p><h3 className="text-xl font-extrabold text-[#09243E] dark:text-foreground">Good to know</h3></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-background dark:text-foreground"><p className="text-xs font-semibold text-slate-500 dark:text-muted-foreground">Check-in</p><p className="mt-1 text-base font-bold text-[#09243E] dark:text-foreground">{pricing.availability.checkIn}</p></div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-background dark:text-foreground"><p className="text-xs font-semibold text-slate-500 dark:text-muted-foreground">Checkout</p><p className="mt-1 text-base font-bold text-[#09243E] dark:text-foreground">{pricing.availability.checkOut}</p></div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-background dark:text-foreground"><p className="text-xs font-semibold text-slate-500 dark:text-muted-foreground">Minimum stay</p><p className="mt-1 text-base font-bold text-[#09243E] dark:text-foreground">Set by CA HUBB</p></div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-background dark:text-foreground"><p className="text-xs font-semibold text-slate-500 dark:text-muted-foreground">Cancellation preference</p><p className="mt-1 text-base font-bold capitalize text-[#09243E] dark:text-foreground">{pricing.availability.cancellation}</p></div>
            </div>
            {pricing.additionalRules && <div className="mt-4 rounded-xl border border-[#E8EDF3] bg-white p-4 dark:border-border dark:bg-card dark:text-foreground"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Additional house rules</p><p className="whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-muted-foreground">{pricing.additionalRules}</p></div>}
          </section>
        </div>

        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60 lg:sticky lg:top-5 dark:border-border dark:bg-card dark:text-foreground">
          <div className="bg-[#09243E] px-5 py-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#E8C56D]">Stay pricing</p>
            <h3 className="mt-1 text-xl font-extrabold">Plan your stay</h3>
            <p className="mt-2 text-xs leading-5 text-white/75">See the host&apos;s proposed rental rates below.</p>
          </div>
          <div className="p-5">
            {plans.length ? (<div className="space-y-3">
                {plans.map(plan => (<div key={plan.key} className="flex items-center justify-between gap-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] p-3.5 dark:border-border dark:bg-background dark:text-foreground">
                    <span className="text-xs font-medium text-slate-600 dark:text-muted-foreground">{plan.label}</span>
                    <strong className="text-base font-extrabold tabular-nums text-[#09243E] dark:text-foreground">PKR {Number(pricing.availability.prices[plan.key]).toLocaleString("en-PK")}</strong>
                  </div>))}
              </div>) : <p className="text-sm text-slate-500 dark:text-muted-foreground">Prices have not been set yet.</p>}
            <button type="button" disabled className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#ECAE40] px-4 py-3.5 text-sm font-extrabold text-white opacity-75 dark:text-[#070B12]">
              <CalendarDays className="size-4"/> Check availability (preview)
            </button>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500 dark:text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/> Preview only. Booking, payment and real-time availability are not active yet.</p>
          </div>
        </aside>
      </div>

      <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600 dark:border-border dark:bg-background dark:text-muted-foreground">
        This is a local guest preview, not a published property. Exact street address, unit and map coordinates are hidden from guests. Property category: {category || "Not selected"}.
      </p>

      {showAllPhotos && <GuestPhotoTour photos={ordered} title={listingCopy.title} initialRoom={selectedTourRoom} onClose={() => { setShowAllPhotos(false); setSelectedTourRoom(null); }}/>}
    </div>);
}
