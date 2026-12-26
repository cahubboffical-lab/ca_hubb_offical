"use client";

export default function LiveStayRecords({ result, type }) {
    if (result.loading)
        return <p className="text-sm">Loading records...</p>;

    if (result.error)
        return <p role="alert">{result.error}</p>;

    if (!result.rows.length)
        return <p className="text-sm text-slate-500">
            {type === "property"
                ? "No properties submitted yet."
                : "No reservations yet."}
        </p>;

    return (
        <div className="space-y-3">
            {result.rows.map((record, index) => (
                <article
                    key={record.reference ?? record.id ?? index}
                    className="rounded-xl border p-4"
                >
                    <h3 className="font-bold">
                        {type === "property"
                            ? record.title ?? "Property"
                            : record.stay?.title ?? "Reservation"}
                    </h3>

                    <p className="text-sm">
                        Reference: {record.reference ?? record.id ?? "Unavailable"}
                    </p>

                    <p className="text-sm capitalize">
                        Status: {String(record.status ?? "Unavailable").replace(/_/g, " ")}
                    </p>

                    {record.check_in_at && (
                        <p className="text-sm">
                            Check-in: {record.check_in_at}
                        </p>
                    )}

                    {record.check_out_at && (
                        <p className="text-sm">
                            Check-out: {record.check_out_at}
                        </p>
                    )}

                    {record.total_amount != null && (
                        <p className="font-semibold">
                            {record.currency ?? ""} {record.total_amount}
                        </p>
                    )}
                </article>
            ))}

            {result.next && (
                <p className="text-sm">
                    Additional records are available.
                    Pagination is pending.
                </p>
            )}
        </div>
    );
}