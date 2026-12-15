"use client";
import PremiumGuestPreview from "./PremiumGuestPreview";
import { useState } from "react";
import { CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Eye, Pencil, ShieldCheck, } from "lucide-react";
import { validTitleDescription } from "./TitleDescription";
import { validPricingAvailability } from "./PricingAvailability";
export default function ReviewSubmit({ propertyType, spaceType, city, area, roomsGuests, amenities, nearbyPlaces, titleDescription, pricingAvailability, photoCount, locationValid, propertyValid, onEdit, onSubmit, submitting, submitError, }) {
    const [mode, setMode] = useState("review");
    const [expanded, setExpanded] = useState(1);
    const [confirmed, setConfirmed] = useState(false);
    const roomData = roomsGuests;
    const amenityData = amenities;
    const amenityNames = [
        ...(amenityData?.selected ?? []),
        ...(amenityData?.custom ?? []),
    ];
    const plans = [
        { id: "nightly", label: "Nightly" },
        { id: "day24", label: "24-hour" },
        { id: "weekly", label: "Weekly" },
        { id: "monthly", label: "Monthly" },
    ].filter((plan) => pricingAvailability.plans[plan.id]);
    const sections = [
        {
            step: 1,
            title: "Property Details",
            summary: `${propertyType} Ã‚Â· ${spaceType}`,
            complete: propertyValid,
        },
        {
            step: 2,
            title: "Location & Nearby Places",
            summary: [area, city].filter(Boolean).join(", "),
            complete: locationValid,
        },
        {
            step: 3,
            title: "Photos & Amenities",
            summary: `${amenityNames.length} amenities Ã‚Â· ${photoCount} photos`,
            complete: photoCount > 0,
        },
        {
            step: 4,
            title: "Title & Description",
            summary: titleDescription.title,
            complete: validTitleDescription(titleDescription),
        },
        {
            step: 5,
            title: "Pricing & Availability",
            summary: `${plans.length} rental plans`,
            complete: validPricingAvailability(pricingAvailability),
        },
    ];
    const completeCount = sections.filter((section) => section.complete).length;
    function money(value) {
        const number = Number(value);
        return Number.isFinite(number)
            ? `PKR ${number.toLocaleString("en-PK")}`
            : "Not set";
    }
    return (<div className="space-y-7">
      <div>
        <h2 className="text-2xl font-bold text-[#09243E] dark:text-foreground">
          Review your listing
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
          Check the details before submitting your property for approval.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1 dark:bg-muted">
        <button type="button" onClick={() => setMode("review")} className={`rounded-lg px-4 py-3 text-sm font-semibold ${mode === "review"
            ? "bg-white text-[#09243E] shadow dark:bg-card dark:text-foreground"
            : "text-gray-500 dark:text-muted-foreground"}`}>
          Review Details
        </button>

        <button type="button" onClick={() => setMode("preview")} className={`rounded-lg px-4 py-3 text-sm font-semibold ${mode === "preview"
            ? "bg-white text-[#09243E] shadow dark:bg-card dark:text-foreground"
            : "text-gray-500 dark:text-muted-foreground"}`}>
          <Eye size={16} className="mr-2 inline"/>
          Guest Preview
        </button>
      </div>

      {mode === "review" ? (<>
          <div className="rounded-xl border p-5">
            <div className="flex justify-between">
              <h3 className="font-semibold text-[#09243E] dark:text-foreground">
                Listing readiness
              </h3>
              <span className="text-sm text-gray-500 dark:text-muted-foreground">
                {completeCount} of 5 complete
              </span>
            </div>

            <div className="mt-4 h-2 rounded-full bg-gray-100 dark:bg-muted">
              <div className="h-2 rounded-full bg-[#ECAE40]" style={{ width: `${completeCount * 20}%` }}/>
            </div>

            <div className="mt-5 space-y-3">
              {sections.map((section) => (<div key={section.step} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    {section.complete ? (<CheckCircle2 size={17} className="text-green-600"/>) : (<AlertCircle size={17} className="text-amber-600"/>)}
                    {section.title}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-muted-foreground">
                    {section.complete ? "Complete" : "Needs attention"}
                  </span>
                </div>))}
            </div>
          </div>

          {sections.map((section) => (<div key={section.step} className="overflow-hidden rounded-xl border">
              <button type="button" onClick={() => setExpanded(expanded === section.step ? null : section.step)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
                <div>
                  <h3 className="font-semibold text-[#09243E] dark:text-foreground">
                    {section.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                    {section.summary || "Not entered"}
                  </p>
                </div>

                {expanded === section.step ? (<ChevronUp size={19}/>) : (<ChevronDown size={19}/>)}
              </button>

              {expanded === section.step && (<div className="space-y-3 border-t p-4 text-sm">
                  {section.step === 1 && (<>
                      <Detail label="Property" value={propertyType}/>
                      <Detail label="Space" value={spaceType}/>
                      {Object.entries(roomData ?? {}).map(([key, value]) => (<Detail key={key} label={key} value={typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value ?? "")}/>))}
                    </>)}

                  {section.step === 2 && (<>
                      <Detail label="City" value={city}/>
                      <Detail label="Area" value={area}/>
                      <Detail label="Nearby places" value={String(nearbyPlaces.length)}/>
                    </>)}

                  {section.step === 3 && (<>
                      <p className="text-amber-700 dark:text-[#F1CC79]">
                        Property photos are required before publishing.
                      </p>
                      <Detail label="Amenities" value={amenityNames.join(", ") || "None selected"}/>
                    </>)}

                  {section.step === 4 && (<>
                      <Detail label="Title" value={titleDescription.title}/>
                      <p className="whitespace-pre-wrap text-gray-600 dark:text-muted-foreground">
                        {titleDescription.description}
                      </p>
                      <Detail label="Highlights" value={titleDescription.highlights.join(", ") ||
                            "None selected"}/>
                    </>)}

                  {section.step === 5 && (<>
                      {plans.map((plan) => (<Detail key={plan.id} label={plan.label} value={money(pricingAvailability.prices[plan.id])}/>))}
                      <Detail label="Booking method" value={pricingAvailability.bookingMode}/>
                      <Detail label="Cancellation" value={pricingAvailability.cancellation}/>
                      <Detail label="Blocked dates" value={String(pricingAvailability.blockedDates.length)}/>
                    </>)}

                  <button type="button" onClick={() => onEdit(section.step)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#09243E] px-4 py-3 font-medium text-[#09243E] dark:text-foreground">
                    <Pencil size={16}/>
                    Edit {section.title}
                  </button>
                </div>)}
            </div>))}

          <div className="rounded-xl bg-gray-50 p-5 dark:bg-card">
            <div className="flex items-center gap-2 font-semibold text-[#09243E] dark:text-foreground">
              <ShieldCheck size={19}/>
              Privacy & verification
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-muted-foreground">
              Your complete address must remain private.
              Listings require administrative approval before publication.
            </p>
          </div>

          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 accent-[#ECAE40]"/>
            I confirm that my listing information is accurate
            and I am authorized to list this property.
          </label>

          <button type="button" disabled={true || !confirmed ||
                completeCount !== sections.length ||
                submitting} onClick={() => void onSubmit()} className="w-full rounded-xl bg-[#09243E] px-5 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">
            {submitting ? "Saving listing..." : "Submit for Approval — unavailable"}
          </button>

          {submitError && (<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-[#3B2026] dark:text-[#FCA5A5]">
              {submitError}
            </p>)}

          <p className="text-center text-xs text-gray-500 dark:text-muted-foreground">
            Demo only. Your listing will be saved in this browser
            as Pending Approval. No Firebase submission occurs.
          </p>
        </>) : (<PremiumGuestPreview city={city} area={area} roomsGuests={roomsGuests} amenities={amenities} titleDescription={titleDescription} pricingAvailability={pricingAvailability} onEdit={onEdit}/>)}
    </div>);
}
function Detail({ label, value, }) {
    return (<div className="flex items-start justify-between gap-4">
      <span className="text-gray-500 dark:text-muted-foreground">{label}</span>
      <span className="max-w-[65%] break-words text-right font-medium text-[#09243E] dark:text-foreground">
        {value || "Ã¢â‚¬â€"}
      </span>
    </div>);
}
