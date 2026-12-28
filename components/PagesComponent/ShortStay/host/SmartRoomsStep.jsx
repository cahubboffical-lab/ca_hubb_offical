"use client";
import { bedCapacities, roomCount } from "../core/smartWizardValidation.mjs";
import { matching } from "../core/laravelListingSubmission.mjs";
import { useState } from "react";
import { BedDouble, DoorClosed, Sparkles, ShieldCheck, X, Check, ChevronRight } from "lucide-react";
import RoomsGuests, { defaultRoomsGuests, maxBathroomsForBedrooms } from "@/components/PagesComponent/ShortStay/shared/RoomsGuests";
import Amenities, { defaultAmenities } from "@/components/PagesComponent/ShortStay/shared/Amenities";
const emptyPrivacy = {
    occupants: "", otherOccupants: 0, bedroomLock: "", bathroom: "",
    entrance: "", kitchen: "", livingRoom: "", guestAccess: "",
};
export function defaultSmartRooms() {
    return { rooms: defaultRoomsGuests("Apartment"), amenities: defaultAmenities(), bedTypes: {}, privacy: { ...emptyPrivacy } };
}
export function restoreSmartRooms(raw) {
    const defaults = defaultSmartRooms();
    if (!raw || typeof raw !== "object")
        return defaults;
    const v = raw;
    const r = v.rooms;
    const a = v.amenities;
    const p = v.privacy;
    const rooms = r && typeof r === "object" ? {
        ...defaults.rooms,
        ...Object.fromEntries(Object.entries(r).filter(([k, val]) => k in defaults.rooms && (typeof val === "string" || typeof val === "boolean" || (typeof val === "number" && Number.isFinite(val))))),
    } : defaults.rooms;
    const washrooms = r && Number.isFinite(r.bathrooms) ? Math.round(r.bathrooms) : defaults.rooms.bathrooms;
    return {
        rooms: {
            ...rooms,
            bathrooms: Math.min(maxBathroomsForBedrooms(rooms.bedrooms), Math.max(1, washrooms)),
        },
        amenities: {
            selected: Array.isArray(a?.selected) ? a.selected.filter((s) => typeof s === "string").slice(0, 150) : [],
            custom: Array.isArray(a?.custom) ? a.custom.filter((s) => typeof s === "string").slice(0, 100) : [],
        },
        bedTypes: v.bedTypes && typeof v.bedTypes === "object" ? Object.fromEntries(Object.entries(v.bedTypes)
            .filter(([key, n]) => ["King", "Queen", "Double", "Single", "Bunk", "Sofa bed"].includes(key) && Number.isInteger(n) && n >= 0 && n <= 30)) : {},
        inventory: Array.isArray(v.inventory) ? v.inventory.slice(0,20) : [],
        privacy: p && typeof p === "object" ? {
            ...defaults.privacy,
            ...Object.fromEntries(Object.entries(p).filter(([key, val]) => key in defaults.privacy && (typeof val === "string" || (key === "otherOccupants" && typeof val === "number" && Number.isInteger(val) && val >= 0 && val <= 30)))),
        } : defaults.privacy,
    };
}
const bedNames = ["King", "Queen", "Double", "Single", "Bunk", "Sofa bed"];
const amenityNames = ["Wi-Fi", "Air Conditioning", "Heating", "TV", "Hot Water", "Electricity Backup", "Bed Linen", "Towels", "Kitchen", "Refrigerator", "Microwave", "Washing Machine", "Iron", "Dining Area", "Free Parking", "Paid Parking", "Elevator", "Balcony", "Garden", "Security / CCTV", "Workspace", "Gym", "Swimming Pool", "BBQ Area", "First Aid Kit", "Fire Extinguisher"];
const fieldChoices = [
    { key: "occupants", title: "Who else stays in the property?", options: ["Host only", "Host and family", "Other guests or tenants", "Nobody else"] },
    { key: "bedroomLock", title: "Does the bedroom door lock?", options: ["Yes, private lock", "No lock"] },
    { key: "bathroom", title: "Bathroom arrangement", options: ["Attached private bathroom", "Dedicated private bathroom", "Shared bathroom"] },
    { key: "entrance", title: "Guest entrance", options: ["Private entrance", "Shared entrance", "Reception or staff entrance"] },
    { key: "kitchen", title: "Kitchen access", options: ["Full cooking", "Light cooking", "Fridge or microwave only", "No access"] },
    { key: "livingRoom", title: "Living room access", options: ["Shared lounge", "Private lounge", "No access"] },
    { key: "guestAccess", title: "Entry hours", options: ["24-hour access", "Check-in window or curfew applies"] },
];
export default function SmartRoomsStep({ type, category, value, onChange, meta }) {
    const [popup, setPopup] = useState(null);
    const [amenitySearch, setAmenitySearch] = useState("");
    const isPrivate = type === "private";
    const isHostel = type === "hostel";
    const propertyType = isPrivate ? "Private Room" : isHostel ? "Shared Room" : category === "apartment" ? "Apartment" : "House";
    const spaceType = isPrivate ? "Private Room" : isHostel ? "Shared Room" : "Entire Place";
    const totalBeds = Object.values(value.bedTypes).reduce((sum, n) => sum + n, 0);
    const change = (patch) => onChange({ ...value, ...patch });
    const changePrivacy = (key, selected) => change({ privacy: { ...value.privacy, [key]: selected } });
    const requiredPrivacyKeys = isPrivate ? ["occupants", "bedroomLock", "bathroom", "entrance"] : isHostel ? ["bedroomLock", "bathroom", "entrance"] : [];
    const requiredPrivacyFields = fieldChoices.filter(field => requiredPrivacyKeys.includes(field.key));
    const missingPrivacyFields = requiredPrivacyFields.filter(field => !value.privacy[field.key]);
    return <div className="space-y-6">
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Smart accommodation setup</p>
      <h1 className="mt-2 text-2xl font-bold text-[#09243E] md:text-3xl dark:text-foreground">Tell guests about your space</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Use counters and quick selections. Detailed options open only when needed.</p>
    </div>
    <div id="stay-guest-count" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-border dark:bg-card dark:text-foreground">
      <RoomsGuests propertyType={propertyType} spaceType={spaceType} value={value.rooms} assignedBeds={totalBeds} wholeWashrooms onChange={rooms => change({ rooms })}/>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <button id="stay-bed-types" type="button" onClick={() => setPopup("beds")} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground">
        <span className="flex items-center gap-3"><BedDouble className="size-6 text-[#ECAE40] dark:text-[#F1CC79]"/><span><strong className="block text-[#09243E] dark:text-foreground">Configure bed types</strong><small className="text-slate-500 dark:text-muted-foreground">{totalBeds > 0 ? `${totalBeds} of ${value.rooms.beds} beds assigned` : type==="entire"?"Optional":"Required"}</small></span></span><ChevronRight className="size-4"/>
      </button>
      <button id="stay-amenities" type="button" onClick={() => setPopup("amenities")} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground">
        <span className="flex items-center gap-3"><Sparkles className="size-6 text-[#ECAE40] dark:text-[#F1CC79]"/><span><strong className="block text-[#09243E] dark:text-foreground">Add amenities</strong><small className="text-slate-500 dark:text-muted-foreground">{value.amenities.selected.length} selected · official amenities and saved local features</small></span></span><ChevronRight className="size-4"/>
      </button>
    </div>
    {type!=="entire"&&roomCount(type,value.rooms)>1&&<fieldset id="stay-room-inventory" className="space-y-3 rounded-xl border p-4"><legend className="font-semibold">Allocate saved beds to rooms *</legend><p className="text-xs">Allocate the selected beds and guest capacity across your rooms. Do not enter totals again.</p>{Array.from({length:roomCount(type,value.rooms)},(_,i)=>{
      const row=value.inventory?.[i]||{capacity:"",counts:{}};
      const edit=patch=>{const rows=Array.from({length:roomCount(type,value.rooms)},(_,j)=>value.inventory?.[j]||{capacity:"",counts:{}});rows[i]={...row,...patch};change({inventory:rows});};
      return <div key={i} className="rounded-lg border p-3 space-y-2"><strong>Bedroom {i+1}</strong><label className="block text-sm">Guest capacity<input type="number" min="1" className="ml-2 w-20 rounded border p-1" value={row.capacity} onChange={e=>edit({capacity:e.target.value})}/></label>{Object.keys(bedCapacities).filter(k=>value.bedTypes[k]>0).map(k=><label key={k} className="block text-sm">{k} beds<input type="number" min="0" max={value.bedTypes[k]} className="ml-2 w-20 rounded border p-1" value={row.counts?.[k]??""} onChange={e=>edit({counts:{...row.counts,[k]:Math.max(0,Math.min(value.bedTypes[k],Math.floor(Number(e.target.value)||0)))}})}/></label>)}</div>;
    })}</fieldset>}
    {type!=="entire"&&roomCount(type,value.rooms)===1&&<p id="stay-room-inventory" className="text-sm">The selected guest capacity and bed types will be used for this room. No second room form is required.</p>}
    {meta&&value.amenities.selected.some(n=>!matching(meta.amenities,n))&&<p className="text-xs">Saved local-only amenities: {value.amenities.selected.filter(n=>!matching(meta.amenities,n)).join(", ")}. Only official amenities are published.</p>}
    {/* CAHUBB_REQUIRED_PRIVACY_V1 */}
    {requiredPrivacyFields.length > 0 && (
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card">
        <div>
          <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">Required privacy and guest access</h2>
          <p role="status" className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">{missingPrivacyFields.length ? `${missingPrivacyFields.length} required ${missingPrivacyFields.length === 1 ? "answer" : "answers"} remaining. Choose the actual arrangements for your property.` : "All required privacy details completed."}</p>
        </div>
        {requiredPrivacyFields.map(field => (
          <fieldset id={"stay-privacy-"+field.key} key={field.key} className="space-y-2 border-b border-slate-100 pb-3 dark:border-border">
            <legend className="font-semibold text-[#09243E] dark:text-foreground">{field.title} <span className="text-red-700">*</span></legend>
            <div className="flex flex-wrap gap-2">
              {field.options.map(option => (
                <button key={option} type="button" aria-pressed={value.privacy[field.key] === option} onClick={() => changePrivacy(field.key, option)} className={`rounded-lg border px-3 py-2 text-sm ${value.privacy[field.key] === option ? "border-[#ECAE40] bg-[#FFF8E8] font-semibold text-[#09243E] dark:bg-[#302719] dark:text-foreground" : "border-slate-200 text-slate-600 dark:border-border dark:text-muted-foreground"}`}>
                  {value.privacy[field.key] === option && <Check className="mr-1 inline size-4"/>}{option}
                </button>
              ))}
            </div>
            {!value.privacy[field.key] && <p className="text-xs text-amber-800">Select one answer to continue.</p>}
          </fieldset>
        ))}
      </section>
    )}
    {(isPrivate || isHostel) && <button type="button" onClick={() => setPopup("privacy")} className="flex w-full items-center justify-between rounded-xl border border-[#E2D4B5] bg-[#FFF9EE] p-4 text-left hover:border-[#ECAE40] dark:bg-[#302719]">
      <span className="flex items-center gap-3"><DoorClosed className="size-6 text-[#ECAE40] dark:text-[#F1CC79]"/><span><strong className="block text-[#09243E] dark:text-foreground">{isPrivate ? "Private room and shared-home details" : "Shared hostel privacy and facilities"}</strong><small className="text-slate-600 dark:text-muted-foreground">Review privacy details and optional shared-space arrangements</small></span></span><ChevronRight className="size-4"/>
    </button>}
    {totalBeds > value.rooms.beds && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-[#302719]">You assigned {totalBeds} bed types for {value.rooms.beds} beds. Reduce the number assigned or increase the bed count.</p>}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-border dark:bg-background dark:text-muted-foreground"><ShieldCheck className="mr-2 inline size-4 text-[#ECAE40] dark:text-[#F1CC79]"/>Only select amenities and privacy features that guests can actually use. Information saves to this browser draft automatically.</div>
    {popup && <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 p-3 sm:p-5" role="presentation" onMouseDown={e => {
                if (e.target === e.currentTarget)
                    setPopup(null);
            }}>
      <div role="dialog" aria-modal="true" aria-label={popup === "beds" ? "Bed configuration" : popup === "privacy" ? "Room privacy details" : "Add amenities"} className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-card dark:text-foreground">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-border"><h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">{popup === "beds" ? "Sleeping arrangements" : popup === "privacy" ? "Privacy and guest access" : "Choose amenities"}</h2><button type="button" aria-label="Close" onClick={() => setPopup(null)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-muted"><X className="size-5"/></button></div>
        <div className="overflow-y-auto p-5">
          {popup === "beds" && <div className="space-y-2"><p className="mb-4 text-sm text-slate-600 dark:text-muted-foreground">{totalBeds} of {value.rooms.beds} beds assigned. {type==="entire"?"Bed types are optional for entire properties.":"Assign every bed before continuing."}</p>{bedNames.map(name => <div key={name} className="flex items-center justify-between border-b border-slate-100 py-3 dark:border-border"><span className="font-medium">{name}</span><div className="flex items-center gap-3"><button type="button" aria-label={`Remove ${name}`} disabled={!value.bedTypes[name]} className="size-9 rounded-full border disabled:opacity-30" onClick={() => change({ bedTypes: { ...value.bedTypes, [name]: Math.max(0, (value.bedTypes[name] || 0) - 1) } })}>−</button><span className="w-6 text-center">{value.bedTypes[name] || 0}</span><button type="button" aria-label={`Add ${name}`} disabled={totalBeds >= value.rooms.beds} className="size-9 rounded-full border disabled:opacity-30" onClick={() => {
                        if (totalBeds < value.rooms.beds)
                            change({ bedTypes: { ...value.bedTypes, [name]: (value.bedTypes[name] || 0) + 1 } });
                    }}>+</button></div></div>)}</div>}
          {popup === "privacy" && <div className="space-y-6">{fieldChoices.filter(field => !isHostel || field.key !== "occupants").map(field => <fieldset key={field.key}><legend className="mb-2 font-semibold text-[#09243E] dark:text-foreground">{field.title}</legend><div className="flex flex-wrap gap-2">{field.options.map(option => <button key={option} type="button" aria-pressed={value.privacy[field.key] === option} onClick={() => changePrivacy(field.key, option)} className={`rounded-xl border px-3 py-2 text-sm ${value.privacy[field.key] === option ? "border-[#ECAE40] bg-[#FFF8E8] font-semibold text-[#09243E] dark:bg-[#302719] dark:text-foreground" : "border-slate-200 text-slate-600 dark:border-border dark:text-muted-foreground"}`}>{value.privacy[field.key] === option && <Check className="mr-1 inline size-4"/>}{option}</button>)}</div></fieldset>)}{isPrivate && value.privacy.occupants && value.privacy.occupants !== "Nobody else" && <div><p className="mb-2 font-semibold">Approximately how many other occupants?</p><div className="flex items-center gap-3"><button type="button" className="rounded-full border px-3 py-2" onClick={() => changePrivacy("otherOccupants", Math.max(0, value.privacy.otherOccupants - 1))}>−</button><span>{value.privacy.otherOccupants}</span><button type="button" className="rounded-full border px-3 py-2" onClick={() => changePrivacy("otherOccupants", Math.min(30, value.privacy.otherOccupants + 1))}>+</button></div></div>}</div>}
          {popup === "amenities" && <div className="space-y-3"><label className="block text-sm font-semibold">Find an official amenity<input value={amenitySearch} onChange={e=>setAmenitySearch(e.target.value)} className="mt-2 w-full rounded-xl border p-3"/></label>{meta?<div className="grid gap-2 sm:grid-cols-2">{meta.amenities.filter(a=>a.name.toLowerCase().includes(amenitySearch.toLowerCase())).map(a=>{const selected=value.amenities.selected.some(n=>matching(meta.amenities,n)?.id===a.id);return <button key={a.id} type="button" aria-pressed={selected} onClick={()=>change({amenities:{...value.amenities,selected:selected?value.amenities.selected.filter(n=>matching(meta.amenities,n)?.id!==a.id):[...value.amenities.selected,a.name]}})} className={"rounded-xl border p-3 text-left text-sm "+(selected?"border-[#ECAE40] bg-[#FFF8E8] dark:bg-[#302719]":"")}>{selected?"✓ ":""}{a.name}</button>;})}</div>:<p>Loading official amenities…</p>}</div>}
        </div>
        <div className="border-t border-slate-200 p-4 text-right dark:border-border"><button type="button" onClick={() => setPopup(null)} className="pv-primary-button px-6 py-3 text-sm font-semibold dark:focus-visible:ring-2 dark:focus-visible:ring-ring">Done</button></div>
      </div>
    </div>}
  </div>;
}
