"use client";
import { Baby, Bath, BedDouble, DoorOpen, Layers, Minus, PawPrint, Plus, Users, } from "lucide-react";
export function defaultRoomsGuests(propertyType) {
    return {
        adults: 2,
        children: 0,
        infants: 0,
        petsAllowed: false,
        maxPets: 0,
        bedrooms: propertyType === "Studio" ? 0 : 1,
        beds: 1,
        bathrooms: 1,
        furnishing: "",
        floor: "",
    };
}
export const maxBathroomsForBedrooms = (bedrooms) => Math.min(20, 2 * Math.max(1, bedrooms));
export function smartCapacityIssue(data, assignedBeds) {
    if (data.bathrooms > maxBathroomsForBedrooms(data.bedrooms)) {
        return "Reduce the bathroom count to fit the number of bedrooms.";
    }
    if (assignedBeds > data.beds) {
        return "The number of assigned beds cannot exceed the total bed count.";
    }
    return "";
}
export function validRoomsGuests(data, propertyType, spaceType) {
    const minBedrooms = propertyType === "Studio" ||
        spaceType === "Shared Room"
        ? 0
        : 1;
    return (Number.isInteger(data.adults) &&
        data.adults >= 1 &&
        data.adults + data.children <= 30 &&
        Number.isInteger(data.children) &&
        data.children >= 0 &&
        Number.isInteger(data.infants) &&
        data.infants >= 0 &&
        data.infants <= 10 &&
        Number.isInteger(data.bedrooms) &&
        data.bedrooms >= minBedrooms &&
        data.bedrooms <= 20 &&
        Number.isInteger(data.beds) &&
        data.beds >= 1 &&
        data.beds <= 30 &&
        Number.isFinite(data.bathrooms) &&
        data.bathrooms >= 0.5 &&
        data.bathrooms <= 20 &&
        Number.isInteger(data.bathrooms * 2) &&
        (!data.petsAllowed ||
            (Number.isInteger(data.maxPets) &&
                data.maxPets >= 1 &&
                data.maxPets <= 10)) &&
        ["Furnished", "Semi-furnished", "Unfurnished"].includes(data.furnishing));
}
export default function RoomsGuests({ propertyType, spaceType, value, onChange, assignedBeds, wholeWashrooms = false, }) {
    const isStudio = propertyType === "Studio";
    const isRoom = propertyType === "Private Room" ||
        spaceType === "Private Room" ||
        spaceType === "Shared Room";
    const minBedrooms = isStudio || spaceType === "Shared Room" ? 0 : 1;
    const smartLimits = assignedBeds !== undefined;
    const bathroomLimit = smartLimits ? maxBathroomsForBedrooms(value.bedrooms) : 20;
    function update(key, nextValue) {
        const next = { ...value, [key]: nextValue };
        if (smartLimits) {
            if (key === "bedrooms")
                next.bathrooms = Math.min(next.bathrooms, maxBathroomsForBedrooms(next.bedrooms));
        }
        onChange(next);
    }
    function counter(key, title, subtitle, Icon, min, max, increment = 1) {
        const current = value[key];
        return (<div className="flex items-center justify-between gap-3 border-b border-gray-100 py-4 dark:border-border">
        <div className="flex min-w-0 items-center gap-3">
          <Icon size={23} className="shrink-0 text-[#09243E] dark:text-foreground"/>
          <div>
            <p className="font-semibold text-[#09243E] dark:text-foreground">
              {title}
            </p>
            <p className="text-xs text-gray-500 dark:text-muted-foreground">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" aria-label={`Decrease ${title}`} disabled={current <= min} onClick={() => update(key, Math.max(min, current - increment))} className="flex h-9 w-9 items-center justify-center rounded-full border disabled:opacity-30">
            <Minus size={17}/>
          </button>

          <span className="w-8 text-center font-semibold tabular-nums">
            {current}
          </span>

          <button type="button" aria-label={`Increase ${title}`} disabled={current >= max} onClick={() => update(key, Math.min(max, current + increment))} className="flex h-9 w-9 items-center justify-center rounded-full border disabled:opacity-30">
            <Plus size={17}/>
          </button>
        </div>
      </div>);
    }
    return (<div className="space-y-7">
      <div>
        <h2 className="text-2xl font-semibold text-[#09243E] dark:text-foreground">
          Tell us about your space
        </h2>
        <p className="mt-2 text-gray-500 dark:text-muted-foreground">
          Set your guest capacity and describe the rooms.
        </p>
        <p className="mt-2 text-sm font-medium text-[#ECAE40] dark:text-[#F1CC79]">
          {propertyType} · {spaceType}
        </p>
      </div>

      <section>
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Guest capacity
        </h3>

        {counter("adults", "Adults", "Maximum adults aged 13+", Users, 1, 30 - value.children)}

        {counter("children", "Children", "Maximum children aged 2–12", Baby, 0, 30 - value.adults)}

        {counter("infants", "Infants", "Maximum infants under age 2", Baby, 0, 10)}
      </section>

      <section className="border-t pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PawPrint size={23} className="text-[#09243E] dark:text-foreground"/>
            <div>
              <p className="font-semibold text-[#09243E] dark:text-foreground">
                Are pets allowed?
              </p>
              <p className="text-xs text-gray-500 dark:text-muted-foreground">
                Allow guests to bring pets.
              </p>
            </div>
          </div>

          <button type="button" role="switch" aria-label="Allow pets" aria-checked={value.petsAllowed} onClick={() => onChange({
            ...value,
            petsAllowed: !value.petsAllowed,
            maxPets: !value.petsAllowed ? 1 : 0,
        })} className={`relative h-7 w-12 rounded-full ${value.petsAllowed
            ? "bg-[#ECAE40]"
            : "bg-gray-300"}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow dark:bg-card ${value.petsAllowed ? "left-6" : "left-1"}`}/>
          </button>
        </div>

        {value.petsAllowed &&
            counter("maxPets", "Maximum pets", "Maximum number allowed per booking", PawPrint, 1, 10)}
      </section>

      <section className="border-t pt-5">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Rooms and beds
        </h3>

        {counter("bedrooms", "Bedrooms", isStudio
            ? "Studios can have zero separate bedrooms."
            : "Separate bedrooms included.", DoorOpen, minBedrooms, isRoom ? 1 : 20)}

        {counter("beds", "Beds", "Beds available for guests", BedDouble, Math.max(1, assignedBeds ?? 0), 30)}

        {counter("bathrooms", wholeWashrooms ? "Washrooms" : "Bathrooms", wholeWashrooms ? `Up to ${bathroomLimit} washrooms for this space.` : smartLimits ? `Up to ${bathroomLimit} for this space. Use 0.5 for a half bathroom.` : "Use 0.5 for a half bathroom", Bath, wholeWashrooms ? 1 : 0.5, bathroomLimit, wholeWashrooms ? 1 : 0.5)}
      </section>

      <section className="space-y-4 border-t pt-5">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Additional property details
        </h3>

        <div>
          <label htmlFor="furnishing" className="mb-2 block font-medium text-[#09243E] dark:text-foreground">
            Furnishing *
          </label>

          <select id="furnishing" value={value.furnishing} onChange={(event) => update("furnishing", event.target.value)} className="w-full rounded-xl border bg-white px-4 py-3 dark:bg-card">
            <option value="">Select furnishing</option>
            <option>Furnished</option>
            <option>Semi-furnished</option>
            <option>Unfurnished</option>
          </select>
        </div>

        {(propertyType === "Apartment" ||
            propertyType === "Studio" ||
            propertyType === "Private Room" ||
            propertyType === "Guest House" ||
            spaceType === "Separate Portion") && (<div>
            <label htmlFor="property-floor" className="mb-2 flex items-center gap-2 font-medium text-[#09243E] dark:text-foreground">
              <Layers size={18}/>
              Floor (optional)
            </label>

            <input id="property-floor" value={value.floor} onChange={(event) => update("floor", event.target.value)} placeholder="e.g. Ground floor, 2nd floor" className="w-full rounded-xl border px-4 py-3"/>
          </div>)}
      </section>

      <div className="rounded-xl bg-[#FFF8E8] p-4 text-[#09243E] dark:bg-[#302719] dark:text-foreground">
        <p className="font-semibold">
          Maximum guest capacity
        </p>
        <p className="mt-1 text-sm">
          {value.adults + value.children} adults and children,
          plus {value.infants} infants.
        </p>
        <p className="mt-1 text-sm">
          Pets: {value.petsAllowed
            ? `Up to ${value.maxPets}`
            : "Not allowed"}
        </p>
      </div>
    </div>);
}
