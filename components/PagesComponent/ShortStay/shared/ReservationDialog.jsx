'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { reserveStay, cancelReservation } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
import { formatPkr } from '@/components/PagesComponent/ShortStay/core/stays-demo';
import { Clock, Check } from 'lucide-react';
export function useRemaining(b) { const [seconds, setSeconds] = useState(null); useEffect(() => { if (!b)
    return; const start = performance.now(); const tick = () => setSeconds(Math.max(0, Math.ceil((b.expiresAt - b.serverNow - (performance.now() - start)) / 1000))); tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer); }, [b]); return seconds ?? (b ? Math.max(0, Math.ceil((b.expiresAt - b.serverNow) / 1000)) : 0); }
export const clockText = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
export const primary = 'rounded-full bg-[#09243E] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#173E69] disabled:opacity-50';
export const secondary = 'rounded-full border border-slate-200 px-5 py-3.5 text-sm font-semibold text-[#09243E] disabled:opacity-50';
export default function ReservationDialog({ data, quote, onClose }) {
    const router = useRouter(), dialog = useRef(null), pending = useRef(false);
    const [booking, setBooking] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState('');
    const manual = booking?.status === 'awaiting_owner';
    useEffect(() => { dialog.current?.showModal(); }, []);
    async function confirm() { if (pending.current)
        return; pending.current = true; setBusy(true); setError(''); try {
        setBooking(await reserveStay(data));
        window.dispatchEvent(new Event("cahubb-stay-reservation-change"));
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to reserve.');
    }
    finally {
        pending.current = false;
        setBusy(false);
    } }
    async function cancel() { if (!booking) {
        onClose();
        return;
    } if (pending.current)
        return; pending.current = true; setBusy(true); try {
        await cancelReservation(booking.bookingId);
        window.dispatchEvent(new Event("cahubb-stay-reservation-change"));
        onClose();
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to cancel.');
    }
    finally {
        pending.current = false;
        setBusy(false);
    } }
    return <dialog ref={dialog} onCancel={e => { e.preventDefault(); if (!booking && !busy)
        onClose(); }} className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[420px] rounded-2xl border border-slate-200 bg-white p-6 text-center text-[#09243E] shadow-xl backdrop:bg-slate-900/50 dark:border-border dark:bg-card dark:text-foreground"><div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#FFF8E8] dark:bg-[#302719]">{booking ? <Check className="size-7"/> : <Clock className="size-7"/>}</div><h2 className="text-xl font-extrabold">{booking ? (manual ? 'Awaiting Owner Approval' : 'Booking Reserved') : 'Confirm Reservation'}</h2><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-muted-foreground">{booking ? (manual ? 'Your request is awaiting owner approval. Check My Bookings for updates. No payment has been taken.' : 'Your unpaid hold can be viewed on the payment page.') : 'If owner approval is required, wait for approval before payment. An approved unpaid hold has a 30-minute payment window.'}</p>{!booking && <div className="mt-4 rounded-xl bg-slate-50 p-3 text-left text-sm dark:bg-card"><p>{data.checkIn} {data.checkInTime} → {data.checkOut} {data.checkOutTime} (PKT)</p><p className="mt-1">Duration: {Math.floor(quote.durationMinutes / 60)}h {quote.durationMinutes % 60}m</p><p className="mt-1 font-bold">Room subtotal: {formatPkr(quote.subtotalPkr)}</p>{quote.cleaningFeePkr > 0 && <p>Cleaning fee: {formatPkr(quote.cleaningFeePkr)}</p>}{quote.refundableDepositPkr > 0 && <p>Refundable deposit: {formatPkr(quote.refundableDepositPkr)}</p>}{quote.extraGuestFeePkr > 0 && <p>Extra guest fee may apply; final total not calculated.</p>}</div>}{error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}<div className="mt-6 grid gap-3">{booking ? <><button className={primary} disabled={busy} onClick={() => router.push(manual ? '/property/short-stay/requests' : '/property/short-stay/payment?bookingId=' + encodeURIComponent(booking.bookingId))}>{manual ? 'My Bookings' : 'Proceed to Payment'}</button><button className={secondary} disabled={busy} onClick={() => void cancel()}>Cancel Reservation</button><button className={secondary} disabled={busy} onClick={onClose}>Close</button></> : <div className="grid grid-cols-2 gap-3"><button className={secondary} disabled={busy} onClick={onClose}>Cancel</button><button className={primary} disabled={busy} onClick={() => void confirm()}>{busy ? 'Confirming…' : 'Confirm'}</button></div>}</div></dialog>;
}
