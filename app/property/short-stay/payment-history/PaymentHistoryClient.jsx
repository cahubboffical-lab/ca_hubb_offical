"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    onAuthStateChanged,
    firebaseAuth
} from "@/components/PagesComponent/ShortStay/core/offlineAuth";
import {
    readStayDashboard
} from "@/components/PagesComponent/ShortStay/core/offlineBackend";

const button = "rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50 dark:bg-card dark:border-border dark:text-foreground";

function History({ section }) {
    const [rows, setRows] = useState([]);
    const [next, setNext] = useState(null);
    const [busy, setBusy] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        setBusy(true);
        setError("");
        setRows([]);
        setNext(null);

        readStayDashboard(section, {
            signal: controller.signal
        }).then(result => {
            if (!controller.signal.aborted) {
                setRows(result.rows);
                setNext(result.next);
            }
        }).catch(() => {
            if (!controller.signal.aborted)
                setError("Unable to load records. Please retry.");
        }).finally(() => {
            if (!controller.signal.aborted)
                setBusy(false);
        });

        return () => controller.abort();
    }, [section, revision]);

    async function loadMore() {
        if (!next || busy) return;

        setBusy(true);
        setError("");

        try {
            const result = await readStayDashboard(
                section, { page: next }
            );

            setRows(old => [...old, ...result.rows]);
            setNext(result.next);
        } catch {
            setError("Unable to load more records.");
        } finally {
            setBusy(false);
        }
    }

    const filtered = rows.filter(row =>
        [
            row.reference,
            row.id,
            row.status,
            row.reservation_reference
        ].join(" ").toLowerCase()
         .includes(search.toLowerCase().trim())
    );

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <input
                    aria-label="Search records"
                    placeholder="Search reference or status"
                    className="min-w-0 flex-1 rounded-xl border bg-white p-3 text-sm dark:bg-card"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <button
                    className={button}
                    disabled={busy}
                    onClick={() => setRevision(n => n + 1)}
                >
                    Refresh
                </button>
            </div>

            {busy && <p role="status">Loading records...</p>}

            {error && (
                <p role="alert" className="text-red-700">
                    {error}
                </p>
            )}

            {!busy && !error && !filtered.length && (
                <p className="rounded-xl bg-white p-5 text-sm dark:bg-card">
                    {section === "guestPayments"
                        ? "No matching payment records."
                        : "No matching refund records."}
                </p>
            )}

            {filtered.map((row, index) => (
                <article
                    key={row.reference ?? row.id ?? index}
                    className="space-y-3 rounded-2xl border bg-white p-5 dark:border-border dark:bg-card"
                >
                    <div className="flex flex-wrap justify-between gap-2">
                        <h2 className="font-bold">
                            {section === "guestPayments"
                                ? "Stay payment"
                                : "Stay refund"}
                        </h2>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 capitalize">
                            {String(row.status ?? "Unavailable").replace(/_/g, " ")}
                        </span>
                    </div>

                    <p className="break-all text-xs text-slate-500">
                        Reference: {row.reference ?? row.id ?? "Unavailable"}
                    </p>

                    {row.amount != null && (
                        <p className="text-xl font-bold">
                            {row.currency ?? ""} {row.amount}
                        </p>
                    )}

                    {row.created_at && (
                        <p className="text-sm text-slate-500">
                            Created: {row.created_at}
                        </p>
                    )}

                    <Link
                        className={button}
                        href="/property/short-stay/requests"
                    >
                        My Bookings
                    </Link>
                </article>
            ))}

            {next && (
                <button
                    className={button}
                    disabled={busy}
                    onClick={loadMore}
                >
                    Load more records
                </button>
            )}
        </section>
    );
}

export default function CustomerPaymentHistory() {
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);
    const [section, setSection] = useState("guestPayments");

    useEffect(() => onAuthStateChanged(firebaseAuth, u => {
        setUser(u);
        setReady(true);
    }), []);

    return (
        <main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#09243E] dark:bg-background dark:text-foreground">
            <div className="mx-auto max-w-3xl space-y-5">
                <div className="flex flex-wrap gap-3 text-sm font-semibold text-[#AC7419]">
                    <Link href="/property/short-stay">
                        Short Stays
                    </Link>
                    <Link href="/property/short-stay/requests">
                        My Bookings
                    </Link>
                </div>

                <h1 className="text-3xl font-extrabold">
                    Payment History
                </h1>

                <p className="text-sm text-slate-600 dark:text-muted-foreground">
                    View your Short Stay payment and refund records.
                </p>

                {!ready ? (
                    <p>Checking your account...</p>
                ) : user ? (
                    <>
                        <div className="flex gap-2">
                            {[
                                ["guestPayments", "Payments"],
                                ["guestRefunds", "Refunds"]
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    aria-pressed={section === value}
                                    className={section === value
                                        ? "rounded-xl bg-[#09243E] px-4 py-2 text-sm font-semibold text-white"
                                        : button}
                                    onClick={() => setSection(value)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <History
                            key={user.uid + section}
                            section={section}
                        />
                    </>
                ) : (
                    <p>
                        Please <Link
                            className="font-bold underline"
                            href="/property/short-stay/sign-in"
                        >sign in</Link> to see your payments.
                    </p>
                )}
            </div>
        </main>
    );
}