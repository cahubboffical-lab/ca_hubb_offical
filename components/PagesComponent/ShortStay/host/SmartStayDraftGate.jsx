"use client";
import { draftKey } from "../draftKey";
import { useEffect, useState } from "react";
import { ArrowRight, FileText, RotateCcw, X } from "lucide-react";
import SmartStayClient from "./SmartStayClient";
import { clearSmartPhotoTour } from "./SmartPhotoTourStep";
const DRAFT_KEY = () => draftKey("cahubb-smart-stay-draft-v1");
const REVIEW_KEY = () => draftKey("cahubb-smart-stay-review-v1");
const SUBMISSION_KEY = () => draftKey("cahubb-smart-stay-submission-v1");
const PHOTO_DB = () => draftKey("cahubb-smart-stay-photo-tour-v1");
function hasMeaningfulDraft(value) {
    if (!value)
        return false;
    try {
        const raw = JSON.parse(value);
        if (!raw || typeof raw !== "object")
            return false;
        const d = raw;
        const category = d.propertyCategory;
        const location = d.location;
        const copy = d.listingCopy;
        return Boolean((typeof category === "string" && category.trim()) ||
            (typeof d.step === "number" && d.step > 1) ||
            (typeof d.maxReached === "number" && d.maxReached > 1) ||
            (typeof location?.address === "string" && location.address.trim()) ||
            (typeof location?.area === "string" && location.area.trim()) ||
            (typeof copy?.title === "string" && copy.title.trim()) ||
            (typeof copy?.description === "string" && copy.description.trim()));
    }
    catch {
        // Corrupt saved drafts are still treated as drafts, so nothing is lost silently.
        return true;
    }
}
function hasTourPhotos() {
    return new Promise((resolve, reject) => {
        let request;
        try {
            request = indexedDB.open(PHOTO_DB(), 1);
        }
        catch (error) {
            reject(error);
            return;
        }
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains("draft"))
                request.result.createObjectStore("draft");
        };
        request.onerror = () => reject(request.error ?? new Error("Photo storage could not be opened."));
        request.onsuccess = () => {
            const db = request.result;
            try {
                const transaction = db.transaction("draft", "readonly");
                const result = transaction.objectStore("draft").get("photo-tour");
                result.onsuccess = () => {
                    const data = result.result;
                    resolve(Array.isArray(data?.photos) && data.photos.length > 0);
                };
                result.onerror = () => reject(result.error ?? new Error("Photo tour could not be read."));
                transaction.oncomplete = () => db.close();
                transaction.onabort = () => db.close();
            }
            catch (error) {
                db.close();
                reject(error);
            }
        };
    });
}
export default function SmartStayDraftGate() {
    const [view, setView] = useState("checking");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    useEffect(() => {
        let alive = true;
        async function inspect() {
            try {
                const saved = hasMeaningfulDraft(localStorage.getItem(DRAFT_KEY()));
                const photos = await hasTourPhotos();
                if (alive)
                    setView(saved || photos ? "choose" : "ready");
            }
            catch {
                // Do not assume a draft is empty if browser storage cannot be checked.
                if (alive) {
                    setError("Could not check saved photos. Continue your existing draft, or try again before starting new.");
                    setView("choose");
                }
            }
        }
        void inspect();
        return () => { alive = false; };
    }, []);
    async function startNew() {
        if (busy)
            return;
        setBusy(true);
        setError("");
        try {
            // Delete IndexedDB photos first; if it fails, keep the text draft intact.
            await clearSmartPhotoTour();
            localStorage.removeItem(DRAFT_KEY());
            localStorage.removeItem(REVIEW_KEY());
            // Removes only browser duplicate-submission bookkeeping, never Firebase records.
            localStorage.removeItem(SUBMISSION_KEY());
            setView("ready");
        }
        catch {
            setError("Could not delete the existing photo draft. Nothing else was cleared. Check browser storage settings and try again.");
            setView("choose");
        }
        finally {
            setBusy(false);
        }
    }
    if (view === "ready")
        return <SmartStayClient />;
    if (view === "checking")
        return <div className="mx-auto max-w-3xl p-8 text-center text-sm text-slate-600 dark:text-muted-foreground" role="status">Checking your saved Short Stay draft...</div>;
    return (<div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#09243E]/55 p-4 backdrop-blur-[3px]">
      <div role="dialog" aria-modal="true" aria-labelledby="pv-shortstay-draft-heading" aria-describedby="pv-shortstay-draft-description" className="w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-border dark:bg-card dark:text-foreground">
        <div className="mb-5 flex justify-center"><div className="flex size-16 items-center justify-center rounded-2xl bg-[#FBF4E6] dark:bg-[#302719]"><FileText className="size-8 text-[#ECAE40] dark:text-[#F1CC79]"/></div></div>
        <h2 id="pv-shortstay-draft-heading" className="text-center text-xl font-bold text-[#09243E] dark:text-foreground">{view === "confirm-new" ? "Delete this Short Stay draft?" : "Continue your Short Stay draft?"}</h2>
        <p id="pv-shortstay-draft-description" className="mt-3 text-center text-sm leading-6 text-slate-600 dark:text-muted-foreground">
          {view === "confirm-new"
            ? "Starting new will permanently delete this browser's unfinished Short Stay details and Photo Tour photos. No published records are changed."
            : "You already have a saved Short Stay draft. Continue where you left off, or start a fresh listing."}
        </p>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:bg-[#3B2026] dark:text-[#FCA5A5]">{error}</p>}
        {view === "confirm-new" ? (<div className="mt-7 flex gap-3">
            <button type="button" disabled={busy} onClick={() => setView("choose")} className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 font-semibold text-[#09243E] disabled:opacity-50 dark:border-border dark:text-foreground">Cancel</button>
            <button type="button" disabled={busy} onClick={() => void startNew()} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#09243E] px-3 font-semibold text-white disabled:opacity-50"><RotateCcw className="size-4"/>{busy ? "Clearing..." : "Delete & Start New"}</button>
          </div>) : (<div className="mt-7 flex flex-col gap-3">
            <button type="button" disabled={busy} onClick={() => setView("ready")} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#09243E] font-semibold text-white disabled:opacity-50">Continue Existing Draft <ArrowRight className="size-4"/></button>
            <button type="button" disabled={busy} onClick={() => setView("confirm-new")} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 font-semibold text-[#09243E] disabled:opacity-50 dark:border-border dark:text-foreground"><X className="size-4"/>Create New Listing</button>
          </div>)}
      </div>
    </div>);
}
