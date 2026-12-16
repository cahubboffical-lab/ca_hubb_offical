"use client";
import { useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { openStayRequestChat } from "@/components/PagesComponent/ShortStay/core/offlineBackend";
export function StayRequestChatButton({ request, userId, label }) {
    const opening = useRef(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    if (request.status !== "pending" && request.status !== "approved")
        return null;
    async function openChat() {
        if (opening.current)
            return;
        opening.current = true;
        setBusy(true);
        setError("");
        try {
            const chatId = await openStayRequestChat(request, userId);
            window.location.assign(`/chat?chatId=${chatId}`);
        }
        catch (error) {
            console.error("Could not open stay request chat", error);
            setError("Couldn't open messages. Please try again.");
            opening.current = false;
            setBusy(false);
        }
    }
    return (<div className="mt-4">
      <button type="button" onClick={() => void openChat()} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-[#09243E] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
        <MessageCircle aria-hidden="true" className="size-4"/>
        {busy ? "Opening messages…" : label}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-[#FCA5A5]">{error}</p>}
    </div>);
}
