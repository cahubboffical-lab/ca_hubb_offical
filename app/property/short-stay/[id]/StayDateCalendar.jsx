"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
function dateKey(year, month, day) {
    return new Date(Date.UTC(year, month, day))
        .toISOString()
        .slice(0, 10);
}
function todayKey() {
    return new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
}
function monthTitle(year, month) {
    return new Intl.DateTimeFormat("en-PK", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(Date.UTC(year, month, 1)));
}
function numberOfNights(start, end) {
    if (!start || !end || end <= start)
        return 0;
    const startTime = Date.parse(`${start}T00:00:00Z`);
    const endTime = Date.parse(`${end}T00:00:00Z`);
    return Math.round((endTime - startTime) / 86400000);
}
export default function StayDateCalendar({ checkIn, checkOut, onCheckInChange, onCheckOutChange, allowSameDaySelection = false, durationMinutes, }) {
    const [monthOffset, setMonthOffset] = useState(0);
    const now = new Date(Date.now() + 5 * 3600000);
    const today = todayKey();
    const firstMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthOffset, 1));
    const nights = numberOfNights(checkIn, checkOut);
    const durationText = durationMinutes !== undefined && Number.isFinite(durationMinutes) && durationMinutes > 0 ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m selected` : null;
    function selectDay(value) {
        if (value < today)
            return;
        // First click selects check-in.
        // Second later click selects check-out.
        // A new click after a completed range starts a new selection.
        if (!checkIn || checkOut || value < checkIn || (!allowSameDaySelection && value === checkIn)) {
            onCheckInChange(value);
            onCheckOutChange("");
            return;
        }
        onCheckOutChange(value);
    }
    function clearDates() {
        onCheckInChange("");
        onCheckOutChange("");
    }
    function renderMonth(monthIndex) {
        const monthDate = new Date(Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() + monthIndex, 1));
        const year = monthDate.getUTCFullYear();
        const month = monthDate.getUTCMonth();
        const weekdayOffset = monthDate.getUTCDay();
        const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
        const slots = [
            ...Array.from({ length: weekdayOffset }, () => 0),
            ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
        ];
        return (<div key={`${year}-${month}`} className="min-w-0 flex-1">
        <h3 className="mb-5 text-center text-base font-bold text-[#09243E] dark:text-foreground">
          {monthTitle(year, month)}
        </h3>

        <div className="mb-2 grid grid-cols-7 gap-0">
          {weekdays.map(day => (<span key={day} className="py-2 text-center text-xs font-semibold text-slate-500 dark:text-muted-foreground">
              {day}
            </span>))}
        </div>

        <div className="grid grid-cols-7 gap-y-1">
          {slots.map((day, index) => {
                if (!day) {
                    return <span key={`empty-${index}`}/>;
                }
                const value = dateKey(year, month, day);
                const isPast = value < today;
                const isStart = value === checkIn;
                const isEnd = value === checkOut;
                const inRange = Boolean(checkIn &&
                    checkOut &&
                    value > checkIn &&
                    value < checkOut);
                const selected = isStart || isEnd;
                return (<button key={value} type="button" disabled={isPast} aria-label={new Date(`${value}T00:00:00Z`).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        timeZone: "UTC",
                    })} aria-pressed={selected} onClick={() => selectDay(value)} className={[
                        "relative flex aspect-square w-full items-center justify-center text-xs transition-colors sm:text-sm",
                        "focus-visible:z-10 focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECAE40]",
                        isPast
                            ? "cursor-not-allowed text-slate-300 line-through"
                            : "hover:rounded-full hover:bg-slate-100",
                        inRange ? "bg-[#FFF1C7] hover:rounded-none" : "",
                        selected
                            ? "rounded-full bg-[#09243E] font-bold text-white hover:bg-[#173E69]"
                            : "text-[#09243E]",
                    ].join(" ")}>
                {day}
              </button>);
            })}
        </div>
      </div>);
    }
    return (<section aria-label="Select stay dates" className="border-t border-slate-200 pt-8 dark:border-border">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#09243E] dark:text-foreground">
            {durationText || (nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"} selected` : "Select your stay dates")}
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-muted-foreground">
            {checkIn && checkOut
            ? `${checkIn} — ${checkOut}`
            : "Choose your check-in date, then your check-out date."}
          </p>
        </div>

        <div className="rounded-xl bg-[#FFF7E4] p-3 text-[#A47923]">
          <CalendarDays className="size-5"/>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 dark:border-border dark:bg-card dark:text-foreground">
        <div className="mb-5 flex items-center justify-between">
          <button type="button" onClick={() => setMonthOffset(value => Math.max(0, value - 1))} disabled={monthOffset === 0} aria-label="Previous month" className="rounded-full p-2 transition hover:bg-slate-100 disabled:opacity-25 dark:hover:bg-muted">
            <ChevronLeft className="size-5"/>
          </button>

          <span className="text-xs text-slate-500 dark:text-muted-foreground">
            {checkIn && !checkOut
            ? "Now choose check-out"
            : "Choose your dates"}
          </span>

          <button type="button" onClick={() => setMonthOffset(value => Math.min((9998 - now.getUTCFullYear()) * 12 + 11 - now.getUTCMonth(), value + 1))} disabled={monthOffset >= (9998 - now.getUTCFullYear()) * 12 + 11 - now.getUTCMonth()} aria-label="Next month" className="rounded-full p-2 transition hover:bg-slate-100 disabled:opacity-25 dark:hover:bg-muted">
            <ChevronRight className="size-5"/>
          </button>
        </div>

        <div className="flex flex-col gap-8 sm:flex-row sm:gap-5">
          {renderMonth(0)}

          <div className="hidden min-w-0 flex-1 sm:block">
            {renderMonth(1)}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-border">
          <p className="text-xs text-slate-500 dark:text-muted-foreground">
            {checkIn && checkOut ? "Dates added to the booking panel. Review times and availability." : "Dates are subject to host availability"}
          </p>

          <button type="button" onClick={clearDates} disabled={!checkIn && !checkOut} className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold text-[#9A7021] hover:bg-amber-50 disabled:opacity-40">
            Clear dates
          </button>
        </div>
      </div>
    </section>);
}
