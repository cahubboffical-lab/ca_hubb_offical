"use client";
import { Bath, BedDouble, CalendarDays, CheckCircle2, Clock3, House, MapPin, Moon, ShieldCheck, Star, Users, Wifi, } from "lucide-react";
import GuestPhotoGallery from "./GuestPhotoGallery";
const rentalPlans = [
    { id: "nightly", title: "Nightly stay", unit: "night" },
    { id: "day24", title: "24-hour stay", unit: "24 hours" },
    { id: "weekly", title: "Weekly stay", unit: "week" },
    { id: "monthly", title: "Monthly stay", unit: "month" },
];
function money(value) {
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0
        ? `PKR ${amount.toLocaleString("en-PK")}`
        : "Price not set";
}
export default function PremiumGuestPreview({ city, area, roomsGuests, amenities, titleDescription, pricingAvailability, onEdit, }) {
    const selectedPlans = rentalPlans.filter((plan) => pricingAvailability.plans[plan.id]);
    const primaryPlan = selectedPlans.find((plan) => plan.id === "nightly") ??
        selectedPlans[0];
    const allAmenities = Array.from(new Set([
        ...amenities.selected,
        ...amenities.custom,
    ]));
    const guestCapacity = roomsGuests.adults + roomsGuests.children;
    const houseRules = [
        {
            label: "Smoking",
            allowed: pricingAvailability.rules.smoking,
        },
        {
            label: "Parties",
            allowed: pricingAvailability.rules.parties,
        },
        {
            label: "Pets",
            allowed: pricingAvailability.rules.pets,
        },
        {
            label: "Children",
            allowed: pricingAvailability.rules.children,
        },
    ];
    return (<article className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-border dark:bg-card">
      {/* 1. Actual uploaded property photos */}
      <div className="p-4 sm:p-6">
        <GuestPhotoGallery onAddPhotos={() => onEdit(3)}/>
      </div>

      <div className="space-y-8 p-5 pt-1 sm:p-8 sm:pt-2">
        {/* 2. Title and location */}
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#ECAE40] dark:text-[#F1CC79]">
            CA HUBB Short Stays
          </p>

          <h2 className="text-2xl font-bold leading-tight text-[#09243E] sm:text-3xl dark:text-foreground">
            {titleDescription.title || "Your Property Title"}
          </h2>

          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-muted-foreground">
            <MapPin size={17}/>
            <span>
              {[area, city].filter(Boolean).join(", ") ||
            "Location not selected"}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1 text-sm text-gray-600 dark:text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Users size={17}/>
              {guestCapacity} guests
            </span>
            <span className="flex items-center gap-1.5">
              <BedDouble size={17}/>
              {roomsGuests.bedrooms} bedrooms
            </span>
            <span className="flex items-center gap-1.5">
              <House size={17}/>
              {roomsGuests.beds} beds
            </span>
            <span className="flex items-center gap-1.5">
              <Bath size={17}/>
              {roomsGuests.bathrooms} bathrooms
            </span>
          </div>
        </header>

        {/* 3. Main price and rental options */}
        <section className="rounded-2xl border border-[#E6D9BA] bg-[#FFFCF6] p-5 sm:p-6 dark:bg-[#302719]">
          <p className="text-sm text-gray-500 dark:text-muted-foreground">
            Starting price
          </p>

          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-bold text-[#09243E] sm:text-4xl dark:text-foreground">
              {primaryPlan
            ? money(pricingAvailability.prices[primaryPlan.id])
            : "Price not set"}
            </span>

            {primaryPlan && (<span className="text-sm text-gray-500 dark:text-muted-foreground">
                / {primaryPlan.unit}
              </span>)}
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {selectedPlans.map((plan) => (<div key={plan.id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-border dark:bg-card">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-muted-foreground">
                  {plan.id === "nightly" ? (<Moon size={16}/>) : plan.id === "day24" ? (<Clock3 size={16}/>) : (<CalendarDays size={16}/>)}
                  {plan.title}
                </div>
                <span className="text-sm font-semibold text-[#09243E] dark:text-foreground">
                  {money(pricingAvailability.prices[plan.id])}
                </span>
              </div>))}
          </div>

          <p className="mt-4 text-xs text-gray-500 dark:text-muted-foreground">
            Preview prices only. Exact booking totals, fees and
            availability will be calculated during reservation.
          </p>
        </section>

        {/* 4. Rating information */}
        <section className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-6 dark:border-border">
          <div className="flex items-center gap-2">
            <Star size={19} className="text-[#ECAE40] dark:text-[#F1CC79]"/>
            <div>
              <p className="font-semibold text-[#09243E] dark:text-foreground">
                New listing
              </p>
              <p className="text-sm text-gray-500 dark:text-muted-foreground">
                No guest reviews yet
              </p>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-800 dark:bg-[#163427] dark:text-[#86EFAC]">
            Guest review preview
          </span>
        </section>

        {/* 5. Description */}
        <section className="space-y-3">
          <h3 className="text-xl font-bold text-[#09243E] dark:text-foreground">
            About this property
          </h3>

          <p className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base dark:text-muted-foreground">
            {titleDescription.description ||
            "Property description has not been added."}
          </p>

          {titleDescription.highlights.length > 0 && (<div className="flex flex-wrap gap-2 pt-2">
              {titleDescription.highlights.map((highlight) => (<span key={highlight} className="rounded-full bg-gray-100 px-3 py-2 text-xs font-medium text-[#09243E] dark:bg-muted dark:text-foreground">
                  {highlight}
                </span>))}
            </div>)}
        </section>

        {/* 6. Amenities */}
        <section className="space-y-4 border-t border-gray-100 pt-7 dark:border-border">
          <h3 className="text-xl font-bold text-[#09243E] dark:text-foreground">
            What this place offers
          </h3>

          {allAmenities.length ? (<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {allAmenities.map((name) => (<div key={name} className="flex items-center gap-3 text-sm text-gray-700 dark:text-muted-foreground">
                  {name === "Wi-Fi" ? (<Wifi size={19} className="text-[#ECAE40] dark:text-[#F1CC79]"/>) : (<CheckCircle2 size={19} className="text-[#ECAE40] dark:text-[#F1CC79]"/>)}
                  {name}
                </div>))}
            </div>) : (<p className="text-sm text-gray-500 dark:text-muted-foreground">
              No amenities selected.
            </p>)}
        </section>

        {/* 7. Booking information */}
        <section className="space-y-4 border-t border-gray-100 pt-7 dark:border-border">
          <h3 className="text-xl font-bold text-[#09243E] dark:text-foreground">
            Booking information
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-card">
              <p className="text-xs text-gray-500 dark:text-muted-foreground">
                Check-in
              </p>
              <p className="mt-1 font-semibold text-[#09243E] dark:text-foreground">
                {pricingAvailability.checkIn}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 dark:bg-card">
              <p className="text-xs text-gray-500 dark:text-muted-foreground">
                Check-out
              </p>
              <p className="mt-1 font-semibold text-[#09243E] dark:text-foreground">
                {pricingAvailability.checkOut}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-[#09243E] dark:bg-muted dark:text-foreground">
              {pricingAvailability.bookingMode === "instant"
            ? "Instant Booking"
            : "Request to Book"}
            </span>

            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-[#09243E] dark:bg-muted dark:text-foreground">
              Minimum {pricingAvailability.minNights} night(s)
            </span>

            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium capitalize text-[#09243E] dark:bg-muted dark:text-foreground">
              {pricingAvailability.cancellation} cancellation
            </span>
          </div>
        </section>

        {/* 8. House rules */}
        <section className="space-y-4 border-t border-gray-100 pt-7 dark:border-border">
          <h3 className="text-xl font-bold text-[#09243E] dark:text-foreground">
            House rules
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {houseRules.map((rule) => (<div key={rule.label} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-600 dark:text-muted-foreground">
                  {rule.label}
                </span>
                <span className={rule.allowed
                ? "font-medium text-green-700 dark:text-[#86EFAC]"
                : "font-medium text-gray-500 dark:text-muted-foreground"}>
                  {rule.allowed ? "Allowed" : "Not allowed"}
                </span>
              </div>))}
          </div>
        </section>

        {/* 9. Privacy and preview notice */}
        <div className="rounded-xl bg-[#F4F7FA] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck size={21} className="mt-0.5 shrink-0 text-[#09243E] dark:text-foreground"/>
            <div>
              <p className="text-sm font-semibold text-[#09243E] dark:text-foreground">
                This is a guest-facing preview
              </p>
              <p className="mt-1 text-xs leading-6 text-gray-600 dark:text-muted-foreground">
                Your exact property address is hidden.
                A real booking button will be added to the
                public property details page after the
                reservation demo is built.
              </p>
            </div>
          </div>
        </div>

        <button type="button" onClick={() => onEdit(3)} className="w-full rounded-xl border border-gray-200 px-5 py-3 font-semibold text-[#09243E] hover:bg-gray-50 dark:border-border dark:text-foreground dark:hover:bg-card">
          Edit Property Photos
        </button>
      </div>
    </article>);
}
