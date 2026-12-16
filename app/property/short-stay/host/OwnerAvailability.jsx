"use client";
import { useEffect, useState } from 'react';
import { getFunctions, httpsCallable } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
import app from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { listStayReviews, respondStayReview } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
const functions = getFunctions(app, 'us-central1');
const call = async (name, data) => (await httpsCallable(functions, name)(data)).data;
const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const stamp = (d, t = '00:00') => Date.parse(`${d}T${t}:00+05:00`);
const fmt = (n) => n === null ? 'Unknown' : n > 8640000000000000 ? 'Until departure' : new Date(n).toLocaleString('en-PK', { timeZone: 'Asia/Karachi', dateStyle: 'medium', timeStyle: 'short' });
const input = 'rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-border dark:bg-muted dark:text-foreground dark:[color-scheme:dark]';
export default function OwnerAvailability({ stays }) {
    const [selected, setSelected] = useState(''), [date, setDate] = useState(day), [days, setDays] = useState(7), [data, setData] = useState(null), [prefs, setPrefs] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [revision, refresh] = useState(0), [from, setFrom] = useState(''), [to, setTo] = useState(''), [unit, setUnit] = useState('');
    const stayId = stays.some(s => s.id === selected) ? selected : stays[0]?.id || '';
    useEffect(() => { let cancelled = false; setData(null); setPrefs(null); setError(''); setUnit(''); if (!stayId || !date)
        return; const startAt = stamp(date); call('getOwnerStayCalendar', { stayId, startAt, endAt: startAt + days * 86400000 }).then(v => { if (!cancelled) {
        setData(v);
        setPrefs(v.preferences);
    } }).catch(e => { if (!cancelled)
        setError(e instanceof Error ? e.message : 'Could not load calendar.'); }); return () => { cancelled = true; }; }, [stayId, date, days, revision]);
    async function action(name, payload) { setBusy(true); setError(''); try {
        await call(name, { stayId, ...payload });
        refresh(x => x + 1);
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Could not update availability.');
    }
    finally {
        setBusy(false);
    } }
    if (!stays.length) return <section className="mb-9 rounded-2xl border bg-white p-5"><h2 className="text-xl font-bold">Availability and booking settings</h2><p className="mt-2 text-sm text-slate-600">Select an approved stay when the catalogue is connected to manage its calendar, block dates, rooms, beds, bookings and guest reviews.</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{["Availability calendar","Booking preferences","Block dates or times","Rooms and beds","Manage bookings","Guest reviews"].map(label=><button key={label} type="button" disabled className="rounded-xl border bg-slate-50 p-3 text-left text-sm opacity-60">{label}</button>)}</div></section>;
    return <section data-pv-owner-availability="true" className="mb-9 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-border dark:bg-card dark:text-foreground">
 <h2 className="text-xl font-bold">Availability and booking settings</h2>
 <div className="flex flex-wrap gap-3"><label className="grid gap-1 text-sm">Stay<select className={input} value={stayId} disabled={busy} onChange={e => setSelected(e.target.value)}>{stays.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label><label className="grid gap-1 text-sm">Calendar start date<input type="date" className={input} value={date} onChange={e => setDate(e.target.value)}/></label><label className="grid gap-1 text-sm">Show<select className={input} value={days} onChange={e => setDays(Number(e.target.value))}><option value={1}>Day</option><option value={7}>Week</option><option value={31}>31 days</option></select></label><button className={input} onClick={() => refresh(x => x + 1)}>Refresh calendar</button></div>
 {error && <p role="alert" className="rounded-lg bg-red-50 dark:bg-[#3B2026] p-3 text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}
 {!data || !prefs ? <p className="text-sm text-slate-500 dark:text-muted-foreground">{error ? 'Couldn’t load the calendar. Select Refresh calendar to try again.' : 'Loading booking settings…'}</p> : <>
 <h3 className="font-bold">When guests can book</h3>
 <div className="grid gap-3 sm:grid-cols-2">
 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={prefs.allowSameDay} onChange={e => setPrefs({ ...prefs, allowSameDay: e.target.checked })}/> Allow guests to book for today</label>
 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={prefs.allowFuture} onChange={e => setPrefs({ ...prefs, allowFuture: e.target.checked })}/> Allow guests to book ahead</label>
 <label className="grid gap-1 text-sm">Time between stays (minutes)<input className={input} type="number" min={30} max={10080} value={prefs.preparationMinutes} onChange={e => setPrefs({ ...prefs, preparationMinutes: Number(e.target.value) })}/><span className="text-xs text-muted-foreground">Leave at least 30 minutes to get ready for the next guest.</span></label>
 <label className="grid gap-1 text-sm">How far ahead guests can book<select className={input} value={prefs.advanceMonths ?? 'unlimited'} onChange={e => setPrefs({ ...prefs, advanceMonths: e.target.value === 'unlimited' ? null : Number(e.target.value) })}>{Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n} {n === 1 ? "month" : "months"}</option>)}<option value="unlimited">Unlimited</option></select></label>
 </div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={prefs.autoBooking} onChange={e => setPrefs({ ...prefs, autoBooking: e.target.checked })}/> Auto-confirm eligible reservations</label><p className="text-xs text-muted-foreground">You still choose whether to accept each guest request.</p><button className="rounded-lg bg-[#09243E] px-4 py-2 text-sm font-bold text-white" disabled={busy || prefs.preparationMinutes < 30} onClick={() => action('saveOwnerStayPreferences', prefs)}>Save booking settings</button>
 <h3 className="font-bold">Calendar (Pakistan time)</h3><div className="grid grid-cols-7 gap-1">{Array.from({ length: days }, (_, i) => { const start = stamp(date) + i * 86400000; const occupied = data.rows.some(r => r.startAt === null || r.occupiedUntil === null || r.startAt < start + 86400000 && r.occupiedUntil > start); return <button key={start} className={`rounded border p-2 text-xs ${occupied ? 'bg-amber-50 dark:bg-[#302719]' : 'bg-green-50 dark:bg-[#163427]'}`} onClick={() => { setDate(new Date(start + 5 * 3600000).toISOString().slice(0, 10)); setDays(1); }}>{new Date(start + 5 * 3600000).getUTCDate()}<span className="block">{occupied ? 'Activity' : 'No activity'}</span></button>; })}</div>
 <div className="space-y-2">{data.rows.length ? data.rows.map((r, i) => <div key={r.id ?? i} className="rounded-lg border p-3 text-sm"><strong>{r.status}</strong><p>{fmt(r.startAt)} – {fmt(r.endAt)}</p><p className="text-xs text-slate-500 dark:text-muted-foreground">Occupied until {fmt(r.occupiedUntil)} · {r.unitIds.join(', ') || 'All units'}</p>{r.status === 'blocked' && r.id && <button disabled={busy} className="mt-2 text-red-700 dark:text-[#FCA5A5] underline" onClick={() => { if (window.confirm('Remove this manual block?'))
            void action('removeOwnerStayBlock', { blockId: r.id }); }}>Remove block</button>}</div>) : <p className="text-sm text-slate-500 dark:text-muted-foreground">No bookings or blocked times in this date range.</p>}</div>
 <h3 className="font-bold">Block dates or times</h3><div className="grid gap-2 sm:grid-cols-2"><label className="grid gap-1 text-sm">Start<input className={input} type="datetime-local" value={from} onChange={e => setFrom(e.target.value)}/></label><label className="grid gap-1 text-sm">End<input className={input} type="datetime-local" value={to} onChange={e => setTo(e.target.value)}/></label><label className="grid gap-1 text-sm">Apply to<select className={input} value={unit} onChange={e => setUnit(e.target.value)}><option value="">All units</option>{data.units.map(u => <option key={u.id} value={u.id}>{u.id}</option>)}</select></label></div><button className="rounded-lg border px-4 py-2 text-sm font-bold" disabled={busy || !from || !to || to <= from} onClick={() => { if (window.confirm('Block this period from new bookings?'))
            void action('createOwnerStayBlock', { startAt: Date.parse(from + ':00+05:00'), endAt: Date.parse(to + ':00+05:00'), unitIds: unit ? [unit] : [] }); }}>Block selected time</button>
 </>}
 <OwnerInventoryEditor key={`inventory-${stayId}`} stayId={stayId} onChange={() => refresh(x => x + 1)}/>
 <OwnerBookingActions key={stayId} stayId={stayId} onChange={() => refresh(x => x + 1)}/>
 <OwnerReviews key={`reviews-${stayId}`} stayId={stayId}/>
 </section>;
}
function OwnerBookingActions({ stayId, onChange }) {
    const [rows, setRows] = useState([]), [next, setNext] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [pending, setPending] = useState(null), [revision, refresh] = useState(0);
    useEffect(() => { let alive = true; setError(''); call('getOwnerStayBookings', { stayId }).then(v => { if (alive) {
        setRows(v.rows);
        setNext(v.next);
    } }).catch(e => { if (alive)
        setError(e instanceof Error ? e.message : 'Could not load bookings.'); }); return () => { alive = false; }; }, [stayId, revision]);
    async function confirm() { if (!pending || busy)
        return; setBusy(true); setError(''); try {
        await call('ownerStayBookingAction', { bookingId: pending.bookingId, action: pending.action, confirm: true, ...(pending.action === 'early_arrival' ? { noAdditionalCharge: true } : {}) });
        setPending(null);
        refresh(v => v + 1);
        onChange();
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Action failed.');
    }
    finally {
        setBusy(false);
    } }
    async function more() { if (!next || busy)
        return; setBusy(true); try {
        const v = await call('getOwnerStayBookings', { stayId, after: next });
        setRows(old => [...old, ...v.rows]);
        setNext(v.next);
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load more.');
    }
    finally {
        setBusy(false);
    } }
    return <div className="space-y-3 border-t pt-4"><h3 className="font-bold">Manage bookings</h3><button className={input} disabled={busy} onClick={() => refresh(v => v + 1)}>Refresh bookings</button>{error && <p role="alert" className="text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}{rows.map(b => { const actions = b.status === 'awaiting_owner' ? [['approve', 'Approve request'], ['reject', 'Reject request']] : b.status === 'confirmed' ? [['arrival', 'Confirm Arrival'], ['early_arrival', 'Approve Early Arrival (no extra charge)'], ['no_show', 'Report no-show']] : ['checked_in', 'overstay'].includes(b.status) ? [['departure', 'Confirm Departure']] : []; return <div key={b.bookingId} className="space-y-2 rounded-lg border p-3 text-sm"><strong>{b.title} · {b.status}</strong><p>{fmt(b.startAt)} – {fmt(b.endAt)}</p><p>{b.guests} guest(s) · {b.unitIds.join(', ') || 'Entire property'}</p><div className="flex flex-wrap gap-2">{actions.map(([action, label]) => <button key={action} className={input} disabled={busy || !!pending} onClick={() => setPending({ bookingId: b.bookingId, action, label })}>{label}</button>)}</div></div>; })}{next && <button className={input} disabled={busy} onClick={() => void more()}>Load more</button>}{pending && <div role="alertdialog" aria-label="Confirm booking action" className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-[#302719] p-4"><p className="font-bold">{pending.label}?</p><p className="text-sm">{pending.action === 'early_arrival' ? 'Approve arrival now only if the booked inventory is free. The agreed price and checkout time will not change.' : 'Confirm this change to the booking record.'}</p><div className="mt-3 flex gap-2"><button className={input} disabled={busy} onClick={() => setPending(null)}>Cancel</button><button className="rounded-lg bg-[#09243E] px-4 py-2 text-white" disabled={busy} onClick={() => void confirm()}>Yes, confirm</button></div></div>}</div>;
}
const inventoryPlans = ['hourly', 'nightly', 'day24', 'weekly', 'monthly'];
function OwnerInventoryEditor({ stayId, onChange }) {
    const [config, setConfig] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
    useEffect(() => { let alive = true; call('getOwnerStayInventory', { stayId }).then(v => { if (alive)
        setConfig({ ...v, inventoryCategories: v.inventoryCategories.map(c => ({ ...c, label: c.label || c.id })), inventoryUnits: v.inventoryUnits.map(u => ({ ...u, active: u.active !== false })) }); }).catch(e => { if (alive)
        setError(e instanceof Error ? e.message : 'Inventory unavailable.'); }); return () => { alive = false; }; }, [stayId]);
    function category(i, patch) { setConfig(v => v ? { ...v, inventoryCategories: v.inventoryCategories.map((c, j) => i === j ? { ...c, ...patch } : c) } : v); }
    function unit(i, patch) { setConfig(v => v ? { ...v, inventoryUnits: v.inventoryUnits.map((u, j) => i === j ? { ...u, ...patch } : u) } : v); }
    async function save() { if (!config || busy || !window.confirm('Save inventory? Existing occupied bookings and blocks must be cleared first.'))
        return; setBusy(true); setError(''); setMessage(''); try {
        await call('saveOwnerStayInventory', { stayId, confirm: true, ...config });
        setMessage('Inventory saved.');
        onChange();
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Inventory could not be saved.');
    }
    finally {
        setBusy(false);
    } }
    return <div className="space-y-3 border-t pt-4"><h3 className="font-bold">Rooms and beds</h3><p className="text-sm text-slate-600 dark:text-muted-foreground">Set up what guests can book. You can change the setup once any affected bookings or calendar blocks have cleared.</p>{error && <p role="alert" className="text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}{message && <p role="status" className="text-sm text-green-700 dark:text-[#86EFAC]">{message}</p>}{config && <fieldset disabled={busy} className="space-y-3"><label className="grid gap-1 text-sm">What guests can book<select className={input} value={config.inventoryType} onChange={e => { const type = e.target.value; setConfig({ ...config, inventoryType: type, inventoryCategories: type === 'single' ? [] : config.inventoryCategories, inventoryUnits: type === 'single' ? [] : config.inventoryUnits.map(u => ({ ...u, capacity: type === 'beds' ? 1 : u.capacity })) }); }}><option value="single">Whole property</option><option value="multiple">Rooms or units</option><option value="beds">Individual beds</option></select></label>{config.inventoryType !== 'single' && <><h4 className="font-semibold">Categories</h4>{config.inventoryCategories.map((c, i) => <div key={i} className="space-y-2 rounded-lg border p-3"><label className="grid gap-1 text-sm">Category ID<input className={input} value={c.id} onChange={e => category(i, { id: e.target.value })}/></label><label className="grid gap-1 text-sm">Name<input className={input} value={c.label} onChange={e => category(i, { label: e.target.value })}/></label><div className="grid gap-2 sm:grid-cols-2">{inventoryPlans.map(k => <label key={k} className="grid gap-1 text-sm"><span><input type="checkbox" checked={c.plans[k] === true} onChange={e => category(i, { plans: { ...c.plans, [k]: e.target.checked } })}/> {k} (PKR)</span><input type="number" min="1" step="1" className={input} disabled={!c.plans[k]} value={c.ratesPkr[k] ?? ''} onChange={e => category(i, { ratesPkr: { ...c.ratesPkr, [k]: Number(e.target.value) } })}/></label>)}</div><button type="button" className={input} onClick={() => setConfig({ ...config, inventoryCategories: config.inventoryCategories.filter((_, j) => j !== i) })}>Remove category</button></div>)}<button type="button" className={input} onClick={() => setConfig({ ...config, inventoryCategories: [...config.inventoryCategories, { id: '', label: '', plans: {}, ratesPkr: {} }] })}>Add category</button><h4 className="font-semibold">Individual units</h4>{config.inventoryUnits.map((u, i) => <div key={i} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2"><label className="grid gap-1 text-sm">Unit ID<input className={input} value={u.id} onChange={e => unit(i, { id: e.target.value })}/></label><label className="grid gap-1 text-sm">Category<select className={input} value={u.categoryId} onChange={e => unit(i, { categoryId: e.target.value })}><option value="">Select category</option>{config.inventoryCategories.map((c, j) => <option key={j} value={c.id}>{c.label || c.id}</option>)}</select></label><label className="grid gap-1 text-sm">Capacity<input className={input} type="number" min="1" max="100" disabled={config.inventoryType === 'beds'} value={u.capacity} onChange={e => unit(i, { capacity: Number(e.target.value) })}/></label><label className="text-sm"><input type="checkbox" checked={u.active} onChange={e => unit(i, { active: e.target.checked })}/> Active</label><button type="button" className={input} onClick={() => setConfig({ ...config, inventoryUnits: config.inventoryUnits.filter((_, j) => j !== i) })}>Remove unit</button></div>)}<button type="button" className={input} onClick={() => setConfig({ ...config, inventoryUnits: [...config.inventoryUnits, { id: '', categoryId: '', capacity: 1, active: true }] })}>Add unit</button></>}<button type="button" className="block rounded-lg bg-[#09243E] px-4 py-2 text-white" onClick={() => void save()}>Save rooms and beds</button></fieldset>}</div>;
}
function OwnerReviews({ stayId }) {
    const [rows, setRows] = useState([]), [next, setNext] = useState(null), [opened, setOpened] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [draft, setDraft] = useState({});
    async function load(after) { setBusy(true); setError(''); try {
        const r = await listStayReviews(stayId, after);
        setRows(old => after ? [...old, ...r.rows] : r.rows);
        setNext(r.next);
        setOpened(true);
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to load reviews.');
    }
    finally {
        setBusy(false);
    } }
    async function reply(id) { setBusy(true); setError(''); try {
        const updated = await respondStayReview(id, draft[id] || '');
        setRows(old => old.map(r => r.reviewId === id ? updated : r));
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to respond.');
    }
    finally {
        setBusy(false);
    } }
    return <div className="space-y-3 border-t pt-4"><h3 className="font-bold">Guest reviews</h3><button className={input} disabled={busy} onClick={() => void load()}>{opened ? 'Refresh reviews' : 'Load reviews'}</button>{error && <p role="alert" className="text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}{opened && !rows.length && <p className="text-sm text-slate-500 dark:text-muted-foreground">No public reviews yet.</p>}{rows.map(r => <div key={r.reviewId} className="space-y-2 rounded-lg border p-3 text-sm"><strong>Verified guest · {r.average.toFixed(1)} / 5</strong><p className="break-words whitespace-pre-wrap">{r.comment}</p>{r.ownerResponse ? <p className="break-words whitespace-pre-wrap">Your response: {r.ownerResponse}</p> : <><textarea aria-label="Owner response" className={input + ' w-full'} maxLength={2000} value={draft[r.reviewId] || ''} onChange={e => setDraft(old => ({ ...old, [r.reviewId]: e.target.value }))}/><button className={input} disabled={busy || !draft[r.reviewId]?.trim()} onClick={() => { if (window.confirm('Publish this response? It cannot be edited.'))
        void reply(r.reviewId); }}>Publish response</button></>}</div>)}{next && <button className={input} disabled={busy} onClick={() => void load(next)}>Load more reviews</button>}</div>;
}
