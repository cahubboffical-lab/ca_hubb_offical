"use client";
import {useEffect,useState} from "react";
import {readStayDashboard} from "@/components/PagesComponent/ShortStay/core/offlineBackend";
const button="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50";
export default function BookingHistoryPanel() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");

        readStayDashboard("notifications", {
            signal: controller.signal
        }).then(result => {
            if (!controller.signal.aborted)
                setRows(result.rows);
        }).catch(() => {
            if (!controller.signal.aborted)
                setError("Unable to load notifications.");
        }).finally(() => {
            if (!controller.signal.aborted)
                setLoading(false);
        });

        return () => controller.abort();
    }, [revision]);

    return (
        <section className="space-y-3 border-t pt-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                    Notifications
                </h2>
                <button
                    type="button"
                    className={button}
                    disabled={loading}
                    onClick={() => setRevision(n => n + 1)}
                >
                    Refresh
                </button>
            </div>

            {loading && <p>Loading notifications...</p>}

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

            {!loading && !error && !rows.length && (
                <p className="text-sm text-slate-500">
                    No notifications yet.
                </p>
            )}

            {rows.map((row, index) => (
                <article
                    key={row.id ?? row.reference ?? index}
                    className="rounded-xl border bg-white p-3 text-sm dark:bg-card"
                >
                    <p className="font-semibold">
                        {typeof row.title === "string"
                            ? row.title
                            : typeof row.new_status === "string"
                                ? "Reservation: " + row.new_status.replace(/_/g, " ")
                                : "Booking notification"}
                    </p>

                    {typeof row.message === "string" && (
                        <p className="mt-1">{row.message}</p>
                    )}

                    {row.reference&&<p className="text-xs break-all">{row.reference}</p>}
                    {row.created_at && (
                        <p className="mt-2 text-xs text-slate-500">
                            {row.created_at}
                        </p>
                    )}
                </article>
            ))}
        </section>
    );
}

