'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged } from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { firebaseAuth } from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { getMyReservations } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
// Only the guest can recover their unpaid holds.
export default function ActiveReservationBanner({ stayId }) {
    const [bookings, setBookings] = useState([]);
    useEffect(() => {
        let alive = true, generation = 0;
        const load = async () => {
            const current = ++generation;
            if (!firebaseAuth.currentUser) {
                if (alive)
                    setBookings([]);
                return;
            }
            try {
                const b = await getMyReservations();
                if (alive && current === generation)
                    setBookings(b);
            }
            catch {
                if (alive && current === generation)
                    setBookings([]);
            }
        };
        const stop = onAuthStateChanged(firebaseAuth, () => { setBookings([]); void load(); });
        const refresh = () => void load();
        window.addEventListener('focus', refresh);
        window.addEventListener('pageshow', refresh);
        window.addEventListener('cahubb-stay-reservation-change', refresh);
        return () => { alive = false; generation++; stop(); window.removeEventListener('focus', refresh); window.removeEventListener('pageshow', refresh); window.removeEventListener('cahubb-stay-reservation-change', refresh); };
    }, []);
    return <>{bookings.filter(b => !stayId || b.stayId === stayId).map(b => <HoldBanner key={b.bookingId} booking={b}/>)}</>;
}
function HoldBanner({ booking }) {
    if (booking.status !== "held" || booking.expiresAt <= booking.serverNow)
        return null;
    return <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ECAE40]/40 bg-[#FFF8E8] p-3 text-[#09243E] dark:bg-[#302719] dark:text-foreground"><div><p className="text-sm font-bold">Your active unpaid reservation</p><p className="text-xs text-slate-600 dark:text-muted-foreground">{booking.title}</p></div><Link className="rounded-full bg-[#09243E] px-4 py-2 text-xs font-bold text-white" href="/property/short-stay/requests">View booking</Link></div>;
}
