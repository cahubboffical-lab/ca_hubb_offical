"use client";

import Link from "next/link";
import ShortStayAssistant from "./host/ShortStayAssistant";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { userSignUpData, getIsLoggedIn } from "@/redux/reducer/authSlice";
import Api from "@/api/AxiosInterceptors";
import SmartStayDraftGate from "./host/SmartStayDraftGate";
import {
    checkStayAccess,
    allowed,
    denial,
    planUrl
} from "./core/staySubscription.mjs";

export default function HostGate({mode}) {
    const user = useSelector(userSignUpData);
    const loggedIn = useSelector(getIsLoggedIn);
    const owner = user?.id;

    const [result, setResult] = useState(null);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        if (!loggedIn || owner == null) return;

        const controller = new AbortController();
        let active = true;

        setResult(null);

        checkStayAccess(Api, owner, controller.signal)
            .then(state => {
                if (active) setResult({ owner, retry, state });
            })
            .catch(() => {
                if (active) setResult({
                    owner, retry, state: "error"
                });
            });

        return () => {
            active = false;
            controller.abort();
        };
    }, [loggedIn, owner, retry]);

    if (!loggedIn || owner == null) {
        return (
            <div className="container py-12">
                <h1 className="text-2xl font-bold">
                    Sign in to add a Short Stay
                </h1>
                <p className="mt-3">
                    Use the existing CA HUBB login in the header.
                </p>
            </div>
        );
    }

    if (!result || result.owner !== owner || result.retry !== retry) {
        return (
            <div className="container py-16 text-center">
                Checking your Short Stay listing allowance...
            </div>
        );
    }

    if (result.state === "error") {
        return (
            <div className="container py-16 text-center">
                <h2 className="text-xl font-bold">
                    Unable to verify your listing allowance
                </h2>
                <p className="mt-3">
                    Please try again.
                </p>
                <button
                    onClick={() => setRetry(v => v + 1)}
                    className="mt-5 rounded-xl bg-[#09243E] px-6 py-3 text-white"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!allowed(result.state)) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center p-5">
                <div role="dialog"
                    aria-labelledby="stay-subscription-title"
                    className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-xl dark:bg-card">

                    <h2 id="stay-subscription-title"
                        className="text-2xl font-bold">
                        Short Stay Subscription Required
                    </h2>

                    <p className="mt-4 text-sm text-muted-foreground">
                        {denial(result.state)}
                    </p>

                    {result.state !== "pending" && (
                        <Link href={planUrl}
                            className="mt-6 block rounded-xl bg-[#09243E] px-5 py-3 font-bold text-white">
                            Buy Short Stay Package
                        </Link>
                    )}

                    <button
                        onClick={() => setRetry(v => v + 1)}
                        className="mt-4 block w-full rounded-xl border px-5 py-3">
                        Check Subscription Status
                    </button>

                    <Link href="/property/short-stay"
                        className="mt-4 inline-block text-sm underline">
                        Back to Short Stay
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-6">
            {mode === "chat" || mode === "voice" ? <ShortStayAssistant key={String(owner)+mode} mode={mode} /> : <SmartStayDraftGate key={String(owner)} />}
        </div>
    );
}