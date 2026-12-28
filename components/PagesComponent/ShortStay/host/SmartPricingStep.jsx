"use client";
import { useSupportedSettings } from "../core/smartWizardValidation.mjs";
import { useState } from "react";
import { CircleAlert, ReceiptText, ShieldCheck, Wallet } from "lucide-react";
import PricingAvailability, { defaultPricingAvailability, validPricingAvailability, } from "./SmartPricingCalendar";
export function defaultSmartPricing() {
    return {
        availability: defaultPricingAvailability(),
        cleaningFee: "",
        extraGuestFee: "",
        refundableDeposit: "",
        additionalRules: "",
        arrivalInstructions: "",
        acceptedPayments: ["online"],
    };
}
export function restoreSmartPricing(input) {
    const base = defaultSmartPricing();
    if (!input || typeof input !== "object")
        return base;
    const saved = input;
    const raw = saved.availability && typeof saved.availability === "object"
        ? saved.availability : {};
    const initial = base.availability;
    const planKeys = ["hourly", "nightly", "day24", "weekly", "monthly"];
    const plans = { ...initial.plans };
    const prices = { ...initial.prices };
    for (const key of planKeys) {
        if (typeof raw.plans?.[key] === "boolean")
            plans[key] = raw.plans[key];
        const value = raw.prices?.[key];
        if (typeof value === "string")
            prices[key] = value.slice(0, 12);
    }
    const rules = { ...initial.rules };
    for (const key of ["smoking", "parties", "pets", "children"]) {
        const value = raw.rules?.[key];
        if (typeof value === "boolean")
            rules[key] = value;
    }
    const intOrDefault = (value, fallback, min, max) => typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
    const safeText = (value, max) => typeof value === "string" ? value.slice(0, max) : "";
    const blockedDates = Array.isArray(raw.blockedDates)
        ? raw.blockedDates.filter((value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)).slice(0, 730)
        : [];
    const availability = {
        plans, prices, rules, blockedDates,
        bookingMode: raw.bookingMode === "instant" ? "instant" : "request",
        minNights: 1,
        advanceMonths: intOrDefault(raw.advanceMonths, 6, 1, 12),
        allowSameDay: typeof raw.allowSameDay === "boolean" ? raw.allowSameDay : true,
        allowFuture: raw.allowFuture !== false,
        preparationMinutes: intOrDefault(raw.preparationMinutes, 30, 30, 10080),
        checkIn: ["12:00", "13:00", "14:00", "15:00", "16:00"].includes(String(raw.checkIn)) ? String(raw.checkIn) : "14:00",
        checkOut: ["10:00", "11:00", "12:00", "13:00"].includes(String(raw.checkOut)) ? String(raw.checkOut) : "11:00",
        cancellation: raw.cancellation === "flexible" || raw.cancellation === "strict" ? raw.cancellation : "moderate",
    };
    return {
        availability,
        cleaningFee: safeText(saved.cleaningFee, 12),
        extraGuestFee: safeText(saved.extraGuestFee, 12),
        refundableDeposit: safeText(saved.refundableDeposit, 12),
        additionalRules: safeText(saved.additionalRules, 700),
        arrivalInstructions: safeText(saved.arrivalInstructions, 700),
        localOnlyPrevious: saved.localOnlyPrevious,
        acceptedPayments: Array.isArray(saved.acceptedPayments)
            ? ["online", "bank", "cash"].filter(method => saved.acceptedPayments instanceof Array && saved.acceptedPayments.includes(method))
            : ["online"],
    };
}
export function validSmartPricing(value) {
    const validMoney = (raw) => !raw.trim() || (/^\d+(?:\.\d{1,2})?$/.test(raw.trim()) && Number.isFinite(Number(raw)) && Number(raw) >= 0);
    return validPricingAvailability(value.availability) &&
        validMoney(value.cleaningFee) && validMoney(value.extraGuestFee) && validMoney(value.refundableDeposit);
}
export default function SmartPricingStep({ value, onChange, meta }) {
    const [showFees, setShowFees] = useState(true);
    function change(patch) { onChange({ ...value, ...patch }); }
    const monetaryFields = [
        { key: "cleaningFee", label: "Cleaning fee (per booking)", help: "Optional fixed fee disclosed to the guest." },
        { key: "extraGuestFee", label: "Extra guest fee (per eligible extra guest/night)", help: "Optional; the guest-count threshold must be specified during booking integration." },
        { key: "refundableDeposit", label: "Refundable security deposit", help: "Optional; collection and refund rules require approval before activation." },
    ];
    return <div className="space-y-6">
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Step 7 · Rates and guest policies</p>
      <h1 className="mt-2 text-2xl font-bold text-[#09243E] md:text-3xl dark:text-foreground">Set pricing and availability</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Choose how guests stay, set your rates, and block dates. Everything is saved on this device as a draft.</p>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-border dark:bg-card dark:text-foreground">
      <PricingAvailability value={value.availability} supportedPlans={meta?.rental_plans} onChange={availability => change({ availability })}/>
    </div>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-border dark:bg-card dark:text-foreground">
      <div className="flex items-center gap-2"><Wallet className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/><h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">Guest payment options</h2></div>
      <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">These choices are draft preferences for future payment channels. Payment processing is not connected. No payment can be collected here.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
            { id: "online", title: "Online payment", detail: "Card or approved gateway, after integration" },
            { id: "bank", title: "Bank transfer", detail: "Manual verification would be required" },
            { id: "cash", title: "Pay at property", detail: "Only where platform policy allows" },
        ].map(option => <label key={option.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${value.acceptedPayments.includes(option.id) ? "border-[#ECAE40] bg-[#FFF8E8] dark:bg-[#302719]" : "border-slate-200 dark:border-border"}`}><input type="checkbox" className="mt-1 accent-[#ECAE40]" checked={value.acceptedPayments.includes(option.id)} onChange={e => change({ acceptedPayments: e.target.checked ? [...value.acceptedPayments, option.id] : value.acceptedPayments.filter(x => x !== option.id) })}/><span><span className="block text-sm font-semibold text-[#09243E] dark:text-foreground">{option.title}</span><span className="mt-1 block text-xs text-slate-600 dark:text-muted-foreground">{option.detail}</span></span></label>)}
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-muted-foreground">Do not enter card numbers, bank account credentials or payment secrets here. Gateway approvals, payment capture, taxes and refunds require a separate secure backend.</p>
    </section>    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-border dark:bg-card dark:text-foreground">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><ReceiptText className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/><h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">Additional charges</h2></div>
        <button type="button" onClick={() => setShowFees(v => !v)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-[#09243E] dark:border-border dark:text-foreground">{showFees ? "Hide" : "Show"}</button>
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Additional charges are not supported by the listing API. Existing values remain visible until you explicitly apply supported settings.</p>
      {showFees && <div className="mt-4 grid gap-4 sm:grid-cols-2">{monetaryFields.map(field => <label key={field.key} className="block text-sm font-semibold text-[#09243E] dark:text-foreground">{field.label}<div className="mt-2 flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-[#ECAE40] dark:border-border"><span className="bg-slate-50 px-3 py-3 text-sm dark:bg-background dark:text-foreground">PKR</span><input readOnly type="text" inputMode="decimal" autoComplete="off" value={value[field.key]} onChange={e => {
                    const next = e.target.value;
                    if (/^\d*(?:\.\d{0,2})?$/.test(next))
                        change({ [field.key]: next });
                }} className="min-w-0 flex-1 px-3 py-3 text-sm outline-none" placeholder="Optional"/></div><span className="mt-1 block text-xs font-normal text-slate-500 dark:text-muted-foreground">{field.help}</span></label>)}</div>}
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-border dark:bg-card dark:text-foreground">
      <div className="flex items-center gap-2"><ShieldCheck className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/><h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">Other house rules and arrival details</h2></div>
      <div className="mt-4 space-y-4">
        <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">Additional house rules (optional)<textarea value={value.additionalRules} maxLength={700} rows={3} onChange={e => change({ additionalRules: e.target.value })} placeholder="e.g. Quiet hours, visitor restrictions, or building-specific requirements" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-[#ECAE40] dark:border-border"/></label>
        <label className="block text-sm font-semibold text-[#09243E] dark:text-foreground">Arrival and check-in notes (optional)<textarea value={value.arrivalInstructions} maxLength={700} rows={3} onChange={e => change({ arrivalInstructions: e.target.value })} placeholder="e.g. Meet the host in the lobby. Do not enter private lockbox codes here." className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-[#ECAE40] dark:border-border"/></label>
      </div>
    </section>
    <section className="rounded-xl border border-[#E2D4B5] bg-[#FFF9EE] p-4 text-sm leading-6 text-[#09243E] dark:text-foreground dark:bg-[#302719]">
      <div className="flex items-start gap-2"><Wallet className="mt-0.5 size-5 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/><p><strong>Draft only.</strong> Rates and manually blocked dates have not been published or synchronized with live bookings. Platform fees, taxes, additional charges, refundable deposits and cancellation enforcement require separate policy and backend implementation.</p></div>
    </section>
    {!validSmartPricing(value) && <p role="alert" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-[#302719]"><CircleAlert className="mt-0.5 size-4 shrink-0"/>Select at least one rental plan, enter valid positive rates, and check optional fee amounts before final submission.</p>}
  </div>;
}
