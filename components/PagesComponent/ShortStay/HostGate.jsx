"use client";
import StayAccess from "./StayAccess";
import Link from "next/link";
import { useSelector } from "react-redux";
import { userSignUpData, getIsLoggedIn } from "@/redux/reducer/authSlice";
import SmartStayDraftGate from "./host/SmartStayDraftGate";
export default function HostGate() { const user = useSelector(userSignUpData); const loggedIn = useSelector(getIsLoggedIn); if (!loggedIn || user?.id == null)
    return <div className="container py-12"><h1 className="text-2xl font-bold">Sign in to add a Short Stay</h1><p className="mt-3">Use the existing CA HUBB login in the header.</p><Link href="/property/short-stay" className="mt-4 inline-block underline">Back to Short Stay</Link></div>; return <div className="container py-6"><p className="mb-4 rounded-xl border bg-amber-50 p-3 text-sm">Drafts are saved locally in this browser for your account. Publishing is not connected. Avoid saving private details on shared devices.</p><StayAccess key={String(user.id)} owner={String(user.id)}><SmartStayDraftGate /></StayAccess></div>; }
