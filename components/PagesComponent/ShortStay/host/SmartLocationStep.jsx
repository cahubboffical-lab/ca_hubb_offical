"use client";
import LocationPicker from "@/components/PagesComponent/ShortStay/shared/LocationPicker";
import { CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
export const emptySmartLocation = {
    city: "",
    area: "",
    address: "",
    unit: "",
    coordinates: null,
};
export function restoreSmartLocation(value) {
    if (!value || typeof value !== "object") {
        return { ...emptySmartLocation };
    }
    const data = value;
    const point = data.coordinates;
    let coordinates = null;
    if (point && typeof point === "object") {
        const p = point;
        if (typeof p.lat === "number" &&
            typeof p.lng === "number" &&
            Number.isFinite(p.lat) &&
            Number.isFinite(p.lng) &&
            p.lat >= -90 &&
            p.lat <= 90 &&
            p.lng >= -180 &&
            p.lng <= 180) {
            coordinates = { lat: p.lat, lng: p.lng };
        }
    }
    return {
        city: typeof data.city === "string" ? data.city : "",
        area: typeof data.area === "string" ? data.area : "",
        address: typeof data.address === "string" ? data.address : "",
        unit: typeof data.unit === "string" ? data.unit : "",
        coordinates,
    };
}
const inputStyle = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-[#09243E] outline-none focus:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground";
export default function SmartLocationStep({ value, onChange }) {
    function update(patch) {
        onChange({ ...value, ...patch });
    }
    const hasRequiredDetails = value.city.trim().length >= 2 &&
        value.area.trim().length >= 2 &&
        value.address.trim().length >= 5;
    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#09243E] md:text-3xl dark:text-foreground">
          Where is your place located?
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">
          Find your accommodation on Google Maps or enter the
          address manually. You can edit any automatically filled detail.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div className="mb-4 flex items-center gap-2">
          <MapPin className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/>
          <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">
            Find your location
          </h2>
        </div>

        <LocationPicker position={value.coordinates} onChange={(coordinates) => {
            update({
                coordinates,
                address: "",
                city: "",
                area: "",
            });
        }} onAddressChange={(address, city, area) => {
            onChange({
                ...value,
                address,
                city,
                area,
            });
        }}/>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div>
          <h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">
            Confirm your property address
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Google may not identify your house or unit number.
            Please check the address before continuing.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
            Country
            <input readOnly value="Pakistan" className={`${inputStyle} bg-slate-50 dark:bg-card`}/>
          </label>

          <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
            City *
            <input value={value.city} maxLength={80} onChange={(event) => update({ city: event.target.value })} placeholder="Lahore, Islamabad, Karachi..." className={inputStyle}/>
          </label>

          <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
            Area / housing society *
            <input value={value.area} maxLength={100} onChange={(event) => update({ area: event.target.value })} placeholder="DHA Phase 6, Bahria Town..." className={inputStyle}/>
          </label>

          <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
            Floor / apartment / unit
            <input value={value.unit} maxLength={100} onChange={(event) => update({ unit: event.target.value })} placeholder="Flat 501, 5th floor..." className={inputStyle}/>
          </label>
        </div>

        <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">
          Complete street address *
          <textarea rows={3} value={value.address} maxLength={300} onChange={(event) => update({ address: event.target.value })} placeholder="House number, street, block, building..." className={inputStyle}/>
        </label>

        {value.coordinates && (<div className="rounded-xl bg-[#FFF8E8] p-3 text-xs text-[#09243E] dark:bg-[#302719] dark:text-foreground">
            <p className="font-semibold">Selected map coordinates</p>
            <p className="mt-1">
              {value.coordinates.lat.toFixed(6)},
              {" "}
              {value.coordinates.lng.toFixed(6)}
            </p>
          </div>)}

        <div role="status" className={`flex items-center gap-2 rounded-xl p-3 text-sm ${hasRequiredDetails
            ? "bg-green-50 text-green-800 dark:bg-[#163427] dark:text-[#86EFAC]"
            : "bg-amber-50 text-amber-800 dark:bg-[#302719] dark:text-[#F1CC79]"}`}>
          <CheckCircle2 className="size-4 shrink-0"/>
          {hasRequiredDetails
            ? "Required address fields completed. Your details are saved automatically."
            : "Enter city, area and street address. Map selection is recommended."}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-border dark:bg-background dark:text-foreground">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
        <div>
          <p className="text-sm font-bold text-[#09243E] dark:text-foreground">
            Your exact address must stay private
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-muted-foreground">
            The future guest listing should display only an approximate
            area. Precise address access will be controlled by the
            booking system and Firebase security rules.
          </p>
        </div>
      </section>
    </div>);
}
