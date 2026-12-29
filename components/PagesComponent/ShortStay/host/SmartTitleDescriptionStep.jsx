"use client";
import { useState } from "react";
import { Check, Eye, Pencil, RotateCcw, Sparkles, X } from "lucide-react";
export const emptySmartListingCopy = { title: "", description: "", highlights: [] };
export function restoreSmartListingCopy(value) {
    if (!value || typeof value !== "object")
        return { ...emptySmartListingCopy, highlights: [] };
    const data = value;
    return {
        title: typeof data.title === "string" ? data.title.slice(0, 80) : "",
        description: typeof data.description === "string" ? data.description.slice(0, 1500) : "",
        highlights: Array.isArray(data.highlights)
            ? data.highlights.filter((v) => typeof v === "string").slice(0, 12)
            : [],
    };
}
const labels = {
    house: "house", villa: "villa", hotel: "hotel", apartment: "apartment", guesthouse: "guesthouse", farmhouse: "farmhouse",
    cottage: "cottage", other: "home", "house-room": "private room in a house",
    "apartment-room": "private room in an apartment", "guesthouse-room": "guesthouse room",
    "farmhouse-room": "farmhouse room", "other-room": "private room",
    "hostel-dorm": "hostel dorm bed", "hostel-building": "hostel accommodation",
    "hostel-other": "shared hostel accommodation",
};
const highlightOptions = [
    "Wi-Fi", "Air Conditioning", "Hot Water", "Electricity Backup", "Free Parking",
    "Kitchen", "Workspace", "Elevator", "Balcony", "Garden", "First Aid Kit",
    "Fire Extinguisher", "Private entrance", "Private bathroom", "Self check-in",
];
export function suggestedListingCopy(type, category, location, details) {
    const kind = labels[category] ?? (type === "entire" ? "home" : type === "private" ? "private room" : "shared accommodation");
    const place = [location.area.trim(), location.city.trim()].filter(Boolean).join(", ");
    const bedroomCount = type === "private" ? 1 : Math.max(0, Math.trunc(details.rooms.bedrooms));
    const bedCount = Math.max(1, Math.trunc(details.rooms.beds));
    const guests = Math.max(1, Math.trunc(details.rooms.adults + details.rooms.children));
    const titleStart = type === "entire" && bedroomCount > 0
        ? `${bedroomCount}-Bedroom ${kind}`
        : kind.charAt(0).toUpperCase() + kind.slice(1);
    const title = `${titleStart}${place ? ` in ${place}` : ""}`.slice(0, 80);
    const unit = type === "entire" ? "the whole accommodation" : type === "private" ? "a private room" : "shared hostel accommodation";
    const intro = `Stay in ${unit}${place ? ` in ${place}` : ""}. This ${kind} has space for up to ${guests} guests and provides ${bedCount} ${bedCount === 1 ? "bed" : "beds"}${type === "entire" ? ` across ${bedroomCount} ${bedroomCount === 1 ? "bedroom" : "bedrooms"}` : ""}.`;
    const usable = [...new Set(details.amenities.selected)].slice(0, 7);
    const amenities = usable.length ? `Available amenities include ${usable.join(", ")}.` : "Check the listing facilities and photos for more information about the space.";
    const privacy = type === "private" || type === "hostel"
        ? [details.privacy.bathroom && `Bathroom: ${details.privacy.bathroom.toLowerCase()}.`, details.privacy.entrance && `Entrance: ${details.privacy.entrance.toLowerCase()}.`].filter(Boolean).join(" ")
        : "";
    return { title, description: `${intro} ${amenities}${privacy ? ` ${privacy}` : ""}`.slice(0, 1500), highlights: usable.slice(0, 6) };
}
export default function SmartTitleDescriptionStep({ type, category, location, rooms, value, onChange }) {
    const [preview, setPreview] = useState(false);
    const [confirmReplace, setConfirmReplace] = useState(false);
    const [custom, setCustom] = useState("");
    const [notice, setNotice] = useState("");
    const suggestion = suggestedListingCopy(type, category, location, rooms);
    const titleLength = value.title.trim().length;
    const descriptionLength = value.description.trim().length;
    const valid = titleLength >= 10 && titleLength <= 80 && descriptionLength >= 50 && descriptionLength <= 1500;
    function applySuggestion() {
        onChange(suggestion);
        setNotice("Suggestions added. You can edit everything before publishing.");
        setConfirmReplace(false);
        setPreview(false);
    }
    function chooseSuggestion() {
        if (value.title.trim() || value.description.trim() || value.highlights.length)
            setConfirmReplace(true);
        else
            applySuggestion();
    }
    function toggleHighlight(name) {
        onChange({ ...value, highlights: value.highlights.includes(name)
                ? value.highlights.filter(item => item !== name)
                : [...value.highlights, name].slice(0, 12) });
    }
    function addCustomHighlight() {
        const name = custom.trim().slice(0, 60);
        if (!name || value.highlights.length >= 12 || value.highlights.some(v => v.toLowerCase() === name.toLowerCase()))
            return;
        onChange({ ...value, highlights: [...value.highlights, name] });
        setCustom("");
    }
    return <div className="space-y-6">
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Step 6 · Listing introduction</p>
      <h1 className="mt-2 text-2xl font-bold text-[#09243E] md:text-3xl dark:text-foreground">Give your stay a great introduction</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Create accurate suggestions from the information you already entered, then make them your own.</p>
    </div>

    <div className="rounded-2xl border border-[#E2D4B5] bg-[#FFF9EE] p-4 sm:p-5 dark:bg-[#302719]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="flex items-center gap-2 font-bold text-[#09243E] dark:text-foreground"><Sparkles className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/> Smart writing suggestions</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">Uses your property category, city, area, guest capacity, beds and selected amenities.</p></div>
        <button type="button" onClick={chooseSuggestion} className="pv-primary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold dark:focus-visible:ring-2 dark:focus-visible:ring-ring"><RotateCcw className="size-4"/> {value.title || value.description ? "Regenerate text" : "Generate my text"}</button>
      </div>
      <p className="mt-3 text-xs text-slate-600 dark:text-muted-foreground">Rule-based suggestions, not a connected AI service. Please check all details. Existing edits are never replaced without your confirmation.</p>
      {notice && <p role="status" className="mt-3 text-sm font-medium text-[#09243E] dark:text-foreground">{notice}</p>}
    </div>

    <div className="flex gap-2 border-b border-slate-200 pb-4 dark:border-border">
      <button type="button" onClick={() => setPreview(false)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${!preview ? "bg-[#09243E] text-white" : "border border-slate-200 text-[#09243E] dark:border-border dark:text-foreground"}`}><Pencil className="size-4"/> Edit details</button>
      <button type="button" onClick={() => setPreview(true)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${preview ? "bg-[#09243E] text-white" : "border border-slate-200 text-[#09243E] dark:border-border dark:text-foreground"}`}><Eye className="size-4"/> Guest preview</button>
    </div>

    {preview ? <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-border dark:bg-card dark:text-foreground">
      <p className="text-xs font-semibold uppercase text-[#ECAE40] dark:text-[#F1CC79]">Guest-facing text preview</p>
      <h2 className="mt-3 text-xl font-bold text-[#09243E] dark:text-foreground">{value.title.trim() || "Your property title will appear here"}</h2>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-muted-foreground">{value.description.trim() || "Your property description will appear here."}</p>
      <div className="mt-4 flex flex-wrap gap-2">{value.highlights.map(name => <span key={name} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#09243E] dark:border-border dark:bg-background dark:text-foreground">{name}</span>)}</div>
    </section> : <>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div className="flex items-center justify-between gap-3"><label htmlFor="smart-stay-title" className="text-sm font-bold text-[#09243E] dark:text-foreground">Property title *</label><span className="text-xs text-slate-500 dark:text-muted-foreground">{value.title.length}/80</span></div>
        <input id="smart-stay-title" value={value.title} maxLength={80} onChange={e => onChange({ ...value, title: e.target.value })} placeholder="e.g. 2-Bedroom Apartment in DHA Lahore" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm text-[#09243E] outline-none focus:border-[#ECAE40] dark:border-border dark:text-foreground"/>
        <p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">Use 10–80 characters and avoid unsupported claims.</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div className="flex items-center justify-between gap-3"><label htmlFor="smart-stay-description" className="text-sm font-bold text-[#09243E] dark:text-foreground">Describe your space *</label><span className="text-xs text-slate-500 dark:text-muted-foreground">{value.description.length}/1500</span></div>
        <textarea id="smart-stay-description" rows={8} maxLength={1500} value={value.description} onChange={e => onChange({ ...value, description: e.target.value })} placeholder="Describe the property, sleeping arrangements, facilities and guest access..." className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm leading-6 text-[#09243E] outline-none focus:border-[#ECAE40] dark:border-border dark:text-foreground"/>
        <p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">Minimum 50 characters. Details must accurately describe your accommodation.</p>
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <h2 className="font-bold text-[#09243E] dark:text-foreground">Property highlights <span className="text-xs font-normal text-slate-500 dark:text-muted-foreground">(optional, up to 12)</span></h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">Only choose features confirmed to be available. These never change your amenity selections in Step 4.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">{highlightOptions.map(name => {
                const selected = value.highlights.includes(name);
                return <button type="button" key={name} aria-pressed={selected} disabled={!selected && value.highlights.length >= 12} onClick={() => toggleHighlight(name)} className={`flex items-center justify-between rounded-xl border px-3 py-3 text-left text-sm disabled:opacity-40 ${selected ? "border-[#ECAE40] bg-[#FFF8E8] dark:bg-[#302719]" : "border-slate-200 dark:border-border"}`}><span>{name}</span>{selected && <Check className="size-4 text-[#ECAE40] dark:text-[#F1CC79]"/>}</button>;
            })}</div>
        <div className="mt-4 flex flex-wrap gap-2"><input value={custom} maxLength={60} onChange={e => setCustom(e.target.value)} onKeyDown={e => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomHighlight();
                }
            }} placeholder="Add another verified highlight" aria-label="Custom highlight" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-border"/><button type="button" disabled={!custom.trim() || value.highlights.length >= 12} onClick={addCustomHighlight} className="rounded-xl border border-[#09243E] px-4 py-2 text-sm font-semibold text-[#09243E] disabled:opacity-40 dark:text-foreground">Add</button></div>
        {!!value.highlights.length && <div className="mt-3 flex flex-wrap gap-2">{value.highlights.map(name => <button type="button" key={name} onClick={() => toggleHighlight(name)} aria-label={`Remove ${name}`} className="inline-flex items-center gap-1 rounded-full bg-[#FFF8E8] px-3 py-1.5 text-xs font-medium text-[#09243E] dark:bg-[#302719] dark:text-foreground">{name}<X className="size-3"/></button>)}</div>}
      </section>
    </>}

    <div role="status" className={`rounded-xl border p-4 text-sm ${valid ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:bg-[#163427] dark:text-[#86EFAC]" : "border-amber-200 bg-amber-50 text-amber-800 dark:bg-[#302719] dark:text-[#F1CC79]"}`}>
      {valid ? "Your title and description meet the required lengths. Changes are saved automatically." : `Complete your title (10–80 characters) and description (50–1500 characters). ${!value.title.trim() ? "You can generate suggestions above." : ""}`}
    </div>

    {confirmReplace && <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-3" role="presentation" onMouseDown={e => {
                if (e.target === e.currentTarget)
                    setConfirmReplace(false);
            }}>
      <div role="dialog" aria-modal="true" aria-label="Replace existing listing text" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-card dark:text-foreground">
        <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">Replace your existing text?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-muted-foreground">This will overwrite your title, description and selected highlights with new suggestions. You can edit the result afterward.</p>
        <div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => setConfirmReplace(false)} className="rounded-xl border px-4 py-2 text-sm">Keep my text</button><button type="button" onClick={applySuggestion} className="pv-primary-button px-4 py-2 text-sm font-semibold dark:focus-visible:ring-2 dark:focus-visible:ring-ring">Replace text</button></div>
      </div>
    </div>}
  </div>;
}
