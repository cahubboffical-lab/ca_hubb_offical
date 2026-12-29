"use client";
import { useState } from "react";
import { CalendarDays, CalendarRange, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Eye, Moon, } from "lucide-react";
export function defaultPricingAvailability() {
    return {
        plans: {
            hourly: false,
            nightly: true,
            day24: false,
            weekly: false,
            monthly: false,
        },
        prices: {
            hourly: "",
            nightly: "",
            day24: "",
            weekly: "",
            monthly: "",
        },
        blockedDates: [],
        bookingMode: "request",
        minNights: 1,
        advanceMonths: 6,
        allowSameDay: true,
        allowFuture: true,
        preparationMinutes: 30,
        checkIn: "14:00",
        checkOut: "11:00",
        cancellation: "moderate",
        rules: {
            smoking: false,
            parties: false,
            pets: false,
            children: true,
        },
    };
}
const planOptions = [
    { id: "hourly", title: "Flexible Hourly Stay", description: "Price per hour; duration limits set by CA HUBB", icon: Clock3 },
    {
        id: "nightly",
        title: "Nightly Stay",
        description: "Price per night",
        icon: Moon,
    },
    {
        id: "day24",
        title: "24-Hour Stay",
        description: "24 hours from check-in",
        icon: Clock3,
    },
    {
        id: "weekly",
        title: "Weekly Stay",
        description: "7-night package",
        icon: CalendarDays,
    },
    {
        id: "monthly",
        title: "Monthly Stay",
        description: "30-night package",
        icon: CalendarRange,
    },
];
export function validPricingAvailability(data) {
    const selected = planOptions.filter((plan) => data.plans[plan.id]);
    return (selected.length > 0 &&
        selected.every((plan) => {
            const raw = data.prices[plan.id].trim();
            const price = Number(raw);
            return raw !== "" && Number.isFinite(price) && price > 0;
        }) &&
        Number.isInteger(data.advanceMonths) &&
        data.advanceMonths >= 1 &&
        Number.isInteger(data.preparationMinutes ?? 30) &&
        (data.preparationMinutes ?? 30) >= 30 && (data.preparationMinutes ?? 30) <= 10080);
}
function localDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}
export default function PricingAvailability({ value, onChange, supportedPlans, }) {
    const [displayMonth, setDisplayMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const [summaryOpen, setSummaryOpen] = useState(true);
    const today = localDateKey(new Date());
    const selectedPlans = planOptions.filter((plan) => value.plans[plan.id]);
    function update(key, next) {
        onChange({ ...value, [key]: next });
    }
    function changeMonth(amount) {
        setDisplayMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
    }
    function toggleBlocked(date) {
        if (date < today || !value.blockedDates.includes(date))
            return;
        update("blockedDates", value.blockedDates.includes(date)
            ? value.blockedDates.filter((item) => item !== date)
            : [...value.blockedDates, date].sort());
    }
    const year = displayMonth.getFullYear();
    const month = displayMonth.getMonth();
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysCount = new Date(year, month + 1, 0).getDate();
    const days = [
        ...Array.from({ length: firstDay }, () => null),
        ...Array.from({ length: daysCount }, (_, i) => i + 1),
    ];
    while (days.length % 7 !== 0)
        days.push(null);
    const currency = (raw) => Number(raw || 0).toLocaleString("en-PK");
    return (<div className="space-y-9">
      <header>
        <h2 className="text-2xl font-bold text-[#09243E] dark:text-foreground">
          Set your pricing & availability
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
          Choose rental options, set prices and decide
          when guests can book your property.
        </p>
      </header>

      {/* Rental plans */}
      <section id="stay-plans" className="space-y-4">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Rental plans
        </h3>

        <p className="text-sm text-gray-500 dark:text-muted-foreground">
          Choose one or more options.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {planOptions.map(({ id, title, description, icon: Icon }) => {
            const selected = value.plans[id];
            const supported=supportedPlans?.includes(id==="day24"?"24h":id);
            return (<button key={id} type="button" aria-pressed={selected} disabled={!selected&&!supported} onClick={() => update("plans", {
                    ...value.plans,
                    [id]: !selected,
                })} className={`min-h-32 rounded-xl border-2 p-4 text-left transition ${selected
                    ? "border-[#ECAE40] bg-[#FFF8E8] dark:bg-[#302719]"
                    : "border-gray-200 hover:border-[#ECAE40] dark:border-border"}`}>
                <div className="mb-4 flex items-center justify-between">
                  <Icon size={24} className="text-[#09243E] dark:text-foreground"/>

                  {selected && (<CheckCircle2 size={20} className="text-[#ECAE40] dark:text-[#F1CC79]"/>)}
                </div>

                <p className="font-semibold text-[#09243E] dark:text-foreground">
                  {title}
                </p>

                <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                  {supported?description:"Not currently supported"}
                </p>
              </button>);
        })}
        </div>
      </section>

      {/* Prices */}
      <section className="space-y-4 border-t pt-7">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Set your prices
        </h3>

        {selectedPlans.length === 0 ? (<p className="text-sm text-amber-700 dark:text-[#F1CC79]">
            Select at least one rental plan.
          </p>) : (selectedPlans.map((plan) => (<div key={plan.id}>
              <label htmlFor={`price-${plan.id}`} className="mb-2 block text-sm font-semibold text-[#09243E] dark:text-foreground">
                {plan.title} *
              </label>

              <div className="flex overflow-hidden rounded-xl border border-gray-300 focus-within:border-[#ECAE40] dark:border-border">
                <span className="flex items-center bg-gray-50 px-4 text-sm font-semibold text-[#09243E] dark:bg-background dark:text-foreground">
                  PKR
                </span>

                <input id={`price-${plan.id}`} type="text" inputMode="numeric" autoComplete="off" pattern="[0-9]*" value={value.prices[plan.id]} onChange={(event) => update("prices", {
                ...value.prices,
                [plan.id]: event.target.value.replace(/\D/g, "").slice(0, 10),
            })} placeholder="e.g. 12000" className="min-w-0 flex-1 px-4 py-3 outline-none"/>
              </div>

              <p className="mt-1 text-xs text-gray-500 dark:text-muted-foreground">
                {plan.description}
              </p>
            </div>)))}
      </section>

      {/* Calendar */}
      <section className="space-y-4 border-t pt-7">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Availability calendar
        </h3>

        <p className="text-sm text-gray-500 dark:text-muted-foreground">
          Tap a date to block it. Tap again to make it available.
        </p>

        <div className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-md sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
          <div className="mb-5 flex items-center justify-between rounded-xl bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 px-3 py-3 text-white shadow-sm">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month" className="rounded-lg border border-white/50 bg-white/15 p-2 text-white hover:bg-white/25">
              <ChevronLeft size={19}/>
            </button>

            <h4 className="font-bold text-white">
              {displayMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
        })}
            </h4>

            <button type="button" onClick={() => changeMonth(1)} aria-label="Next month" className="rounded-lg border border-white/50 bg-white/15 p-2 text-white hover:bg-white/25">
              <ChevronRight size={19}/>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (<div key={name} className="py-2 text-center text-xs font-semibold text-slate-500 dark:text-muted-foreground">
                  {name}
                </div>))}

            {days.map((day, index) => {
            if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square" aria-hidden="true"/>;
            }
            const date = localDateKey(new Date(year, month, day));
            const blocked = value.blockedDates.includes(date);
            const past = date < today;
            return (<button type="button" key={date} disabled={!blocked} aria-label={`${date}, ${blocked ? "blocked" : "available"}`} aria-pressed={blocked} onClick={() => toggleBlocked(date)} className={`aspect-square w-full rounded-xl border text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECAE40] ${past
                    ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-border dark:bg-card"
                    : blocked
                        ? "border-amber-500 bg-amber-200 font-bold text-amber-950 line-through shadow-sm"
                        : date === today
                            ? "border-[#09243E] bg-[#09243E] font-bold text-white shadow-md ring-2 ring-[#09243E] ring-offset-1"
                            : new Date(year, month, day).getDay() === 0 ||
                                new Date(year, month, day).getDay() === 6
                                ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-[#3B2026] dark:text-[#FCA5A5]"
                                : "border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100 dark:bg-[#163427] dark:hover:bg-[#163427]"}`}>
                  {day}
                </button>);
        })}
          </div>

          <div className="mt-4 flex justify-center">
            <button type="button" onClick={() => setDisplayMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#09243E] hover:border-[#ECAE40] dark:border-border dark:text-foreground">Jump to current month</button>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-600 dark:text-muted-foreground">
            <span className="flex items-center gap-2"><span className="size-3 rounded bg-[#09243E]"/>Today</span>
            <span className="flex items-center gap-2"><span className="size-3 rounded border border-emerald-300 bg-emerald-100 dark:bg-[#163427]"/>Available</span>
            <span className="flex items-center gap-2"><span className="size-3 rounded border border-amber-500 bg-amber-200"/>Blocked</span><span className="flex items-center gap-2"><span className="size-3 rounded border border-rose-200 bg-rose-100"/>Weekend</span>
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-muted-foreground">
          {value.blockedDates.length} manually blocked dates.
          New blocks are unavailable in this listing API; existing blocks can be removed. Full 24-hour
          stays will require time-based booking conflict checks.
        </p>
      </section>

      {/* Booking */}
      <section className="space-y-5 border-t pt-7">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Booking preferences
        </h3>

        <div id="stay-booking-mode" className="space-y-3">
          <p className="text-sm font-semibold text-[#09243E] dark:text-foreground">
            Booking confirmation
          </p>

          {[
            {
                id: "request",
                title: "Request to Book",
                description: "Owner approves each booking.",
            },
            {
                id: "instant",
                title: "Instant Booking",
                description: "Not available with the current listing API.",
            },
        ].map((option) => (<label key={option.id} className="flex cursor-pointer gap-3 rounded-xl border p-4">
              <input type="radio" name="bookingMode" checked={value.bookingMode === option.id} disabled={option.id==="instant"} onChange={() => update("bookingMode", option.id)} className="accent-[#ECAE40]"/>

              <span>
                <span className="block font-medium text-[#09243E] dark:text-foreground">
                  {option.title}
                </span>
                <span className="text-sm text-gray-500 dark:text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-slate-50 p-3 text-sm text-slate-600 dark:bg-background dark:text-muted-foreground">
            Minimum and maximum booking durations are managed by CA HUBB. You control rates and availability.
          </div>
          <div>
            <label htmlFor="advance-months" className="mb-2 block text-sm font-medium">
              Booking window
            </label>
            <select id="advance-months" value={value.advanceMonths} onChange={(e) => update("advanceMonths", Number(e.target.value))} className="w-full rounded-xl border px-4 py-3">
              <option value={1}>1 month</option>
              <option value={3}>3 months</option>
              <option value={6}>6 months</option>
              <option value={12}>12 months</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3 text-sm text-[#09243E] dark:text-foreground">
          <input type="checkbox" disabled checked={value.allowSameDay} onChange={(e) => update("allowSameDay", e.target.checked)} className="accent-[#ECAE40]"/>
          Allow same-day booking requests (required by current API)
        </label>
        <label className="flex items-center gap-3 text-sm text-[#09243E] dark:text-foreground"><input type="checkbox" disabled checked={value.allowFuture !== false} onChange={e => update("allowFuture", e.target.checked)} className="accent-[#ECAE40]"/>Allow future bookings (required by current API)</label>
        <label className="block text-sm font-medium">Preparation gap (minutes)<input type="number" min={30} max={10080} step={1} value={value.preparationMinutes ?? 30} onChange={e => update("preparationMinutes", Number(e.target.value))} className="mt-2 w-full rounded-xl border px-4 py-3"/><span className="block text-xs text-slate-500 dark:text-muted-foreground">At least 30 minutes between separate bookings.</span></label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="check-in" className="mb-2 block text-sm font-medium">
              Check-in time
            </label>
            <select id="check-in" value={value.checkIn} onChange={(e) => update("checkIn", e.target.value)} className="w-full rounded-xl border px-4 py-3">
              <option value="12:00">12:00 PM</option>
              <option value="13:00">1:00 PM</option>
              <option value="14:00">2:00 PM</option>
              <option value="15:00">3:00 PM</option>
              <option value="16:00">4:00 PM</option>
            </select>
          </div>

          <div>
            <label htmlFor="check-out" className="mb-2 block text-sm font-medium">
              Check-out time
            </label>
            <select id="check-out" value={value.checkOut} onChange={(e) => update("checkOut", e.target.value)} className="w-full rounded-xl border px-4 py-3">
              <option value="10:00">10:00 AM</option>
              <option value="11:00">11:00 AM</option>
              <option value="12:00">12:00 PM</option>
              <option value="13:00">1:00 PM</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-muted-foreground">
          For the 24-hour plan, the stay ends 24 hours after
          actual check-in rather than at the standard
          check-out time.
        </p>
      </section>

      {/* Cancellation */}
      <section className="space-y-4 border-t pt-7">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Cancellation policy
        </h3>

        {[
            {
                id: "flexible",
                title: "Flexible",
                text: "Proposed: free cancellation until 24 hours before check-in.",
            },
            {
                id: "moderate",
                title: "Moderate",
                text: "Proposed: free cancellation until 5 days before check-in.",
            },
            {
                id: "strict",
                title: "Strict",
                text: "Proposed: no free cancellation after confirmation.",
            },
        ].map((item) => (<label key={item.id} className="flex cursor-pointer gap-3 rounded-xl border p-4">
            <input type="radio" name="cancellation" checked={value.cancellation === item.id} onChange={() => update("cancellation", item.id)} className="accent-[#ECAE40]"/>

            <span>
              <span className="block font-semibold text-[#09243E] dark:text-foreground">
                {item.title}
              </span>
              <span className="text-sm text-gray-500 dark:text-muted-foreground">
                {item.text}
              </span>
            </span>
          </label>))}

        <p className="text-xs text-gray-500 dark:text-muted-foreground">
          Refund terms are proposed UI rules and must be
          approved before live bookings are enabled.
        </p>
      </section>

      {/* House rules */}
      <section className="space-y-4 border-t pt-7">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          House rules
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { key: "smoking", label: "Smoking allowed" },
            { key: "parties", label: "Parties allowed" },
        ].map((rule) => (<label key={rule.key} className="flex items-center gap-3 rounded-xl border p-4 text-sm text-[#09243E] dark:text-foreground">
              <input type="checkbox" checked={value.rules[rule.key]} onChange={(e) => update("rules", {
                ...value.rules,
                [rule.key]: e.target.checked,
            })} className="accent-[#ECAE40]"/>
              {rule.label}
            </label>))}
        </div>
      </section>

      {/* Summary */}
      <section className="space-y-4 border-t pt-7">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
            Pricing summary
          </h3>

          <button type="button" onClick={() => setSummaryOpen(!summaryOpen)} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-[#09243E] dark:text-foreground">
            <Eye size={16}/>
            {summaryOpen ? "Hide" : "Preview"}
          </button>
        </div>

        {summaryOpen && (<div className="space-y-4 rounded-xl bg-[#F8FAFC] p-5 dark:bg-background dark:text-foreground">
            {selectedPlans.length === 0 ? (<p className="text-sm text-gray-500 dark:text-muted-foreground">
                No rental plan selected.
              </p>) : (selectedPlans.map((plan) => (<div key={plan.id} className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-600 dark:text-muted-foreground">
                    {plan.title}
                  </span>

                  <span className="font-semibold text-[#09243E] dark:text-foreground">
                    PKR {currency(value.prices[plan.id])}
                  </span>
                </div>)))}

            <div className="border-t pt-3 text-sm text-gray-600 dark:text-muted-foreground">
              Booking method:{" "}
              <strong>
                {value.bookingMode === "request"
                ? "Request to Book"
                : "Instant Booking"}
              </strong>
            </div>

            <div className="text-sm text-gray-600 dark:text-muted-foreground">
              Cancellation:{" "}
              <strong className="capitalize">
                {value.cancellation}
              </strong>
            </div>
          </div>)}
      </section>

      {!validPricingAvailability(value) && (<p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-[#302719] dark:text-[#F1CC79]">
          Select at least one rental plan, enter a price
          greater than zero for every selected plan,
          and check your booking window settings.
        </p>)}
    </div>);
}
