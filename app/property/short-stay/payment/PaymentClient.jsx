'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged } from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { firebaseAuth } from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { getReservation, cancelReservation } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
import { useRemaining, clockText, secondary } from '@/components/PagesComponent/ShortStay/shared/ReservationDialog';
import { formatPkr } from '@/components/PagesComponent/ShortStay/core/stays-demo';
export default function PaymentClient() {
    const [b, setB] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [ask, setAsk] = useState(false);
    const seconds = useRemaining(b?.status === 'held' ? b : null);
    useEffect(() => { let alive = true; let generation = 0; const id = new URLSearchParams(window.location.search).get('bookingId'); if (!id) {
        setError('No reservation selected.');
        return;
    } const stop = onAuthStateChanged(firebaseAuth, u => { const current = ++generation; setB(null); if (!u) {
        setB(null);
        setError('Please sign in to view your reservation.');
        return;
    } getReservation(id).then(v => { if (alive && current === generation) {
        setB(v);
        setError('');
    } }).catch(e => { if (alive && current === generation)
        setError(e.message); }); }); return () => { alive = false; stop(); }; }, []);
    useEffect(() => { if (!b || !['held', 'awaiting_owner', 'expired'].includes(b.status))
        return; let active = true, loading = false; const refresh = async () => { if (document.visibilityState !== 'visible' || loading || !firebaseAuth.currentUser)
        return; loading = true; try {
        const v = await getReservation(b.bookingId);
        if (active) {
            setB(v);
            if (v.status !== b.status)
                window.dispatchEvent(new Event('cahubb-stay-reservation-change'));
        }
    }
    catch { /* keep last valid server state */ }
    finally {
        loading = false;
    } }; const timer = window.setInterval(() => { if (b.status !== 'expired' || Date.now() < b.expiresAt + 3600000)
        void refresh(); }, 15000); window.addEventListener('focus', refresh); return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); }; }, [b?.bookingId, b?.status]);
    async function cancel() { if (!b || busy)
        return; setBusy(true); try {
        setB(await cancelReservation(b.bookingId));
        setAsk(false);
        window.dispatchEvent(new Event("cahubb-stay-reservation-change"));
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to cancel.');
    }
    finally {
        setBusy(false);
    } }
    return <main className="min-h-[65vh] bg-[#F8F9FB] px-4 py-8 text-[#09243E] sm:px-6 dark:bg-background dark:text-foreground"><div className="mx-auto max-w-5xl"><Link href="/property/short-stay" className="text-sm font-semibold text-slate-600 dark:text-muted-foreground">← Back to Short Stays</Link><h1 className="my-5 text-2xl font-extrabold sm:text-3xl">Complete your payment</h1><p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm">Payment processing is not connected. Do not transfer funds.</p>{error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}{!b ? !error && <p>Loading reservation…</p> : b.status === 'awaiting_owner' ? <div className="rounded-2xl border bg-white p-6 dark:bg-card dark:text-foreground">Awaiting owner approval. No payment has been taken. <Link className="font-semibold underline" href="/property/short-stay/requests">My bookings</Link></div> : ['confirmed', 'checked_in', 'overstay', 'completed'].includes(b.status) ? <div className="rounded-2xl border bg-white p-6 dark:bg-card dark:text-foreground"><h2 className="font-bold text-green-700">Booking confirmed</h2><p>Booking ID: {b.bookingId}</p>{b.paymentStatus === 'paid' && <p className="mt-2 font-semibold text-green-700">Payment verified via WhatsApp{typeof b.paidAmountPkr === 'number' ? ` · ${formatPkr(b.paidAmountPkr)}` : ''}</p>}<Link className="font-semibold underline" href="/property/short-stay/requests">View My Bookings</Link></div> : b.status !== 'held' || seconds === 0 ? <div className="rounded-2xl border bg-white p-6 dark:bg-card dark:text-foreground">{b.status === 'cancelled' ? 'Booking cancelled.' : 'Reservation expired or no longer payable.'}<p className="mt-2 break-all text-sm">Booking ID: {b.bookingId}</p><p className="mt-2 text-sm">If you already transferred funds, contact support with this booking ID. Do not transfer again.</p></div> : <><div className="mb-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-border dark:bg-card dark:text-foreground"><div><h2 className="font-extrabold">Booking Reserved</h2><p className="text-sm text-slate-600 dark:text-muted-foreground">Time remaining to complete payment</p></div><strong className="text-3xl tabular-nums">{clockText(seconds)}</strong></div><div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]"><section className="order-2 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 lg:order-1 dark:border-border dark:bg-card dark:text-foreground"><h2 className="text-lg font-extrabold">Payment Method</h2><PaymentMethods booking={b} seconds={seconds}/></section><section className="order-1 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 lg:order-2 dark:border-border dark:bg-card dark:text-foreground"><h2 className="text-lg font-extrabold">Booking Summary</h2><p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">Room subtotal is payable only if no additional charges apply. Support must verify before payment.</p><p className="mt-3 font-bold">{b.title}</p><p className="text-sm text-slate-500 dark:text-muted-foreground">{b.area}, {b.city}</p><dl className="mt-4 space-y-3 text-sm">{[['Check-in', b.checkIn + (b.checkInTime ? ' ' + b.checkInTime + ' PKT' : '')], ['Check-out', b.checkOut + (b.checkOutTime ? ' ' + b.checkOutTime + ' PKT' : '')], ['Guests', b.guests], ['Duration', b.durationMinutes !== undefined ? `${Math.floor(b.durationMinutes / 60)}h ${b.durationMinutes % 60}m` : `${b.nights} nights`], ['Room subtotal', formatPkr(b.subtotalPkr)], ['Cleaning fee', formatPkr(b.cleaningFeePkr ?? 0)], ['Extra guest fee (quoted; applicability not finalized)', formatPkr(b.extraGuestFeePkr ?? 0)], ['Refundable deposit', formatPkr(b.refundableDepositPkr ?? 0)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-t border-slate-100 pt-3 dark:border-border"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl></section></div><div className="mt-6 text-center">{ask ? <><p className="mb-3 text-sm">Cancel and release your reservation immediately?</p><button className={secondary} disabled={busy} onClick={() => setAsk(false)}>Keep Booking</button> <button className={secondary + ' text-red-700'} disabled={busy} onClick={() => void cancel()}>Yes, Cancel Booking</button></> : <button className={secondary + ' text-red-700'} onClick={() => setAsk(true)}>Cancel Booking</button>}</div></>}</div></main>;
}
function PaymentMethods({ booking: b, seconds }) {
    const hasFees = [b.cleaningFeePkr, b.extraGuestFeePkr, b.refundableDepositPkr].some(v => v != null && v !== 0);
    const message = ['Hello CA HUBB, I would like to pay for my Short Stay reservation.', 'Booking ID: ' + b.bookingId, 'Property: ' + b.title, 'Check-in: ' + b.checkIn + ' ' + (b.checkInTime || '') + ' PKT', 'Check-out: ' + b.checkOut + ' ' + (b.checkOutTime || '') + ' PKT', 'Guests: ' + b.guests, 'Room subtotal: ' + formatPkr(b.subtotalPkr), 'Please verify the availability and payable amount before I transfer funds.'].join('\n');
    const whatsapp = '/property/short-stay/payment' /* Payment support unavailable until CA HUBB integration */;
    return <div className="mt-4 space-y-3 rounded-xl border border-[#ECAE40] bg-[#FCFAF5] p-4"><h3 className="font-bold">WhatsApp Assisted Payment</h3><p className="text-sm">Booking ID: <strong className="break-all">{b.bookingId}</strong></p><p className="text-sm text-slate-600 dark:text-muted-foreground">Contact support with your booking ID. Transfer only after our team confirms the amount and availability. Your booking is confirmed only after an administrator verifies the received payment.</p>{hasFees ? <p role="alert" className="text-sm text-red-700">Additional charges are not finalized. Do not transfer funds for this reservation.</p> : seconds !== null && seconds > 0 && <button disabled type="button" className="block w-full rounded-xl bg-slate-200 px-4 py-3 text-center font-bold">WhatsApp payment unavailable</button>}<p className="text-xs text-slate-500 dark:text-muted-foreground">Opening WhatsApp does not extend your hold. Online payment and direct bank forms are disabled.</p></div>;
}
