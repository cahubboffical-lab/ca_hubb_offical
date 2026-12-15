"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { reviewStayPackagePayment } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
export default function ShortStayPaymentReview() {
    const [payments, setPayments] = useState(null);
    const [openProof, setOpenProof] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    async function run(action, id) {
        if (busy)
            return;
        setBusy(true);
        setError("");
        try {
            const result = await reviewStayPackagePayment(action, id);
            if (action === "list")
                setPayments(result.payments ?? []);
            if (action === "proof" && id && result.proof)
                setOpenProof({ id, source: result.proof });
            if (action === "approve" || action === "reject") {
                setPayments((current) => current?.filter((item) => item.id !== id) ?? null);
                setOpenProof(null);
            }
        }
        catch (error) {
            setError(error instanceof Error ? error.message : "Unable to review the payment request.");
        }
        finally {
            setBusy(false);
        }
    }
    return (<section aria-labelledby="stay-payment-review" className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="stay-payment-review" className="font-bold">Review Short Stay payments</h2>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void run("list")}>
          {payments ? "Refresh requests" : "Load requests"}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {payments?.length === 0 && <p className="text-sm text-muted-foreground">No pending requests.</p>}
      {payments?.map((payment) => (<article key={payment.id} className="space-y-3 rounded-xl border border-border p-4">
          <div>
            <h3 className="font-semibold">{payment.planName} · PKR {payment.amount.toLocaleString("en-PK")}</h3>
            <p className="break-all text-xs text-muted-foreground">{payment.billingPeriod} · Account {payment.uid}</p>
          </div>
          {openProof?.id === payment.id && (
            // eslint-disable-next-line @next/next/no-img-element -- Authenticated proof response.
            <img src={openProof.source} alt="Submitted bank transfer proof" className="max-h-96 rounded-lg object-contain"/>)}
          <div className="flex flex-wrap gap-2">
            {payment.hasProof && (<Button type="button" variant="outline" disabled={busy} onClick={() => void run("proof", payment.id)}>
                View proof
              </Button>)}
            <Button type="button" disabled={busy || (payment.hasProof && openProof?.id !== payment.id)} onClick={() => { if (window.confirm("Approve this request and activate the Short Stay package?"))
            void run("approve", payment.id); }}>
              Approve and activate
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => { if (window.confirm("Reject this Short Stay package request?"))
            void run("reject", payment.id); }}>
              Reject
            </Button>
          </div>
        </article>))}
    </section>);
}
