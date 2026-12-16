'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { getFunctions, httpsCallable } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
import app, { firebaseAuth } from '@/components/PagesComponent/ShortStay/core/offlineAuth';
const read = async (after) => (await httpsCallable(getFunctions(app, 'us-central1'), 'listMyStayPaymentHistory')(after ? { after } : {})).data;
const date = (n) => new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Karachi' }).format(n) + ' PKT';
const money = (n) => 'PKR ' + n.toLocaleString('en-PK');
const button = 'rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50 dark:bg-card dark:border-border dark:text-foreground';
function receiptDownload(r) { const text = ['CA HUBB — Verified payment record', 'Booking ID: ' + r.bookingId, 'Stay: ' + r.title, 'Check-in: ' + r.checkIn, 'Check-out: ' + r.checkOut, 'Amount received: ' + money(r.amountPkr), 'Method: WhatsApp-assisted payment', 'Verified: ' + date(r.verifiedAt), 'This is a payment acknowledgement, not a tax invoice.'].join('\n'); const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'CAHUBB-receipt-' + r.bookingId + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function History() {
    const [rows, setRows] = useState([]), [next, setNext] = useState(null), [busy, setBusy] = useState(true), [error, setError] = useState(''), [search, setSearch] = useState(''), [status, setStatus] = useState('all');
    useEffect(() => { let live = true; read().then(p => { if (live) {
        setRows(p.rows);
        setNext(p.next);
    } }).catch(() => { if (live)
        setError('Unable to load payment history. Please retry.'); }).finally(() => { if (live)
        setBusy(false); }); return () => { live = false; }; }, []);
    async function load(more = false) { setBusy(true); setError(''); try {
        const p = await read(more ? next ?? undefined : undefined);
        setRows(old => more ? [...old, ...p.rows] : p.rows);
        setNext(p.next);
    }
    catch {
        setError('Unable to load payment history. Please retry.');
    }
    finally {
        setBusy(false);
    } }
    const filtered = rows.filter(r => (status === 'all' || r.bookingStatus === status) && `${r.title} ${r.bookingId}`.toLowerCase().includes(search.toLowerCase().trim())).sort((a, b) => b.verifiedAt - a.verifiedAt);
    return <section className="space-y-4"><div className="flex flex-wrap items-center gap-2"><input aria-label="Search payments" placeholder="Search booking ID or stay" className="min-w-0 flex-1 rounded-xl border bg-white p-3 text-sm dark:bg-card dark:text-foreground" value={search} onChange={e => setSearch(e.target.value)}/><select aria-label="Booking status" className={button} value={status} onChange={e => setStatus(e.target.value)}><option value="all">All booking statuses</option>{Array.from(new Set(rows.map(r => r.bookingStatus))).map(s => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}</select><button className={button} disabled={busy} onClick={() => void load()}>Refresh</button></div><p className="text-sm text-slate-600 dark:text-muted-foreground">Gross received in matching loaded records: <strong>{money(filtered.reduce((s, r) => s + r.amountPkr, 0))}</strong></p>{busy && <p role="status">Loading payment history…</p>}{error && <p role="alert" className="text-red-700">{error}</p>}{!busy && !error && !filtered.length && <p className="rounded-xl bg-white p-5 text-sm dark:bg-card dark:text-foreground">{next ? 'No matching verified payments in this batch. Load more to continue.' : 'No matching verified payments in loaded records.'}</p>}{filtered.map(r => <article key={r.bookingId} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-border dark:bg-card dark:text-foreground"><div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold">{r.title || 'Short Stay'}</h2><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">Payment verified</span></div><p className="break-all text-xs text-slate-500 dark:text-muted-foreground">Booking ID: {r.bookingId}</p><p className="text-sm">{r.checkIn} – {r.checkOut} · {r.bookingStatus.replaceAll('_', ' ')}</p><p className="text-xl font-bold">{money(r.amountPkr)}</p><p className="text-sm text-slate-600 dark:text-muted-foreground">WhatsApp · {date(r.verifiedAt)}</p><div className="flex flex-wrap gap-2"><button className={button} onClick={() => receiptDownload(r)}>Download receipt</button><Link className={button} href="/property/short-stay/requests">My Bookings</Link><a className={button} href={'/contact-us'} target="_blank" rel="noopener noreferrer">Contact support</a></div></article>)}{next && <button className={button} disabled={busy} onClick={() => void load(true)}>Load more payments</button>}</section>;
}
export default function CustomerPaymentHistory() { const [user, setUser] = useState(null), [ready, setReady] = useState(false); useEffect(() => onAuthStateChanged(firebaseAuth, u => { setUser(u); setReady(true); }), []); return <main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#09243E] dark:bg-background dark:text-foreground"><div className="mx-auto max-w-3xl space-y-5"><div className="flex flex-wrap gap-3 text-sm font-semibold text-[#AC7419]"><Link href="/property/short-stay">← Short Stays</Link><Link href="/property/short-stay/requests">My Bookings</Link></div><h1 className="text-3xl font-extrabold">Payment History</h1><p className="rounded-xl bg-amber-50 p-4 text-sm">Verified payment records are not connected. No payment has been collected.</p><p className="text-sm text-slate-600 dark:text-muted-foreground">Your verified WhatsApp payments. Refund processing is not available here.</p>{!ready ? <p>Checking your account…</p> : user ? <History key={user.uid}/> : <p>Please <Link className="font-bold underline" href="/property/short-stay/sign-in">sign in</Link> to see your payments.</p>}</div></main>; }
