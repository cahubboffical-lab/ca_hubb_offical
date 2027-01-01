/* PV_BOOKING_ROUNDED_CORNERS_V1 */
"use client";
import Loading from "@/app/loading";
/* eslint-disable @next/next/no-img-element -- Gallery uses remote owner-uploaded image URLs and local sample assets. */
import Link from "next/link";
import { laravelBookingApi, buildLaravelQuotePayload } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { ReserveFromQuote } from "@/components/PagesComponent/ShortStay/core/StayLifecycleActions";
import ActiveReservationBanner from "@/components/PagesComponent/ShortStay/shared/ActiveReservationBanner";
import { sendStayRequest } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import VerifiedStayReviews from "../requests/VerifiedStayReviews";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Bath, BedDouble, Check, ChevronLeft, ChevronRight, Images, MapPin, ShieldCheck, Users, X, Wifi, Snowflake, CookingPot, CarFront, Tv, PlugZap, BriefcaseBusiness, Waves, WashingMachine, Fan, Refrigerator, ShowerHead } from "lucide-react";
import StayDateCalendar from "./StayDateCalendar";
import { readPublicStay } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
import { firebaseAuth, firebaseDb } from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import { staysFirebaseEnabled } from "@/components/PagesComponent/ShortStay/core/stays-domain";
import { demoStays, formatPkr, demoStayExtras } from "@/components/PagesComponent/ShortStay/core/stays-demo";
import MoreStaysNearby from "./MoreStaysNearby";
import StayDetailActions from "./StayDetailActions";
import StayNeighborhoodMap from "./StayNeighborhoodMap";
const planLabels = { hourly: "Per hour", nightly: "Per night", day24: "24 hours", weekly: "Per week", monthly: "Per month" };
function toDemo(id) {
    const stay = demoStays.find(item => item.id === id);
    if (!stay)
        return null;
    return { id: stay.id, title: stay.title, city: stay.city, area: stay.area,
        category: stay.category, description: stay.blurb, bedrooms: stay.beds, beds: stay.beds,
        bathrooms: stay.baths, guests: stay.guests, nightlyPrice: stay.price,
        amenities: stay.amenities, photos: stay.images.map((url, i) => ({ url, room: demoStayExtras[id]?.photoRooms[i] || (i === 0 ? "Exterior" : "Additional photos"), caption: "Illustrative sample photo" })),
        plans: [{ label: "Per night", rate: stay.price }], rules: [], cancellation: "",
        checkIn: "", checkOut: "", isDemo: true };
}
function toLive(stay) {
    const smart = stay.smartStay;
    const gallery = smart?.photoTour?.length
        ? [...smart.photoTour].sort((a, b) => a.order - b.order).map(photo => ({ url: photo.url, room: photo.room || "Additional photos", caption: photo.caption || "Property photo", isCover: photo.isCover }))
        : stay.imageUrls.map(url => ({ url, room: "Additional photos", caption: "Property photo" }));
    const selectedPlans = smart ? Object.entries(smart.pricing.plans)
        .filter(([, enabled]) => enabled)
        .map(([key]) => ({ label: planLabels[key] || key, rate: smart.pricing.ratesPkr[key] || 0 }))
        .filter(plan => plan.rate > 0) : [];
    const rules = smart ? [
        `Smoking: ${smart.pricing.rules.smoking ? "Allowed" : "Not allowed"}`,
        `Parties: ${smart.pricing.rules.parties ? "Allowed" : "Not allowed"}`,
        `Pets: ${smart.pricing.rules.pets ? "Allowed" : "Not allowed"}`,
        `Children: ${smart.pricing.rules.children ? "Allowed" : "Not allowed"}`,
        smart.pricing.additionalRules,
    ].filter(Boolean) : [];
    return { id: stay.id, title: stay.title, city: smart?.location.city || stay.city, area: smart?.location.area || stay.area,
        category: smart?.categoryKey || stay.category, description: stay.description,
        bedrooms: smart?.rooms.bedrooms ?? stay.bedrooms, bathrooms: smart?.rooms.bathrooms ?? stay.bathrooms,
        beds: smart?.rooms.beds ?? stay.bedrooms, guests: stay.maxGuests, nightlyPrice: stay.nightlyRatePkr,
        amenities: smart ? [...smart.rooms.amenities, ...smart.rooms.customAmenities] : stay.amenities,
        photos: gallery, plans: selectedPlans.length ? selectedPlans : [{ label: "Per night", rate: stay.nightlyRatePkr }],
        rules, cancellation: smart?.pricing.cancellation || "", checkIn: smart?.pricing.checkIn || "",
        checkOut: smart?.pricing.checkOut || "", isDemo: false, smart, inventoryType: stay.inventoryType, inventoryCategories: Array.isArray(stay.inventoryCategories) ? stay.inventoryCategories.filter(c => c && typeof c.id === "string" && c.plans && c.ratesPkr) : [], inventoryUnits: Array.isArray(stay.inventoryUnits) ? stay.inventoryUnits.filter(u => u && typeof u.id === "string" && Number.isSafeInteger(u.capacity) && u.capacity > 0) : [] };
}
/* PV_COMPLETE_SMART_STAY_DETAILS_V1 */
function SmartStayExtras({ data }) {
    const p = data.pricing;
    const r = data.rooms;
    const planNames = {
        hourly: "Flexible hourly",
        nightly: "Nightly",
        day24: "24-hour stay",
        weekly: "Weekly",
        monthly: "Monthly",
    };
    const paymentNames = {
        online: "Online payment preference",
        bank: "Bank transfer preference",
        cash: "Cash preference",
    };
    const privacyNames = {
        bathroom: "Bathroom arrangement",
        entrance: "Entrance",
        bedroomLock: "Bedroom door lock",
        occupants: "Other occupants",
    };
    const row = (label, value) => (<div key={label} className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 py-3 text-sm dark:border-border">
      <span className="text-slate-600 dark:text-muted-foreground">{label}</span>
      <span className="max-w-[65%] text-right font-semibold text-[#09243E] dark:text-foreground">{value}</span>
    </div>);
    return (<div className="space-y-9">
      <section className="border-t border-slate-200 pt-8 dark:border-border">
        <h2 className="text-xl font-extrabold">Accommodation details</h2>
        <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {row("Accommodation", data.accommodationType === "entire" ? "Entire place" : data.accommodationType === "private" ? "Private room" : "Hostel / shared stay")}
          {row("Property category", data.categoryKey)}
          {row("Adults", r.adults)}
          {row("Children", r.children)}
          {row("Infants", r.infants)}
          {row("Bedrooms", r.bedrooms)}
          {row("Beds", r.beds)}
          {row("Bathrooms", r.bathrooms)}
        </div>
      </section>

      {Object.entries(r.bedTypes).some(([, count]) => count > 0) && (<section className="border-t border-slate-200 pt-8 dark:border-border">
          <h2 className="text-xl font-extrabold">Sleeping arrangements</h2>
          <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {Object.entries(r.bedTypes)
                .filter(([, count]) => count > 0)
                .map(([name, count]) => row(name, count))}
          </div>
        </section>)}

      {data.highlights.length > 0 && (<section className="border-t border-slate-200 pt-8 dark:border-border">
          <h2 className="text-xl font-extrabold">Property highlights</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {data.highlights.map((item, index) => (<span key={`${item}-${index}`} className="rounded-xl bg-[#FFF8E8] px-4 py-2 text-sm font-medium text-[#72551D] dark:bg-muted">{item}</span>))}
          </div>
        </section>)}

      {Object.keys(r.privacy).length > 0 && (<section className="border-t border-slate-200 pt-8 dark:border-border">
          <h2 className="text-xl font-extrabold">Privacy and shared spaces</h2>
          <div className="mt-4">
            {Object.entries(r.privacy)
                .filter(([, value]) => String(value).trim() !== "")
                .map(([name, value]) => row(privacyNames[name] || name, String(value)))}
          </div>
        </section>)}

      <section className="border-t border-slate-200 pt-8 dark:border-border">
        <h2 className="text-xl font-extrabold">Complete pricing details</h2>
        <div className="mt-4">
          {Object.keys(planNames)
            .filter((plan) => p.plans[plan])
            .map((plan) => row(planNames[plan], formatPkr(p.ratesPkr[plan] || 0)))}
          {row("Cleaning fee", formatPkr(p.cleaningFeePkr))}
          {row("Extra guest fee", formatPkr(p.extraGuestFeePkr))}
          {row("Refundable deposit", formatPkr(p.refundableDepositPkr))}
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-muted-foreground">
          Prices and fees are owner-provided. Confirm the final total with the host before making arrangements.
        </p>
      </section>

      <section className="border-t border-slate-200 pt-8 dark:border-border">
        <h2 className="text-xl font-extrabold">Booking and availability preferences</h2>
        <div className="mt-4">
          {row("Booking preference", p.bookingMode === "instant" ? "Automatic booking preference" : "Request to book")}
          {row("Duration limits", "Set by CA HUBB")}
          {row("Advance booking window", `${p.advanceMonths} month(s)`)}
          {row("Same-day requests", p.allowSameDay ? "Allowed by host" : "Not allowed")}
          {row("Check-in time", p.checkIn)}
          {row("Check-out time", p.checkOut)}
          {row("Cancellation preference", p.cancellation)}
          {row("Blocked dates entered by host", p.blockedDates.length)}
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-muted-foreground">
          This is not a verified live availability calendar. Dates require host confirmation.
        </p>
      </section>

      <section className="border-t border-slate-200 pt-8 dark:border-border">
        <h2 className="text-xl font-extrabold">House rules and policies</h2>
        <div className="mt-4">
          {row("Smoking", p.rules.smoking ? "Allowed" : "Not allowed")}
          {row("Parties", p.rules.parties ? "Allowed" : "Not allowed")}
          {row("Pets", p.rules.pets ? "Allowed" : "Not allowed")}
          {row("Children", p.rules.children ? "Allowed" : "Not allowed")}
        </div>
        {p.additionalRules.trim() && (<p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-background dark:text-foreground">
            {p.additionalRules}
          </p>)}
      </section>

      <section className="border-t border-slate-200 pt-8 dark:border-border">
        <h2 className="text-xl font-extrabold">Host payment preferences</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {p.acceptedPayments.map((method) => (<span key={method} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-border dark:bg-card dark:text-foreground">
              {paymentNames[method] || method}
            </span>))}
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-muted-foreground">
          These are preferences only. CA HUBB does not process payments through this page.
        </p>
      </section>
    </div>);
}
/* PV_STAY_GUEST_COUNTER_V1 */
function StayGuestCounter({ capacity, initialGuests, adultLimit, childLimit, infantLimit, petsAllowed, onGuestChange, onPetChange, }) {
    const [open, setOpen] = useState(false);
    const [adults, setAdults] = useState(() => Math.max(1, Math.min(initialGuests, adultLimit, capacity)));
    const [children, setChildren] = useState(() => Math.max(0, Math.min(childLimit, capacity - adults, initialGuests - adults)));
    const [infants, setInfants] = useState(0);
    const [pets, setPets] = useState(0);
    const maxTotal = Math.max(1, capacity);
    const maxAdults = Math.max(1, Math.min(adultLimit, maxTotal));
    const maxChildren = Math.max(0, childLimit);
    const maxInfants = Math.max(0, infantLimit);
    const total = adults + children;
    const wrapper = useRef(null);
    useEffect(() => {
        if (!open)
            return;
        function onOutside(event) {
            if (wrapper.current &&
                !wrapper.current.contains(event.target)) {
                setOpen(false);
            }
        }
        function onEscape(event) {
            if (event.key === "Escape")
                setOpen(false);
        }
        document.addEventListener("mousedown", onOutside);
        document.addEventListener("keydown", onEscape);
        return () => {
            document.removeEventListener("mousedown", onOutside);
            document.removeEventListener("keydown", onEscape);
        };
    }, [open]);
    function changeAdults(delta) {
        const next = Math.max(1, Math.min(maxAdults, adults + delta));
        if (next + children > maxTotal)
            return;
        setAdults(next);
        onGuestChange(next + children);
    }
    function changeChildren(delta) {
        const next = Math.max(0, Math.min(maxChildren, children + delta));
        if (adults + next > maxTotal)
            return;
        setChildren(next);
        onGuestChange(adults + next);
    }
    function changeInfants(delta) {
        setInfants(value => Math.max(0, Math.min(maxInfants, value + delta)));
    }
    function changePets(delta) {
        if (!petsAllowed)
            return;
        const next = Math.max(0, Math.min(1, pets + delta));
        setPets(next);
        onPetChange(next);
    }
    const counters = [
        {
            label: "Adults",
            hint: "Ages 13+",
            value: adults,
            minus: adults > 1,
            plus: adults < maxAdults && total < maxTotal,
            change: changeAdults,
        },
        {
            label: "Children",
            hint: "Ages 2–12",
            value: children,
            minus: children > 0,
            plus: children < maxChildren && total < maxTotal,
            change: changeChildren,
        },
        {
            label: "Infants",
            hint: "Under 2",
            value: infants,
            minus: infants > 0,
            plus: infants < maxInfants,
            change: changeInfants,
        },
        {
            label: "Pets",
            hint: petsAllowed ? "Pets allowed by host" : "Pets not allowed",
            value: pets,
            minus: pets > 0,
            plus: petsAllowed && pets < 1,
            change: changePets,
        },
    ];
    return (<div ref={wrapper} className="relative">
      <button type="button" aria-expanded={open} aria-label="Select guests" onClick={() => setOpen(value => !value)} className="flex w-full items-center justify-between gap-3 rounded-b-2xl px-3 py-3 text-left transition-colors duration-150 hover:bg-[#FFF8E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECAE40] dark:hover:bg-muted">
        <span>
          <span className="block text-[10px] font-extrabold uppercase text-[#09243E] dark:text-foreground">
            Guests
          </span>
          <span className="mt-1 block text-sm text-slate-700 dark:text-foreground">
            {total} {total === 1 ? "guest" : "guests"}
            {infants > 0 ? ` · ${infants} infant${infants > 1 ? "s" : ""}` : ""}
            {pets > 0 ? " · 1 pet" : ""}
          </span>
        </span>

        <span className="text-lg text-[#09243E] dark:text-foreground">
          {open ? "⌃" : "⌄"}
        </span>
      </button>

      {open && (<div role="group" aria-label="Guest selection" className="absolute left-0 top-full z-[80] mt-2 max-h-[min(55vh,360px)] w-full min-w-0 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_14px_35px_rgba(16,43,77,0.18)] dark:border-border dark:bg-card dark:text-foreground" style={{
                animation: "pvGuestOpen 180ms ease-out",
            }}>
          <style>{`
            @keyframes pvGuestOpen {
              from { opacity: 0; transform: translateY(-8px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          <div className="mb-1 text-sm font-extrabold text-[#09243E] dark:text-foreground">
            Who is coming?
          </div>

          {counters.map(item => (<div key={item.label} className="flex items-center justify-between gap-2 border-b border-slate-100 py-4 dark:border-border">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#09243E] dark:text-foreground">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-muted-foreground">
                  {item.hint}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <button type="button" disabled={!item.minus} onClick={() => item.change(-1)} aria-label={`Remove ${item.label.toLowerCase()}`} className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-xl disabled:opacity-30 dark:border-border">
                  −
                </button>

                <span className="w-5 text-center text-sm font-bold">
                  {item.value}
                </span>

                <button type="button" disabled={!item.plus} onClick={() => item.change(1)} aria-label={`Add ${item.label.toLowerCase()}`} className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-xl disabled:opacity-30 dark:border-border">
                  +
                </button>
              </div>
            </div>))}

          <p className="mt-4 text-xs leading-5 text-slate-600 dark:text-muted-foreground">
            Maximum {maxTotal} guests, including adults and children.
            Up to {maxAdults} adults
            {maxChildren > 0 ? `, ${maxChildren} children` : ""}.
            {maxInfants > 0
                ? ` Up to ${maxInfants} infants separately.`
                : " Infants are not configured for this listing."}
          </p>

          <button type="button" onClick={() => setOpen(false)} className="mt-4 w-full rounded-lg bg-[#09243E] px-4 py-3 text-sm font-bold text-white hover:bg-[#173E69]">
            Done
          </button>
        </div>)}
    </div>);
}
/* PV_SYNC_STAY_CALENDAR_V1 */
function AmenityIcon({ name }) {
    const value = name.toLowerCase().trim();
    const icons = {
        "wi-fi": Wifi,
        "wifi": Wifi,
        "air conditioning": Snowflake,
        "air conditioner": Snowflake,
        "kitchen": CookingPot,
        "shared kitchen": CookingPot,
        "parking": CarFront,
        "free parking": CarFront,
        "tv": Tv,
        "power backup": PlugZap,
        "workspace": BriefcaseBusiness,
        "dedicated workspace": BriefcaseBusiness,
        "pool": Waves,
        "swimming pool": Waves,
        "washing machine": WashingMachine,
        "washer": WashingMachine,
        "heating": Fan,
        "refrigerator": Refrigerator,
        "fridge": Refrigerator,
        "hot water": ShowerHead,
    };
    const Icon = icons[value] ?? Check;
    return (<Icon aria-hidden="true" className="size-5 shrink-0 text-[#09243E] dark:text-foreground" strokeWidth={1.7}/>);
}
export default function StayDetailPage() {
    /* PV_RESERVE_DATE_VALIDATION_V1 */
    const [reserveDateError, setReserveDateError] = useState(false);
    const [liveQuote, setLiveQuote] = useState(null);
    const [policyError, setPolicyError] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [selectedPlan, setSelectedPlan] = useState("nightly");
    const [checkInTime, setCheckInTime] = useState("14:00");
    const [checkOutTime, setCheckOutTime] = useState("11:00");
    const [quoteBusy, setQuoteBusy] = useState(false);
    const params = useParams();
    const id = params.id;
    const [stay, setStay] = useState(null);
    useEffect(()=>{if(stay?.id)window.caPixel?.send("ViewContent",{content_category:"short_stay"},"stay-view:"+stay.id);},[stay?.id]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showTour, setShowTour] = useState(false);
    const [photoIndex, setPhotoIndex] = useState(null);
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState(1);
    const [children,setChildren]=useState(0), [infants,setInfants]=useState(0), [pets,setPets]=useState(0);
    const [guestSeed, setGuestSeed] = useState(0);
    const [message, setMessage] = useState("");
    const [requestError, setRequestError] = useState("");
    const [requestSent, setRequestSent] = useState(false);
    useEffect(() => {
        let cancelled = false;
        setLoading(true);setStay(null);setError("");setLiveQuote(null);setChildren(0);setInfants(0);setPets(0);
        async function load() {
            try {
                const data = await readPublicStay(id);

                if (cancelled) return;

                if (!data) {
                    setError("This listing is unavailable or has not been approved.");
                    return;
                }

                const units = data.units || [];

                const rates = units
                    .flatMap(unit => unit.pricing || [])
                    .filter(p => p.plan_type === "nightly")
                    .map(p => Number(p.amount))
                    .filter(n => Number.isFinite(n) && n > 0);

                const photos = [...(data.images || [])]
                    .sort((a, b) => Number(b.is_cover) - Number(a.is_cover))
                    .map(photo => ({
                        url: "/api/short-stay/image/" + encodeURIComponent(String(data.id)) + "/" + encodeURIComponent(String(photo.id)),
                        room: units.flatMap(u=>u.rooms||[]).find(r=>String(r.id)===String(photo.room_id))?.name || "Property photos",
                        caption: "Property photo",
                        isCover: photo.is_cover
                    }));

                setStay({
                    id: String(data.id),
                    title: data.title,
                    description: data.description,
                    city: data.city,
                    area: data.area,
                    category: data.category,
                    petsAllowed: data.pets_allowed === true,
                    bedrooms: Number(data.bedrooms),
                    bathrooms: Number(data.bathrooms),
                    beds: units.flatMap(u => u.rooms || [])
                        .flatMap(r => r.beds || [])
                        .reduce((sum, b) => sum + Number(b.quantity || 0), 0),
                    guests: Number(data.max_guests),
                    nightlyPrice: rates.length ? Math.min(...rates) : null,
                    amenities: data.amenities || [],
                    photos,
                    plans: rates.length ? [
                        { label: "Per night", rate: Math.min(...rates) }
                    ] : [],
                    rules: [],
                    cancellation: data.cancellation_policy || "",
                    checkIn: data.check_in_time || "",
                    checkOut: data.check_out_time || "",
                    inventoryType: "multiple",

                    inventoryCategories: units
                        .filter(unit =>
                            Number.isSafeInteger(Number(unit.id)) &&
                            Number(unit.id) > 0 &&
                            Number.isSafeInteger(Number(unit.capacity)) &&
                            Number(unit.capacity) > 0
                        )
                        .map(unit => {
                            const plans = {};
                            const ratesPkr = {};

                            for (const price of unit.pricing || []) {
                                const key = price.plan_type === "24h"
                                    ? "day24"
                                    : price.plan_type;

                                const amount = Number(price.amount);

                                if (
                                    ["hourly", "nightly", "day24", "weekly", "monthly"].includes(key) &&
                                    price.currency === "PKR" &&
                                    Number.isFinite(amount) &&
                                    amount > 0
                                ) {
                                    plans[key] = true;
                                    ratesPkr[key] = amount;
                                }
                            }

                            return {
                                id: String(unit.id),
                                name: unit.name || "Accommodation",
                                capacity: Number(unit.capacity),
                                plans,
                                ratesPkr
                            };
                        })
                        .filter(unit => Object.keys(unit.plans).length > 0),

                    inventoryUnits: units
                        .filter(unit =>
                            Number.isSafeInteger(Number(unit.id)) &&
                            Number(unit.id) > 0 &&
                            Number.isSafeInteger(Number(unit.capacity)) &&
                            Number(unit.capacity) > 0
                        )
                        .map(unit => ({
                            id: String(unit.id),
                            categoryId: String(unit.id),
                            name: unit.name || "Accommodation",
                            capacity: Number(unit.capacity),
                            active: true
                        })),

                    laravelUnits: units,
                    isDemo: false
                });
            } catch {
                if (!cancelled)
                    setError("Unable to load this listing. Please try again.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => { cancelled = true; };
    }, [id]);
    const multi = stay?.inventoryType === "multiple" || stay?.inventoryType === "beds";
    const categories = stay?.inventoryCategories ?? [];
    const category = categories.find(c => c.id === categoryId) ?? categories[0];
    const units = (stay?.inventoryUnits ?? []).filter(u => u.categoryId === category?.id && u.active !== false);
    const selectedQuantity = Math.min(quantity, Math.max(1, Math.min(50, units.length)));
    const capacity = multi ? units.map(u => u.capacity).sort((a, b) => b - a).slice(0, selectedQuantity).reduce((a, b) => a + b, 0) : (stay?.guests ?? 1);
    const offeredPlans = multi ? ["hourly", "nightly", "day24", "weekly", "monthly"].filter(p => category?.plans[p] === true) : stay?.smart ? ["hourly", "nightly", "day24", "weekly", "monthly"].filter(p => stay.smart?.pricing.plans[p] === true) : ["nightly"];
    const plan = offeredPlans.includes(selectedPlan) ? selectedPlan : offeredPlans[0];
    useEffect(() => {
        if (!stay || stay.isDemo)
            return;
        let alive = true;
        setLiveQuote(null); setPolicyError("");
        const p = stay.smart?.pricing;
        const first = ["hourly", "nightly", "day24", "weekly", "monthly"].find(k => p?.plans[k] === true) ?? "nightly";
        const q = new URLSearchParams(window.location.search);
        const requested = q.get('plan');
        const choices = (stay.inventoryType === 'multiple' || stay.inventoryType === 'beds') ? (stay.inventoryCategories ?? []).filter(c => c.plans[requested] === true) : [];
        const requestedQuantity = Math.max(1, Math.min(50, Math.floor(Number(q.get('quantity')) || 1)));
        const requestedGuests = Math.max(1, Math.min(100, Math.floor(Number(q.get('guests')) || 1)));
        const chosen = choices.find(c => { const units = (stay.inventoryUnits ?? []).filter(u => u.categoryId === c.id && u.active !== false); return units.length >= requestedQuantity && units.map(u => u.capacity).sort((a, b) => b - a).slice(0, requestedQuantity).reduce((a, b) => a + b, 0) >= requestedGuests; });
        const supported = chosen || p?.plans[requested] === true || (!p && requested === 'nightly');
        const selected = supported ? requested : first;
        setSelectedPlan(selected);
        setCheckInTime(p?.checkIn || "14:00");
        setCheckOutTime(selected === "nightly" ? (p?.checkOut || "11:00") : (p?.checkIn || "14:00"));
        if (chosen) {
            setCategoryId(chosen.id);
            setQuantity(requestedQuantity);
        }
        const a = q.get('checkIn') || '', b = q.get('checkOut') || '', ti = q.get('checkInTime') || '', to = q.get('checkOutTime') || '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(a) && /^\d{4}-\d{2}-\d{2}$/.test(b) && /^([01]\d|2[0-3]):[0-5]\d$/.test(ti) && /^([01]\d|2[0-3]):[0-5]\d$/.test(to) && Date.parse(b + 'T' + to + ':00+05:00') > Date.parse(a + 'T' + ti + ':00+05:00')) {
            setCheckIn(a);
            setCheckOut(b);
            if (supported && selected !== 'nightly') {
                setCheckInTime(ti);
                setCheckOutTime(to);
            }
            ;
            setGuests(chosen ? requestedGuests : Math.min(requestedGuests, stay.guests, (stay.smart?.rooms.adults ?? stay.guests) + (stay.smart?.rooms.children ?? 0)));
            setGuestSeed(x => x + 1);
        }
        return () => { alive = false; };
    }, [stay]);
    const effectiveIn = plan === "nightly" ? (stay?.checkIn?.slice(0, 5) || stay?.smart?.pricing.checkIn || "") : checkInTime;
    const effectiveOut = plan === "nightly" ? (stay?.checkOut?.slice(0, 5) || stay?.smart?.pricing.checkOut || "") : checkOutTime;
    const durationMinutes = (Date.parse(checkOut + "T" + effectiveOut + ":00+05:00") - Date.parse(checkIn + "T" + effectiveIn + ":00+05:00")) / 60000;
    const shownRate = plan ? (multi ? category?.ratesPkr[plan] : (stay?.smart?.pricing.ratesPkr[plan] ?? (plan === "nightly" ? stay?.nightlyPrice : undefined))) : undefined;
    const estimatedUnits = plan === "hourly" ? durationMinutes / 60 : plan === "nightly" ? (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000 : durationMinutes / ({ day24: 1440, weekly: 10080, monthly: 43200 }[plan] ?? 1440);
    const validUnits = plan === "hourly" ? estimatedUnits > 0 : Number.isInteger(estimatedUnits) && estimatedUnits > 0;
    const estimate = validUnits && shownRate ? Math.ceil(shownRate * estimatedUnits) * (multi ? selectedQuantity : 1) : null;
    async function submitRequest() {
        if (!stay || stay.isDemo || quoteBusy)
            return;

        setRequestError("");
        setReserveDateError(false);
        setLiveQuote(null);

        if (!category || units.length !== 1) {
            setRequestError("Select an accommodation.");
            return;
        }

        if (guests + children + infants > capacity) {
            setRequestError("Guest count exceeds accommodation capacity.");
            return;
        }

        setQuoteBusy(true);

        try {
            const payload = buildLaravelQuotePayload({
                unitId: units[0].id,
                planType: plan,
                checkIn,
                checkOut,
                checkInTime: effectiveIn,
                checkOutTime: effectiveOut,
                adults: guests, children, infants, pets
            });

            const response = await laravelBookingApi.quote(
                stay.id,
                payload
            );

            const quote = response.data?.data ?? response.data;

            if (quote?.available === false) {
                throw new Error(
                    "This accommodation is unavailable for the selected dates."
                );
            }

            if (
                quote?.available !== true ||
                quote.total_amount == null ||
                !Number.isFinite(Number(quote.total_amount)) ||
                Number(quote.total_amount) < 0 ||
                typeof quote.currency !== "string"
            ) {
                throw new Error("Invalid quotation response.");
            }

            setLiveQuote({
                ...quote,
                selection: JSON.stringify(payload),
                stayId: String(stay.id)
            });

        } catch (error) {
            setRequestError(
                error.response?.data?.message ||
                error.message ||
                "Unable to check availability."
            );
        } finally {
            setQuoteBusy(false);
        }
    }

/* PV_RECENTLY_VIEWED_DETAIL_TRACKER_V2 */
    useEffect(() => {
        if (!stay)
            return;
        try {
            const key = staysFirebaseEnabled
                ? "cahubb-short-stay-recent-v1"
                : "cahubb-short-stay-recent-v1";
            const parsed = JSON.parse(localStorage.getItem(key) || "[]");
            const existing = Array.isArray(parsed)
                ? parsed.filter((item) => item !== null &&
                    typeof item === "object" &&
                    typeof item.id === "string" &&
                    typeof item.viewedAt === "number")
                : [];
            const next = [
                { id: stay.id, viewedAt: Date.now() },
                ...existing.filter(item => item.id !== stay.id),
            ].slice(0, 12);
            localStorage.setItem(key, JSON.stringify(next));
        }
        catch {
            // Browsing remains available if storage is blocked.
        }
    }, [stay]);
    const rooms = useMemo(() => {
        if (!stay)
            return [];
        const names = [...new Set(stay.photos.map(p => p.room))];
        return [...names.filter(n => n.trim().toLowerCase() !== "additional photos"), ...names.filter(n => n.trim().toLowerCase() === "additional photos")];
    }, [stay]);
    const total = stay?.photos.length || 0;
    useEffect(() => {
        if (photoIndex === null)
            return;
        function onKey(event) {
            if (event.key === "Escape")
                setPhotoIndex(null);
            if (event.key === "ArrowRight")
                setPhotoIndex(index => index === null ? null : (index + 1) % total);
            if (event.key === "ArrowLeft")
                setPhotoIndex(index => index === null ? null : (index + total - 1) % total);
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [photoIndex, total]);
    if (loading)
        return <Loading />;
    if (!stay)
        return <main className="mx-auto max-w-6xl px-5 py-16"><Link href="/property/short-stay" className="text-sm font-semibold text-[#09243E] dark:text-foreground">← Back to Short Stays</Link><h1 className="mt-8 text-2xl font-bold">Listing unavailable</h1><p className="mt-3 text-slate-600 dark:text-muted-foreground">{error || "This stay cannot be loaded until the CA HUBB catalogue is connected."}</p></main>;
    const firstPhotos = [...stay.photos].sort((a, b) => Number(Boolean(b.isCover)) - Number(Boolean(a.isCover))).slice(0, 5);
    return <main className="min-h-screen bg-white text-[#09243E] dark:bg-card dark:text-foreground">
    <div className="mx-auto max-w-[1180px] px-4 pb-20 pt-8 sm:px-8">
      <Link href="/property/short-stay" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#ECAE40] dark:text-muted-foreground dark:hover:text-[#F1CC79]"><ArrowLeft className="size-4"/> Back to Short Stays</Link>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-[#ECAE40] dark:text-[#F1CC79]">{stay.isDemo ? "Sample listing — not available for booking" : "Approved Short Stay"}</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{stay.title}</h1><p className="mt-2 flex items-center gap-1 text-sm text-slate-600 dark:text-muted-foreground"><MapPin className="size-4"/>{stay.area}, {stay.city}, Pakistan</p></div><div className="flex flex-wrap items-center gap-3">
  <StayDetailActions stayId={stay.id} title={stay.title}/>
  <span className="rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-[#86621C]">
    {stay.category}
  </span>
    </div></div>
            {/* PV_AIRBNB_GUEST_GALLERY_V1 */}
      <section aria-label="Property photo gallery" className="relative mt-6">
        <div className={`grid h-[220px] gap-1.5 overflow-hidden rounded-2xl bg-slate-100 sm:h-[300px] lg:h-[330px] dark:bg-muted ${firstPhotos.length >= 5
            ? "grid-cols-1 sm:grid-cols-4 sm:grid-rows-2"
            : firstPhotos.length === 1
                ? "grid-cols-1"
                : "grid-cols-2"}`}>

          {firstPhotos.map((photo, index) => (<button key={`${photo.url}-${index}`} type="button" onClick={() => {
                setPhotoIndex(null);
                setShowTour(true);
            }} aria-label={`Open Photo Tour from ${photo.room}, image ${index + 1}`} className={`group relative overflow-hidden bg-slate-100 text-left dark:bg-muted ${firstPhotos.length >= 5
                ? index === 0
                    ? "sm:col-span-2 sm:row-span-2"
                    : "hidden sm:block"
                : ""}`}>
              <img src={photo.url} alt={photo.caption || `${stay.title} - ${photo.room}`} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.035] group-hover:brightness-90"/>

              {index === 0 && (<span className="absolute bottom-4 left-4 rounded-lg bg-white/95 px-3 py-2 text-xs font-bold text-[#09243E] shadow-sm sm:hidden dark:bg-card dark:text-foreground">
                  View {total} photos
                </span>)}
            </button>))}

          {firstPhotos.length === 0 && (<div className="col-span-4 row-span-2 flex items-center justify-center bg-slate-100 text-sm text-slate-500 dark:bg-muted dark:text-muted-foreground">
              No property photos available
            </div>)}
        </div>

        {total > 0 && (<button type="button" onClick={() => {
                setPhotoIndex(null);
                setShowTour(true);
            }} className="absolute bottom-4 right-4 hidden items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#09243E] shadow-md transition hover:bg-slate-50 sm:inline-flex dark:bg-card dark:hover:bg-muted dark:text-foreground dark:border-border">
            <Images className="size-4"/>
            Show all {total} photos
          </button>)}

        <p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">
          Click any property photo to explore the complete room-by-room Photo Tour.
        </p>
      </section>
    <div className="mt-9 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-9">
          <section><h2 className="text-xl font-bold">About this place</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-foreground">{stay.description}</p><div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold"><span className="flex items-center gap-2"><Users className="size-5"/>{stay.guests} guests</span><span className="flex items-center gap-2"><BedDouble className="size-5"/>{stay.bedrooms} bedrooms · {stay.beds} beds</span><span className="flex items-center gap-2"><Bath className="size-5"/>{stay.bathrooms} bathrooms</span></div></section>
          {stay.smart && <SmartStayExtras data={stay.smart}/>}
          <section className="border-t border-slate-200 pt-8 dark:border-border">
            <h2 className="text-xl font-bold text-[#09243E] dark:text-foreground">
              What this place offers
            </h2>

            {stay.amenities.length > 0 ? (<div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                {stay.amenities.map((amenity, index) => (<div key={`${amenity}-${index}`} className="flex min-w-0 items-center gap-3 text-sm text-slate-700 dark:text-foreground">
                    <AmenityIcon name={amenity}/>
                    <span>{amenity}</span>
                  </div>))}
              </div>) : (<p className="mt-4 text-sm text-slate-500 dark:text-muted-foreground">
                Amenities have not been specified.
              </p>)}
          </section>

          <StayDateCalendar allowSameDaySelection={!stay.isDemo && plan !== "nightly"} durationMinutes={stay.isDemo ? undefined : durationMinutes} checkIn={checkIn} checkOut={checkOut} onCheckInChange={setCheckIn} onCheckOutChange={setCheckOut}/>
                    {/* PV_SAFE_ADAPTIVE_GALLERY_V4 */}
          {stay.photos.some(photo => /bedroom|sleeping room/i.test(photo.room)) && (<section className="border-t border-slate-200 pt-8 dark:border-border">
              <h2 className="text-xl font-bold">Where you will sleep</h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-muted-foreground">
                Bedrooms shown in the owner&apos;s Photo Tour.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Array.from(new Set(stay.photos
                .map(photo => photo.room)
                .filter(room => /bedroom|sleeping room/i.test(room)))).map(room => {
                const image = stay.photos.find(photo => photo.room === room);
                return image ? (<button type="button" key={room} onClick={() => {
                        setPhotoIndex(null);
                        setShowTour(true);
                    }} className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:shadow-md dark:border-border dark:bg-card dark:text-foreground">
                      <img src={image.url} alt={image.caption || room} className="aspect-[4/3] w-full object-cover transition group-hover:brightness-95"/>

                      <div className="p-3">
                        <p className="text-sm font-bold">{room}</p>

                        {image.caption && (<p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-muted-foreground">
                            {image.caption}
                          </p>)}
                      </div>
                    </button>) : null;
            })}
              </div>
            </section>)}
          {demoStayExtras[stay.id] && (() => {
            const d = demoStayExtras[stay.id];
            const information = [
                ["Accommodation", d.accommodation],
                ["Adults", d.adults],
                ["Children", d.children],
                ["Infants", d.infants],
                ["Sleeping arrangements", d.bedTypes.join(", ")],
                ["24-hour rental", formatPkr(d.daily24)],
                ["Weekly rental", formatPkr(d.weekly)],
                ["Monthly rental", formatPkr(d.monthly)],
                ["Cleaning fee", formatPkr(d.cleaning)],
                ["Refundable deposit", formatPkr(d.deposit)],
                ["Check-in", d.checkIn],
                ["Check-out", d.checkOut],
                ["Minimum stay", `${d.minimumNights} night(s)`],
                ["Cancellation", d.cancellation],
                ["Pets", d.pets ? "Allowed" : "Not allowed"],
                ["Smoking", d.smoking ? "Allowed" : "Not allowed"],
                ["Parties", d.parties ? "Allowed" : "Not allowed"],
            ];
            return (<section className="border-t border-slate-200 pt-8 dark:border-border">
                <h2 className="text-xl font-extrabold">
                  Complete sample accommodation details
                </h2>

                <div className="mt-4 flex flex-wrap gap-2">
                  {d.highlights.map(item => (<span key={item} className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                      {item}
                    </span>))}
                </div>

                <div className="mt-5 grid gap-x-8 sm:grid-cols-2">
                  {information.map(([label, value]) => (<div key={label} className="flex justify-between gap-3 border-b border-slate-100 py-3 text-sm dark:border-border">
                      <span className="text-slate-500 dark:text-muted-foreground">{label}</span>
                      <span className="text-right font-semibold">{value}</span>
                    </div>))}
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-background dark:text-foreground">
                  <h3 className="text-sm font-bold">Additional house rules</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">{d.additionalRules}</p>
                </div>

                <p className="mt-3 text-xs text-amber-800">
                  Sample information only. This is not a verified or bookable property.
                </p>
              </section>);
        })()}
    {stay.laravelUnits?.length>0&&<section className="border-t pt-8"><h2 className="text-xl font-bold">Rooms and beds</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{stay.laravelUnits.map(unit=><article key={unit.id} className="rounded-xl border p-4"><h3 className="font-bold">{unit.name}</h3><p className="text-sm">Capacity: {unit.capacity}</p>{(unit.rooms||[]).map(room=><div key={room.id} className="mt-3 border-t pt-2"><p className="font-semibold">{room.name}</p>{(room.beds||[]).map((bed,i)=><p key={i} className="text-sm">{bed.quantity} × {String(bed.bed_type).replaceAll("_"," ")} ({bed.capacity} per bed)</p>)}</div>)}</article>)}</div></section>}
    <section className="border-t pt-8"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">Photo tour</h2><button type="button" onClick={() => setShowTour(true)} className="text-sm font-semibold underline">View all photos</button></div><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{rooms.map(room => { const index = stay.photos.findIndex(p => p.room === room); const photo = stay.photos[index]; return <button type="button" key={room} onClick={() => { setShowTour(true); window.setTimeout(() => document.getElementById(`stay-room-${index}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} className="text-left"><img src={photo.url} alt={room} className="aspect-[4/3] w-full rounded-lg object-cover"/><p className="mt-2 text-sm font-semibold">{room}</p><p className="text-xs text-slate-500 dark:text-muted-foreground">{stay.photos.filter(p => p.room === room).length} photos</p></button>; })}</div></section>
          {stay.rules.length > 0 && <section className="border-t pt-8"><h2 className="text-xl font-bold">House rules</h2><div className="mt-3 space-y-2">{stay.rules.map((rule, i) => <p key={i} className="text-sm text-slate-700 dark:text-foreground">{rule}</p>)}</div></section>}
          {stay.cancellation && <section className="border-t pt-8"><h2 className="text-xl font-bold">Cancellation preference</h2><p className="mt-2 text-sm capitalize text-slate-700 dark:text-foreground">{stay.cancellation}. Confirm terms with your host before booking.</p></section>}
          {/* PV_DETAIL_SHARE_SAVE_MAP_V1 */}
    <StayNeighborhoodMap city={stay.city} area={stay.area}/>
    <p className="border-t pt-6 text-xs text-slate-500 dark:text-muted-foreground"><ShieldCheck className="mr-1 inline size-4"/>Exact street address and arrival details are not shown publicly. Property availability is not independently verified.</p>
        </div>
                {/* PV_AIRBNB_REQUEST_PANEL_V1 */}
        <aside className="h-fit lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(16,43,77,0.10)] sm:p-6 dark:border-border dark:bg-card dark:text-foreground">

            
            {/* PV_FLEXIBLE_BOOKING_QUOTE_V1 */}
            <div className="mb-5">
              {stay.isDemo ? <p className="text-2xl font-extrabold">{formatPkr(stay.nightlyPrice)} <span className="text-sm font-normal text-slate-500 dark:text-muted-foreground">/ night</span></p> : <>
                {multi && <div className="mb-3 grid gap-2"><label className="text-xs font-bold">Select accommodation<select className="mt-1 block w-full rounded-xl border p-2" value={category?.id ?? ""} disabled={quoteBusy} onChange={e => { setCategoryId(e.target.value); setQuantity(1); setGuests(1); }}>{categories.map(c => <option key={c.id} value={c.id}>{c.name || c.id}</option>)}</select></label><label className="text-xs font-bold">Quantity<select className="mt-1 block w-full rounded-xl border p-2" value={selectedQuantity} disabled={quoteBusy || !units.length} onChange={e => { setQuantity(Number(e.target.value)); setGuests(1); }}>{Array.from({ length: Math.min(50, units.length) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></label><p className="text-xs text-slate-500 dark:text-muted-foreground">Capacity: {capacity} guests. Availability is confirmed by the booking backend.</p></div>}
                <label className="block text-xs font-bold text-[#09243E] dark:text-foreground">Rental plan
                  <select value={plan ?? ""} disabled={quoteBusy} onChange={e => setSelectedPlan(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-border dark:bg-card dark:text-foreground">
                    {offeredPlans.map(p => <option key={p} value={p}>{planLabels[p]}{p === "monthly" ? " (30 days)" : ""}</option>)}
                  </select>
                </label>
                {shownRate !== undefined && <p className="mt-3 text-xl font-extrabold">{formatPkr(shownRate)} <span className="text-sm font-normal text-slate-500 dark:text-muted-foreground">{planLabels[plan ?? ""]}</span></p>}
                {estimate !== null && <p className="mt-1 text-sm font-semibold">Estimated room subtotal: {formatPkr(estimate)}</p>}
                {Number.isFinite(durationMinutes) && durationMinutes > 0 && <p className="mt-1 text-xs text-slate-600 dark:text-muted-foreground">Duration: {Math.floor(durationMinutes / 60)}h {durationMinutes % 60}m</p>}

                {policyError && <p role="alert" className="mt-1 text-xs text-red-700">{policyError}</p>}
              </>}
            </div>
    <div className="mb-5">
              <h2 className="text-xl font-extrabold text-[#09243E] dark:text-foreground">
                {stay.isDemo
            ? "Explore this stay"
            : "Request your stay"}
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-muted-foreground">
                {stay.isDemo
            ? "Sample property — availability is not enabled"
            : "Select your preferred dates, times and number of guests"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white transition-shadow focus-within:border-[#ECAE40] focus-within:shadow-[0_0_0_2px_rgba(181,138,42,0.08)] dark:border-border dark:bg-card dark:text-foreground">
              <div className="grid grid-cols-2 divide-x divide-slate-200 overflow-hidden rounded-t-2xl border-b border-slate-200 dark:border-border dark:divide-border">

                <label className={`block min-w-0 px-3 py-3 transition-colors duration-150 focus-within:bg-[#FFF8E8] dark:focus-within:bg-muted ${reserveDateError && (!checkIn) ? "relative z-10 ring-2 ring-inset ring-[#ECAE40] bg-[#FFF6DF] rounded-tl-2xl" : ""}`}>
                  <span className="block text-[10px] font-extrabold uppercase text-[#09243E] dark:text-foreground">
                    Check-in
                  </span>
                  <input type="date" aria-label="Check-in" value={checkIn} onChange={event => setCheckIn(event.target.value)} className="mt-1 block w-full min-w-0 bg-transparent text-xs text-slate-700 outline-none dark:text-foreground"/>
                </label>

                <label className={`block min-w-0 px-3 py-3 transition-colors duration-150 focus-within:bg-[#FFF8E8] dark:focus-within:bg-muted ${reserveDateError && (!checkOut || (Boolean(checkIn) && checkOut < checkIn)) ? "relative z-10 ring-2 ring-inset ring-[#ECAE40] bg-[#FFF6DF] rounded-tr-2xl" : ""}`}>
                  <span className="block text-[10px] font-extrabold uppercase text-[#09243E] dark:text-foreground">
                    Check-out
                  </span>
                  <input type="date" aria-label="Check-out" min={checkIn || undefined} value={checkOut} onChange={event => setCheckOut(event.target.value)} className="mt-1 block w-full min-w-0 bg-transparent text-xs text-slate-700 outline-none dark:text-foreground"/>
                </label>
              </div>

              {!stay.isDemo && <div className="grid grid-cols-2 divide-x divide-slate-200 border-b border-slate-200 dark:border-border dark:divide-border">
                <label className="block px-3 py-2 text-xs font-semibold">Check-in time (PKT)<input type="time" value={effectiveIn} disabled={plan === "nightly" || quoteBusy} onChange={e => setCheckInTime(e.target.value)} className="mt-1 block w-full bg-transparent text-slate-700 dark:text-foreground"/></label>
                <label className="block px-3 py-2 text-xs font-semibold">Check-out time (PKT)<input type="time" value={effectiveOut} disabled={plan === "nightly" || quoteBusy} onChange={e => setCheckOutTime(e.target.value)} className="mt-1 block w-full bg-transparent text-slate-700 dark:text-foreground"/></label>
              </div>}
              {plan === "nightly" && !stay.isDemo && <p className="px-3 py-2 text-xs text-slate-500 dark:text-muted-foreground">Nightly plan uses the host's check-in/out times. Choose hourly for flexible times if available.</p>}
              <div className="relative">
  <div className="grid grid-cols-2 gap-3 p-3">{[["Adults",guests,setGuests,1,capacity],["Children",children,setChildren,0,capacity],["Infants",infants,setInfants,0,capacity],...(stay.petsAllowed?[["Pets",pets,setPets,0,100]]:[])].map(([label,value,set,min,max])=><label key={label} className="text-xs font-bold">{label}<input type="number" className="mt-1 w-full rounded border p-2" value={value} min={min} max={max} disabled={quoteBusy} onChange={e=>set(Math.max(min,Math.min(max,Math.floor(Number(e.target.value)||0))))}/></label>)}</div><p className="px-3 pb-2 text-xs">Guest and pet limits are checked by CA HUBB when you request a quote.</p>
    </div>
            </div>

            <div className="mt-5">
              {stay.isDemo ? (<p className="text-sm text-muted-foreground">Sample stays do not accept requests.</p>) : (<>
                  

                  <button type="button" disabled={quoteBusy || !plan || !units.length} onClick={() => void submitRequest()} className="block w-full rounded-full bg-[#09243E] px-5 py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#173E69] disabled:opacity-50">{quoteBusy ? "Checking availability..." : "Check availability & price"}</button>
                </>)}
            </div>
            {liveQuote &&
 liveQuote.stayId === String(stay.id) &&
 liveQuote.selection === JSON.stringify({
    unit_id: Number(units[0]?.id),
    plan_type: plan,
    check_in: `${checkIn} ${effectiveIn}`,
    check_out: `${checkOut} ${effectiveOut}`,
    adults: Number(guests),
    children,
    infants,
    pets
 }) && (
    <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
        <p className="font-bold">Accommodation available</p>
        <p className="mt-2 text-xl font-extrabold">
            {liveQuote.currency} {Number(liveQuote.total_amount).toLocaleString("en-PK")}
        </p>
        <p className="mt-1 text-xs">
            Total quoted by CA HUBB. No reservation or payment has been made.
        </p>
        <ReserveFromQuote stayId={stay.id} quote={liveQuote}/>
    </div>
)}
{requestSent && (<p role="status" className="mt-3 text-sm">
                Request sent to the host. <Link href="/property/short-stay/requests" className="underline">View your requests</Link>
              </p>)}
            {requestError && (<p role="alert" className="mt-3 text-xs text-red-700">
                {requestError}
              </p>)}


          </div>
        </aside>
      </div>
    </div>
    
    {stay.isDemo && (<MoreStaysNearby currentId={stay.id} city={stay.city} area={stay.area} category={stay.category}/>)}
        {showTour && <div className="fixed inset-0 z-[300] overflow-y-auto bg-white dark:bg-card dark:text-foreground"><header className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4 dark:bg-card dark:text-foreground"><button onClick={() => setShowTour(false)} className="flex items-center gap-2 text-sm font-bold"><ArrowLeft className="size-5"/> Back to listing</button><p className="hidden text-sm font-semibold sm:block">Photo tour · {total} photos</p><button onClick={() => setShowTour(false)} aria-label="Close photo tour"><X className="size-5"/></button></header><div className="mx-auto max-w-5xl px-5 py-10"><h2 className="text-3xl font-bold">Photo tour</h2><nav className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">{rooms.map(room => { const index = stay.photos.findIndex(p => p.room === room); return <button key={room} className="text-left" onClick={() => document.getElementById(`stay-room-${index}`)?.scrollIntoView({ behavior: "smooth" })}><img className="aspect-[4/3] w-full rounded-lg object-cover" src={stay.photos[index].url} alt=""/><p className="mt-2 text-sm font-semibold">{room}</p></button>; })}</nav><div className="mt-10 space-y-12">{rooms.map(room => { const first = stay.photos.findIndex(p => p.room === room); return <section key={room} id={`stay-room-${first}`} className="scroll-mt-24 border-t pt-9"><h3 className="mb-5 text-xl font-bold">{room}</h3><div className="grid grid-cols-2 gap-3">{stay.photos.map((photo, i) => photo.room === room ? <button key={i} className="overflow-hidden rounded-xl" onClick={() => setPhotoIndex(i)}><img className="aspect-[4/3] w-full object-cover" src={photo.url} alt={photo.caption}/><span className="mt-1 block text-left text-xs text-slate-600 dark:text-muted-foreground">{photo.caption}</span></button> : null)}</div></section>; })}</div></div></div>}
    {photoIndex !== null && total > 0 && <div role="dialog" aria-modal="true" aria-label="Full-screen property image" className="fixed inset-0 z-[400] flex flex-col bg-[#101820] text-white"><div className="flex items-center justify-between p-5"><span className="text-sm">{photoIndex + 1} / {total}</span><button onClick={() => setPhotoIndex(null)} aria-label="Close image"><X className="size-6"/></button></div><div className="flex min-h-0 flex-1 items-center justify-between gap-2 px-3"><button aria-label="Previous photo" onClick={() => setPhotoIndex((photoIndex + total - 1) % total)}><ChevronLeft className="size-8"/></button><img src={stay.photos[photoIndex].url} alt={stay.photos[photoIndex].caption} className="max-h-full min-h-0 max-w-[85%] object-contain"/><button aria-label="Next photo" onClick={() => setPhotoIndex((photoIndex + 1) % total)}><ChevronRight className="size-8"/></button></div><p className="p-5 text-center text-sm">{stay.photos[photoIndex].room} · {stay.photos[photoIndex].caption}</p></div>}
  </main>;
}
