"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Minus, Plus, Search, SlidersHorizontal, Users, X } from "lucide-react";
const pad = (n) => String(n).padStart(2, "0");
const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const pretty = (value, time) => value ? new Date(`${value}T12:00:00`).toLocaleDateString("en-PK", { day: "numeric", month: "short" }) + (time ? ` · ${new Date(`2000-01-01T${time}:00`).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit", hour12: true })}` : "") : "Select date";
const planOptions = [{ id: "hourly", label: "Hourly" }, { id: "nightly", label: "Nightly" }, { id: "day24", label: "24-hour" }, { id: "weekly", label: "Weekly" }, { id: "monthly", label: "Monthly" }];
export default function SmartStaySearchBar({ where, setWhere, checkIn, setCheckIn, checkOut, setCheckOut, checkInTime, setCheckInTime, checkOutTime, setCheckOutTime, searchPlan, setSearchPlan, guests, setGuests, rooms, setRooms, pets, setPets, suggestions, filterCount, openFilters }) {
    const [panel, setPanel] = useState(null);
    const [monthOffset, setMonthOffset] = useState(0);
    const [dateField, setDateField] = useState("in");
    const [children, setChildren] = useState(0);
    const root = useRef(null);
    const adults = Math.max(1, guests - children);
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const invalid = Boolean(checkIn && checkOut && (checkOut < checkIn || (checkInTime && checkOutTime && `${checkOut}T${checkOutTime}` <= `${checkIn}T${checkInTime}`)));
    const partial = Boolean(checkIn || checkOut || checkInTime || checkOutTime) && !(checkIn && checkOut && checkInTime && checkOutTime && searchPlan);
    function openDates(field) {
        if (panel === "dates" && dateField === field) {
            setPanel(null);
            return;
        }
        setDateField(field);
        const value = field === "in" ? checkIn : checkOut || checkIn;
        const now = new Date(), selected = value ? new Date(value + "T12:00:00") : now;
        setMonthOffset(Math.max(0, (selected.getFullYear() - now.getFullYear()) * 12 + selected.getMonth() - now.getMonth()));
        setPanel("dates");
    }
    const options = useMemo(() => [...new Set(suggestions)].filter(Boolean).filter(x => x.toLocaleLowerCase().includes(where.toLocaleLowerCase().trim())).slice(0, 9), [suggestions, where]);
    useEffect(() => {
        const outside = (event) => { if (!root.current?.contains(event.target))
            setPanel(null); };
        const keydown = (event) => { if (event.key === "Escape")
            setPanel(null); };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", keydown);
        return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", keydown); };
    }, []);
    /* PV_ANCHORED_COMPACT_POPUPS_V2 */
    const [popupPosition, setPopupPosition] = useState(null);
    useEffect(() => {
        if (panel !== "dates" && panel !== "guests")
            return;
        // Capture the narrowed type before entering the callback.
        const activePanel = panel;
        function updatePosition() {
            const container = root.current;
            if (!container)
                return;
            let anchorElement = null;
            if (activePanel === "dates") {
                const dateButtons = Array.from(container.querySelectorAll('button[aria-label^="Select check-"]'));
                anchorElement =
                    dateButtons[dateField === "in" ? 0 : 1] ??
                        dateButtons[0] ??
                        null;
            }
            else {
                anchorElement =
                    Array.from(container.querySelectorAll('button[aria-expanded]')).find(button => button.textContent?.toLowerCase().includes("room")) ?? null;
            }
            if (!anchorElement)
                return;
            const parentRect = container.getBoundingClientRect();
            const fieldRect = anchorElement.getBoundingClientRect();
            const width = Math.min(activePanel === "dates"
                ? Math.max(fieldRect.width, 520)
                : Math.max(fieldRect.width, 280), Math.max(220, parentRect.width - 16));
            const left = Math.max(0, Math.min(fieldRect.left - parentRect.left, parentRect.width - width));
            setPopupPosition({
                panel: activePanel,
                left,
                top: fieldRect.bottom - parentRect.top + 8,
                width,
            });
        }
        const frame = window.requestAnimationFrame(updatePosition);
        window.addEventListener("resize", updatePosition);
        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("resize", updatePosition);
        };
    }, [panel, dateField]);
    function pickDay(value) {
        if (dateField === "in") {
            setCheckIn(value);
            if (checkOut && checkOut < value) {
                setCheckOut("");
                setCheckOutTime("");
            }
        }
        else {
            setCheckOut(value);
        }
    }
    function preset(days) {
        const start = new Date();
        if (days === 2) {
            const delta = (6 - start.getDay() + 7) % 7 || 7;
            start.setDate(start.getDate() + delta);
        }
        else
            start.setDate(start.getDate() + 1);
        const end = new Date(start);
        end.setDate(end.getDate() + days);
        setCheckIn(dayKey(start));
        setCheckOut(dayKey(end));
        setCheckInTime("");
        setCheckOutTime("");
    }
    function monthCalendar(offset) {
        const now = new Date();
        const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
        const firstDay = (month.getDay() + 6) % 7;
        const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        return <div className="min-w-0">
      <h4 className="mb-3 text-center text-sm font-extrabold">{month.toLocaleDateString("en-PK", { month: "long", year: "numeric" })}</h4>
      <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((name, i) => <span key={i} className="py-2 font-semibold text-slate-400 dark:text-muted-foreground">{name}</span>)}
        {Array.from({ length: firstDay }, (_, i) => <span key={`empty-${i}`}/>)}
        {Array.from({ length: count }, (_, i) => {
                const date = dayKey(new Date(month.getFullYear(), month.getMonth(), i + 1));
                const selected = date === checkIn || date === checkOut;
                const between = Boolean(checkIn && checkOut && date > checkIn && date < checkOut);
                return <button type="button" key={date} disabled={date < today || (dateField === "out" && Boolean(checkIn) && date < checkIn)} onClick={() => pickDay(date)} aria-label={date} aria-pressed={selected} className={`rounded-lg py-2 text-xs transition-colors disabled:cursor-not-allowed disabled:text-slate-300 ${selected ? 'bg-[#09243E] font-bold text-white' : between ? 'bg-amber-100 text-[#09243E] dark:text-foreground' : 'hover:bg-amber-50'}`}>{i + 1}</button>;
            })}
      </div>
    </div>;
    }
    function counter(label, value, min, max, change, help) {
        return <div className="flex items-center justify-between border-b border-slate-100 py-3 dark:border-border">
      <div><p className="text-sm font-bold">{label}</p>{help && <p className="mt-0.5 text-xs text-slate-500 dark:text-muted-foreground">{help}</p>}</div>
      <div className="flex items-center gap-3"><button type="button" disabled={value <= min} onClick={() => change(value - 1)} aria-label={`Remove ${label.toLowerCase()}`} className="flex size-9 items-center justify-center rounded-full border border-slate-200 disabled:opacity-40 dark:border-border"><Minus className="size-4"/></button><span className="min-w-5 text-center font-bold">{value}</span><button type="button" disabled={value >= max} onClick={() => change(value + 1)} aria-label={`Add ${label.toLowerCase()}`} className="flex size-9 items-center justify-center rounded-full border border-slate-200 disabled:opacity-40 dark:border-border"><Plus className="size-4"/></button></div>
    </div>;
    }
    return <div ref={root} className="pv-stay-compact-search relative z-40 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-border dark:bg-card dark:text-foreground">
    <style>{`@keyframes pvSearchPop{from{opacity:0;transform:translateY(-8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}.pv-search-pop{animation:pvSearchPop .19s ease-out both}@media(prefers-reduced-motion:reduce){.pv-search-pop{animation:none}}`}</style>
    <div className="pv-stay-compact-grid grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto_auto]">
      {/* PV_COMPACT_SEARCH_POPOVERS_V2 */}
      <div className="pv-stay-destination relative z-50 col-span-2 min-w-0 lg:col-span-1">
        <label htmlFor="pv-smart-destination" className="mb-1 block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-muted-foreground">
          Destination
        </label>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-[#ECAE40] dark:border-border">
          <MapPin className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
          <input id="pv-smart-destination" type="search" autoComplete="off" value={where} onFocus={() => setPanel("where")} onChange={e => {
            setWhere(e.target.value);
            setPanel("where");
        }} placeholder="City, area or stay name" className="h-11 w-full min-w-0 bg-transparent text-sm outline-none"/>
        </div>

        {panel === "where" && (<div className="pv-search-pop absolute left-0 right-0 top-full z-[110] mt-2 max-h-[310px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-border dark:bg-card dark:text-foreground">
            <div className="flex items-center justify-between px-2 py-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-muted-foreground">
                {where ? "Matching destinations" : "Popular destinations"}
              </p>
              <button type="button" onClick={() => setPanel(null)} aria-label="Close destinations" className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-muted">
                <X className="size-3.5"/>
              </button>
            </div>

            {options.length > 0 ? options.map(place => (<button key={place} type="button" onClick={() => {
                    setWhere(place);
                    setPanel(null);
                }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-left text-sm transition-colors hover:bg-amber-50">
                <MapPin className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
                <span className="min-w-0 truncate font-semibold">{place}</span>
              </button>)) : (<p className="p-3 text-xs text-slate-500 dark:text-muted-foreground">
                No matching destination. You can still search by property name.
              </p>)}
          </div>)}
      </div>
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-muted-foreground">
          Check-in
        </p>
        <button type="button" aria-label="Select check-in date" aria-expanded={panel === "dates" && dateField === "in"} onClick={() => openDates("in")} className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 px-3 text-left hover:border-[#ECAE40] dark:border-border">
          <CalendarDays className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
          <span className="truncate text-sm">{pretty(checkIn, checkInTime)}</span>
        </button>
      </div>

      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-muted-foreground">
          Check-out
        </p>
        <button type="button" aria-label="Select check-out date" aria-expanded={panel === "dates" && dateField === "out"} onClick={() => openDates("out")} className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 px-3 text-left hover:border-[#ECAE40] dark:border-border">
          <CalendarDays className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>
          <span className="truncate text-sm">{pretty(checkOut, checkOutTime)}</span>
        </button>
      </div>
      <div className="pv-stay-guests col-span-2 min-w-0 sm:col-span-1"><p className="mb-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-muted-foreground">Who</p><button type="button" aria-expanded={panel === 'guests'} onClick={() => setPanel(panel === 'guests' ? null : 'guests')} className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 px-3 text-left hover:border-[#ECAE40] dark:border-border"><Users className="size-4 shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/><span className="truncate text-sm">{guests} guest{guests !== 1 ? 's' : ''} · {rooms} room{rooms !== 1 ? 's' : ''}</span></button></div>
      <button type="button" onClick={() => { setPanel(null); openFilters(); }} className="pv-stay-filters mt-0 flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-2 text-sm font-bold lg:mt-4 dark:border-border"><SlidersHorizontal className="size-4"/> Filters {filterCount > 0 ? `(${filterCount})` : ''}</button>
      <button type="button" onClick={() => { if (invalid || partial) {
        openDates(!checkIn || !checkInTime ? "in" : "out");
        setPanel("dates");
    }
    else {
        setPanel(null);
        window.caPixel?.send("Search",{content_category:"short_stay"});
        document.getElementById('pv-stays-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } }} aria-label="Search stays" className="pv-stay-search-submit mt-0 flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl bg-[#ECAE40] px-3 text-sm font-extrabold text-[#09243E] hover:bg-[#c7a044] lg:mt-4 dark:text-foreground"><Search className="size-4"/> <span className="pv-stay-search-text">Search</span></button>
    </div>
    {invalid && <p role="alert" className="mt-2 text-xs font-semibold text-red-600">Check-out must be later than check-in.</p>}
    {panel !== null && panel !== "where" && <div className="pv-search-pop absolute z-[100] max-h-[min(65vh,480px)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl sm:p-4 dark:border-border dark:bg-card dark:text-foreground" style={{
                left: popupPosition?.left ?? 0,
                top: popupPosition?.top ?? 70,
                width: popupPosition?.width ?? 340,
                visibility: popupPosition?.panel === panel ? "visible" : "hidden",
            }}>
      <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-base font-extrabold">{panel === "dates" ? (dateField === "in" ? "Choose check-in" : "Choose check-out") : "Who is coming?"}</h3><button type="button" aria-label="Close popup" onClick={() => setPanel(null)} className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-muted"><X className="size-4"/></button></div>

      {panel === 'dates' && <><div className="mb-4 flex flex-wrap gap-2"><button type="button" onClick={() => preset(2)} className="rounded-full border px-3 py-2 text-xs font-bold hover:bg-amber-50">A weekend</button><button type="button" onClick={() => preset(7)} className="rounded-full border px-3 py-2 text-xs font-bold hover:bg-amber-50">A week</button><button type="button" onClick={() => preset(30)} className="rounded-full border px-3 py-2 text-xs font-bold hover:bg-amber-50">A month</button><button type="button" onClick={() => { setCheckIn(''); setCheckOut(''); setCheckInTime(''); setCheckOutTime(''); setSearchPlan(''); }} className="ml-auto text-xs font-bold text-[#916b22]">Clear dates</button></div><div className="mb-4 flex items-center justify-between"><button type="button" aria-label="Previous month" disabled={monthOffset === 0} onClick={() => setMonthOffset(v => Math.max(0, v - 1))} className="rounded-lg p-2 disabled:opacity-30"><ChevronLeft className="size-5"/></button><p className="text-xs text-slate-500 dark:text-muted-foreground">{dateField === "in" ? "Select check-in date" : "Select check-out date"}</p><button type="button" aria-label="Next month" onClick={() => setMonthOffset(v => Math.min(18, v + 1))} className="rounded-lg p-2"><ChevronRight className="size-5"/></button></div><div className="grid gap-6 sm:grid-cols-2">{monthCalendar(monthOffset)}<div className="hidden sm:block">{monthCalendar(monthOffset + 1)}</div></div><div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-border">
        <label className="min-w-0 text-xs font-bold">{dateField === "in" ? "Check-in time (PKT)" : "Check-out time (PKT)"}<input type="time" value={dateField === "in" ? checkInTime : checkOutTime} onChange={e => dateField === "in" ? setCheckInTime(e.target.value) : setCheckOutTime(e.target.value)} className="mt-1 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-sm outline-none focus:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground"/></label>
        <label className="min-w-0 text-xs font-bold">Rental plan<select value={searchPlan} onChange={e => setSearchPlan(e.target.value)} className="mt-1 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-sm outline-none focus:border-[#ECAE40] dark:border-border dark:bg-card dark:text-foreground"><option value="">Select plan</option>{planOptions.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
      </div>
      {searchPlan === "nightly" && <p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">Nightly stays must match the host's check-in and check-out times.</p>}
      <button type="button" onClick={() => { if (dateField === "in" && checkIn && checkInTime) {
                setDateField("out");
            }
            else
                setPanel(null); }} className="mt-3 w-full rounded-xl bg-[#09243E] py-2.5 text-sm font-bold text-white">{dateField === "in" && checkIn && checkInTime ? "Choose check-out" : "Done"}</button></>}
      {panel === 'guests' && <>{counter('Adults', adults, 1, 30 - children, v => setGuests(v + children))}{counter('Children', children, 0, Math.max(0, 30 - adults), v => { setGuests(adults + v); setChildren(v); }, 'Count towards guest capacity')}{counter('Rooms', rooms, 1, 10, setRooms, 'Room or bed quantity is checked for the selected dates')}<label className="mt-3 flex items-center justify-between gap-2 text-sm"><span>Travelling with pets</span><input type="checkbox" checked={pets} onChange={e => setPets(e.target.checked)} className="size-4 accent-[#ECAE40]"/></label><p className="mt-3 text-xs text-slate-500 dark:text-muted-foreground">Guest and room counts are checked against availability when dates are selected.</p><button type="button" onClick={() => setPanel(null)} className="mt-4 w-full rounded-xl bg-[#09243E] py-3 text-sm font-bold text-white">Done</button></>}
    </div>}
  </div>;
}
