'use client';
import { useEffect, useState } from 'react';
import { getFunctions, httpsCallable } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
import app from '@/components/PagesComponent/ShortStay/core/offlineAuth';
import { listStayReviews } from '@/components/PagesComponent/ShortStay/core/offlineBackend';
export default function VerifiedStayReviews({ stayId }) {
    const [rows, setRows] = useState([]), [next, setNext] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState('');
    const [summary, setSummary] = useState(null);
    useEffect(() => { let live = true; setSummary(null); httpsCallable(getFunctions(app, 'us-central1'), 'getStayReviewSummary')({ stayId }).then(r => { if (live)
        setSummary(r.data); }).catch(() => { }); return () => { live = false; }; }, [stayId]);
    useEffect(() => { let live = true; setRows([]); setNext(null); setLoading(true); setError(''); listStayReviews(stayId).then(r => { if (live) {
        setRows(r.rows);
        setNext(r.next);
    } }).catch(e => { if (live)
        setError(e instanceof Error ? e.message : 'Unable to load reviews.'); }).finally(() => { if (live)
        setLoading(false); }); return () => { live = false; }; }, [stayId]);
    async function more() { if (!next || loading)
        return; setLoading(true); setError(''); try {
        const p = await listStayReviews(stayId, next);
        setRows(old => [...old, ...p.rows]);
        setNext(p.next);
    }
    catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to load more reviews.');
    }
    finally {
        setLoading(false);
    } }
    return <section className="mx-auto my-8 max-w-6xl px-4 text-[#09243E] dark:text-foreground" aria-label="Verified stay reviews"><h2 className="mb-4 text-xl font-bold">Verified stay reviews</h2>{summary && <p className="mb-3 text-sm font-semibold">{summary.average === null ? "No ratings yet" : `${summary.average.toFixed(1)} / 5 · ${summary.count} verified review(s)`}</p>}{loading && <p className="text-sm">Loading reviews…</p>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}{!loading && !error && !rows.length && <p className="text-sm text-slate-500 dark:text-muted-foreground">No verified reviews yet.</p>}<div className="grid gap-3 sm:grid-cols-2">{rows.map(r => <article className="rounded-xl border border-slate-200 bg-white p-4 dark:border-border dark:bg-card dark:text-foreground" key={r.reviewId}><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">Verified guest</p><p className="font-bold">{r.average.toFixed(1)} / 5</p></div><p className="mt-2 text-xs text-slate-500 dark:text-muted-foreground">{new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeZone: 'Asia/Karachi' }).format(r.createdAt)}</p>{r.comment && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{r.comment}</p>}{r.ownerResponse && <div className="mt-3 rounded bg-slate-50 p-3 text-sm dark:bg-background dark:text-foreground"><p className="font-semibold">Owner response</p><p className="whitespace-pre-wrap break-words">{r.ownerResponse}</p></div>}</article>)}</div>{next && <button disabled={loading} className="mt-4 rounded-lg border px-4 py-2 text-sm font-semibold" onClick={() => void more()}>Load more reviews</button>}</section>;
}
