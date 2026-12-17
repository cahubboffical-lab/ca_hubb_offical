"use client";
/** PV_SMART_STAY_ADMIN_DETAILS_V1: Read-only v2 listing details in the EXISTING Stays approval screen. */
/* eslint-disable @next/next/no-img-element -- Uploaded Firebase Storage URLs are dynamic. */
import { useState } from "react";
const planLabel = { hourly: "Per hour", nightly: "Per night", day24: "24 hours", weekly: "Per week", monthly: "Per month" };
function money(value) {
    return typeof value === "number" && Number.isFinite(value) ? `PKR ${value.toLocaleString("en-PK")}` : "Not set";
}
const groupOrder = (items) => [...items.filter(x => x.trim().toLowerCase() !== "additional photos"), ...items.filter(x => x.trim().toLowerCase() === "additional photos")];
export default function SmartStayAdminDetails({ details }) {
    const [open, setOpen] = useState(false);
    if (!details || details.schemaVersion !== 2)
        return null;
    const roomNames = groupOrder([...new Set(details.photoTour.map(photo => photo.room))]);
    const r = details.rooms;
    const p = details.pricing;
    return (<section className="mt-4 rounded-2xl border border-[#E3D7BE] bg-[#FFFDF8] p-4 text-sm text-[#09243E] dark:text-foreground">
      <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left font-bold">
        <span>Smart Stay details · {details.photoTour.length} photos · {details.accommodationType}</span>
        <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#7A5C1E] dark:bg-card">{open ? "Hide details" : "Review full listing"}</span>
      </button>
      {open && <div className="mt-4 space-y-5 border-t border-[#E3D7BE] pt-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Info label="Category" value={details.categoryKey}/>
          <Info label="Public location" value={`${details.location.area}, ${details.location.city}`}/>
          <Info label="Capacity" value={`${r.adults} adults · ${r.children} children · ${r.infants} infants`}/>
          <Info label="Rooms" value={`${r.bedrooms} bedrooms · ${r.beds} beds · ${r.bathrooms} bathrooms`}/>
          <Info label="Beds" value={Object.entries(r.bedTypes).filter(([, count]) => count > 0).map(([kind, count]) => `${kind}: ${count}`).join(", ") || "Not specified"}/>
          <Info label="Privacy" value={Object.entries(r.privacy).map(([key, val]) => `${key}: ${val}`).join(" · ") || "Not specified"}/>
          <Info label="Amenities" value={[...r.amenities, ...r.customAmenities].join(", ") || "None selected"}/>
          <Info label="Highlights" value={details.highlights.join(", ") || "None"}/>
        </div>
        <div>
          <h3 className="mb-2 font-bold">Rates and booking preferences</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(p.plans).filter(([, enabled]) => enabled).map(([name]) => <Info key={name} label={planLabel[name] || name} value={money(p.ratesPkr[name])}/>)}
            <Info label="Cleaning fee" value={money(p.cleaningFeePkr)}/>
            <Info label="Extra guest fee" value={money(p.extraGuestFeePkr)}/>
            <Info label="Refundable deposit" value={money(p.refundableDepositPkr)}/>
            <Info label="Booking mode" value={p.bookingMode}/>
            <Info label="Duration limits" value="Set by CA HUBB"/>
            <Info label="Check-in / check-out" value={`${p.checkIn} / ${p.checkOut}`}/>
            <Info label="Cancellation policy" value={p.cancellation}/>
            <Info label="Payments" value={p.acceptedPayments.join(", ")}/>
            <Info label="Blocked dates" value={p.blockedDates.join(", ") || "None"}/>
            <Info label="House rules" value={Object.entries(p.rules).map(([key, val]) => `${key}: ${val ? "allowed" : "not allowed"}`).join(" · ")}/>
            {p.additionalRules && <Info label="Additional rules" value={p.additionalRules}/>}
          </div>
        </div>
        <div>
          <h3 className="mb-3 font-bold">Room-by-room photo tour</h3>
          <div className="space-y-5">
            {roomNames.map(room => <div key={room}>
              <h4 className="mb-2 font-semibold">{room}</h4>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {details.photoTour.filter(photo => photo.room === room).sort((a, b) => a.order - b.order).map((photo) => <a key={`${photo.order}-${photo.url}`} href={photo.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-slate-200 bg-white hover:shadow-sm dark:border-border dark:bg-card dark:text-foreground">
                  <img src={photo.url} alt={photo.caption || room} loading="lazy" className="aspect-[4/3] w-full object-cover"/>
                  <p className="px-2 py-2 text-xs text-slate-600 dark:text-muted-foreground">{photo.isCover ? "Cover · " : ""}{photo.caption || room}</p>
                </a>)}
              </div>
            </div>)}
          </div>
        </div>
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">These are owner-submitted details, not verified facts. Confirm accuracy, identity and ownership/hosting authority before approving. Exact private address is not shown in this public-listing review component.</p>
      </div>}
    </section>);
}
function Info({ label, value }) {
    return <div className="rounded-xl border border-slate-100 bg-white p-3 dark:border-border dark:bg-card dark:text-foreground"><div className="text-xs font-semibold text-slate-500 dark:text-muted-foreground">{label}</div><div className="mt-1 break-words text-sm text-[#09243E] dark:text-foreground">{value}</div></div>;
}
