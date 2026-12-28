"use client";
import { draftKey } from "../draftKey";
/* eslint-disable @next/next/no-img-element -- Local blob previews cannot use Next image optimization. */
import { useEffect, useRef, useState } from "react";
import { Camera, Check, ImagePlus, Pencil, Plus, Star, Trash2, X } from "lucide-react";
const DB = () => draftKey("cahubb-smart-stay-photo-tour-v1");
const STORE = "draft";
const KEY = "photo-tour";
const DEFAULT_ROOMS = ["Bedroom 1", "Bathroom 1", "Living room", "Kitchen", "Dining area", "Balcony", "Exterior", "Parking", "Additional photos"];
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 15 * 1024 * 1024;
function openDb() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB(), 1);
        req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains(STORE))
                req.result.createObjectStore(STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error("Database unavailable"));
    });
}
async function loadTour() {
    const db = await openDb();
    try {
        return await new Promise((resolve, reject) => {
            const req = db.transaction(STORE, "readonly").objectStore(STORE).get(KEY);
            req.onsuccess = () => resolve(req.result ?? null);
            req.onerror = () => reject(req.error);
        });
    }
    finally {
        db.close();
    }
}
async function saveTour(data) {
    const db = await openDb();
    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, "readwrite");
            tx.objectStore(STORE).put(data, KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        });
    }
    finally {
        db.close();
    }
}
export async function clearSmartPhotoTour() {
    const db = await openDb();
    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, "readwrite");
            tx.objectStore(STORE).delete(KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        });
    }
    finally {
        db.close();
    }
}
function detectRoom(filename) {
    const f = filename.toLowerCase().replace(/[_-]/g, " ");
    const index = f.match(/(?:bed(?:room)?|br|bath(?:room)?|washroom|toilet|wc)\s*([1-9]\d?)/)?.[1];
    if (/bedroom|bed room|master bed|\bbr\s*\d/.test(f))
        return `Bedroom ${index ?? 1}`;
    if (/bathroom|washroom|toilet|restroom|\bwc\b|bath room/.test(f))
        return `Bathroom ${index ?? 1}`;
    if (/kitchen|kitch|pantry/.test(f))
        return "Kitchen";
    if (/lounge|living|drawing|sitting|tv room/.test(f))
        return "Living room";
    if (/dining/.test(f))
        return "Dining area";
    if (/balcony|terrace|rooftop/.test(f))
        return "Balcony";
    if (/facade|exterior|outside|front view|entrance|building/.test(f))
        return "Exterior";
    if (/parking|garage/.test(f))
        return "Parking";
    return "Additional photos";
}
function titleOf(filename) {
    return filename.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() || "Untitled photo";
}
function validTour(data) {
    const raw = data && typeof data === "object" ? data : {};
    const photos = Array.isArray(raw.photos) ? raw.photos.filter((p) => !!p && typeof p.id === "string" && typeof p.room === "string" && p.blob instanceof Blob) : [];
    const rooms = Array.isArray(raw.rooms) ? raw.rooms.filter((r) => typeof r === "string") : [];
    return { photos, coverId: typeof raw.coverId === "string" ? raw.coverId : null, rooms: [...new Set([...DEFAULT_ROOMS, ...rooms, ...photos.map(p => p.room)])] };
}
export default function SmartPhotoTourStep({ bedrooms, bathrooms, validationRef }) {
    const [tour, setTour] = useState({ photos: [], coverId: null, rooms: DEFAULT_ROOMS });
    const [ready, setReady] = useState(false);
    const [status, setStatus] = useState("Loading photo draft...");
    const [error, setError] = useState("");
    const [activeRoom, setActiveRoom] = useState("All photos");
    const [editingId, setEditingId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [addingRoom, setAddingRoom] = useState(false);
    const [customRoom, setCustomRoom] = useState("");
    const [preview, setPreview] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const inputRef = useRef(null);
    const tourRef = useRef(tour);
    const queue = useRef(Promise.resolve());
    const urls = useRef(new Map());
    const [photoUrls, setPhotoUrls] = useState({});
    // URLs are created only in async callbacks and event handlers, never in render.
    function syncPhotoUrls(photos) {
        const activeIds = new Set(photos.map(photo => photo.id));
        for (const [id, url] of urls.current) {
            if (!activeIds.has(id)) {
                URL.revokeObjectURL(url);
                urls.current.delete(id);
            }
        }
        for (const photo of photos) {
            if (!urls.current.has(photo.id)) {
                urls.current.set(photo.id, URL.createObjectURL(photo.blob));
            }
        }
        setPhotoUrls(Object.fromEntries(urls.current));
    }
    useEffect(() => {
        let live = true;
        loadTour().then(data => {
            if (!live)
                return;
            const restored = validTour(data);
            tourRef.current = restored;
            setTour(restored);
            syncPhotoUrls(restored.photos);
            setStatus("Saved on this device");
        }).catch(() => {
            if (live) {
                setError("Browser photo storage unavailable. Changes may not survive refresh.");
                setStatus("Not saved");
            }
        })
            .finally(() => {
            if (live)
                setReady(true);
        });
        const createdUrls = urls.current;
        return () => {
            live = false;
            for (const url of createdUrls.values())
                URL.revokeObjectURL(url);
            createdUrls.clear();
        };
    }, []);
    useEffect(()=>{
      if(!validationRef)return;
      const validate=async()=>{if(!ready)throw new Error("Wait for your saved photos to load.");await queue.current;};
      validationRef.current=validate;
      return()=>{if(validationRef.current===validate)validationRef.current=null;};
    },[ready,validationRef]);
    function urlOf(photo) {
        return photoUrls[photo.id] ?? "";
    }
    function commit(next) {
        tourRef.current = next;
        setTour(next);
        syncPhotoUrls(next.photos);
        setStatus("Saving photos...");
        const task = queue.current.catch(() => undefined).then(() => saveTour(next));
        queue.current = task;
        void task.then(() => {
            if (tourRef.current === next)
                setStatus("Saved on this device");
        }).catch(() => {
            setStatus("Not saved");
            setError("Unable to save photos. Browser storage may be full; try smaller images or free storage.");
        });
    }
    function addFiles(files) {
        if (!ready || !files?.length)
            return;
        const good = [];
        const rejected = [];
        const known = new Set(tourRef.current.photos.map(p => `${p.filename}:${p.blob.size}`));
        for (const file of Array.from(files)) {
            if(tourRef.current.photos.length+good.length>=50){rejected.push("Maximum 50 photos");break;}
            if (!ACCEPTED.includes(file.type)) {
                rejected.push(`${file.name}: unsupported format`);
                continue;
            }
            if (file.size > MAX_BYTES) {
                rejected.push(`${file.name}: exceeds 15 MB`);
                continue;
            }
            if (known.has(`${file.name}:${file.size}`)) {
                rejected.push(`${file.name}: already added`);
                continue;
            }
            known.add(`${file.name}:${file.size}`);
            good.push({ id: crypto.randomUUID(), filename: file.name, name: titleOf(file.name), room: detectRoom(file.name), caption: "", blob: file });
        }
        if (good.length) {
            const previous = tourRef.current;
            commit({ photos: [...previous.photos, ...good], coverId: previous.coverId ?? good[0].id, rooms: [...new Set([...previous.rooms, ...good.map(p => p.room)])] });
        }
        setError(rejected.length ? rejected.slice(0, 5).join("; ") : "");
        if (inputRef.current)
            inputRef.current.value = "";
    }
    function update(id, patch) {
        const previous = tourRef.current;
        commit({ ...previous, photos: previous.photos.map(p => p.id === id ? { ...p, ...patch } : p), rooms: patch.room ? [...new Set([...previous.rooms, patch.room])] : previous.rooms });
    }
    function remove(id) {
        const old = tourRef.current;
        const next = old.photos.filter(p => p.id !== id);
        commit({ ...old, photos: next, coverId: old.coverId === id ? next[0]?.id ?? null : old.coverId });
        setEditingId(null);
        setConfirmDelete(null);
        setSelectedIds(ids => ids.filter(x => x !== id));
    }
    function moveSelected(room) {
        const old = tourRef.current;
        commit({ ...old, photos: old.photos.map(p => selectedIds.includes(p.id) ? { ...p, room } : p), rooms: [...new Set([...old.rooms, room])] });
        setSelectedIds([]);
    }
    const requestedRooms = [...Array.from({ length: Math.min(20, Math.max(0, bedrooms)) }, (_, i) => `Bedroom ${i + 1}`), ...Array.from({ length: Math.min(20, Math.ceil(Math.max(0, bathrooms))) }, (_, i) => `Bathroom ${i + 1}`)];
    const rooms = [...new Set([...requestedRooms, ...tour.rooms])];
    const visible = activeRoom === "All photos" ? tour.photos : tour.photos.filter(p => p.room === activeRoom);
    const editing = tour.photos.find(p => p.id === editingId);
    const cover = tour.photos.find(p => p.id === tour.coverId) ?? tour.photos[0];
    const coverUrl = cover ? urlOf(cover) : "";
    function closeModals() { setEditingId(null); setConfirmDelete(null); setAddingRoom(false); setPreview(false); }
    return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">Smart photo tour</p><h1 className="mt-2 text-2xl font-bold text-[#09243E] md:text-3xl dark:text-foreground">Show guests around your place</h1><p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Add 1–50 real property photos. We suggest room names from filenames; you can edit everything.</p></div><span role="status" className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-[#09243E] dark:bg-muted dark:text-foreground">{status}</span></div>
    <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:bg-background dark:text-foreground dark:border-border" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
      <ImagePlus className="mx-auto size-10 text-[#ECAE40] dark:text-[#F1CC79]"/><h2 className="mt-2 text-lg font-bold text-[#09243E] dark:text-foreground">Upload your property photos</h2><p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">Drag photos here or choose multiple images from your phone or computer.</p>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={e => addFiles(e.currentTarget.files)}/>
      <button id="stay-photo-upload" type="button" disabled={!ready} onClick={() => inputRef.current?.click()} className="pv-primary-button mt-4 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold dark:focus-visible:ring-2 dark:focus-visible:ring-ring"><Camera className="size-4"/> Choose photos</button>
      <p className="mt-3 text-xs text-slate-500 dark:text-muted-foreground">No fixed photo-count limit · JPG, PNG, WebP · 15 MB maximum per file · Browser storage depends on device capacity</p>
    </div>
    {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:bg-[#302719] dark:text-[#F1CC79]">{error}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold text-[#09243E] dark:text-foreground">{tour.photos.length} photos · {tour.photos.filter(p => p.room === "Additional photos").length} in Additional photos</p><div className="flex gap-2"><button type="button" onClick={() => setAddingRoom(true)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-border dark:bg-card dark:text-foreground"><Plus className="mr-1 inline size-4"/> Add room</button><button type="button" onClick={() => setPreview(true)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-border dark:bg-card dark:text-foreground" disabled={!tour.photos.length}>Guest preview</button></div></div>
    <div className="flex gap-2 overflow-x-auto pb-2">{["All photos", ...rooms].map(room => <button type="button" key={room} onClick={() => setActiveRoom(room)} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold ${activeRoom === room ? "border-[#ECAE40] bg-[#FFF8E8] text-[#09243E] dark:bg-[#302719] dark:text-foreground" : "border-slate-200 bg-white text-slate-600 dark:border-border dark:bg-card dark:text-muted-foreground"}`}>{room} ({room === "All photos" ? tour.photos.length : tour.photos.filter(p => p.room === room).length})</button>)}</div>
    {selectedIds.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2D4B5] bg-[#FFF9EE] p-3 text-sm dark:bg-[#302719]"><strong>{selectedIds.length} selected</strong><label>Move to <select className="ml-2 rounded-lg border bg-white px-2 py-2 dark:bg-card dark:text-foreground" defaultValue="" onChange={e => {
                if (e.target.value)
                    moveSelected(e.target.value);
            }}><option value="">Choose category</option>{rooms.map(r => <option key={r}>{r}</option>)}</select></label><button type="button" className="underline" onClick={() => setSelectedIds([])}>Clear</button></div>}
    {visible.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-border dark:bg-card dark:text-muted-foreground">{tour.photos.length ? "No photos in this category yet." : "Your organized photo tour will appear here after uploading."}</div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{visible.map((photo, index) => <div key={photo.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-border dark:bg-card dark:text-foreground"><div className="relative"><img src={urlOf(photo)} alt={photo.name} className="h-44 w-full object-cover"/>{tour.coverId === photo.id && <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-1 text-xs font-bold text-[#09243E] dark:bg-card dark:text-foreground"><Star className="mr-1 inline size-3 fill-[#ECAE40] text-[#ECAE40] dark:text-[#F1CC79]"/> Cover</span>}</div><div className="space-y-2 p-3"><div className="flex items-center justify-between gap-2"><label className="flex min-w-0 items-center gap-2"><input type="checkbox" checked={selectedIds.includes(photo.id)} onChange={e => setSelectedIds(ids => e.target.checked ? [...ids, photo.id] : ids.filter(id => id !== photo.id))}/><span className="truncate text-sm font-bold" title={photo.name}>{photo.name}</span></label><span className="text-xs text-slate-500 dark:text-muted-foreground">{index + 1}</span></div><p className="text-xs text-slate-500 dark:text-muted-foreground">{photo.room}</p><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setEditingId(photo.id)} className="rounded-lg border px-2 py-1 text-xs"><Pencil className="mr-1 inline size-3"/> Edit</button><button type="button" onClick={() => commit({ ...tourRef.current, coverId: photo.id })} className="rounded-lg border px-2 py-1 text-xs"><Star className="mr-1 inline size-3"/> Cover</button><button type="button" onClick={() => setConfirmDelete(photo.id)} className="rounded-lg border px-2 py-1 text-xs text-red-600 dark:text-[#FCA5A5]"><Trash2 className="mr-1 inline size-3"/> Remove</button></div></div></div>)}</div>}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600 dark:border-border dark:bg-background dark:text-muted-foreground">Photos are saved in this browser using IndexedDB, not uploaded to Firebase. They may be lost if browser data is cleared. For security, the final system will need authenticated cloud upload, size optimization and access rules. Filename suggestions do not inspect photo contents.</div>
    {(editing || confirmDelete || addingRoom || preview) && <div role="presentation" className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-3" onMouseDown={e => {
                if (e.target === e.currentTarget)
                    closeModals();
            }}><div role="dialog" aria-modal="true" aria-label={editing ? "Edit photo" : confirmDelete ? "Remove photo" : addingRoom ? "Add room" : "Guest preview"} className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-card dark:text-foreground"><div className="flex items-center justify-between border-b p-4"><h2 className="text-lg font-bold text-[#09243E] dark:text-foreground">{editing ? "Edit photo details" : confirmDelete ? "Remove this photo?" : addingRoom ? "Add a room or space" : "Guest photo tour"}</h2><button type="button" onClick={closeModals} aria-label="Close"><X className="size-5"/></button></div><div className="space-y-4 overflow-y-auto p-4">{editing && <><img src={urlOf(editing)} alt="" className="h-44 w-full rounded-lg object-cover"/><p className="text-xs text-slate-500 dark:text-muted-foreground">Original file: {editing.filename}</p><label className="block text-sm font-semibold">Photo name<input className="mt-1 w-full rounded-lg border p-2" maxLength={120} value={editing.name} onChange={e => update(editing.id, { name: e.target.value })}/></label><label className="block text-sm font-semibold">Room category<select className="mt-1 w-full rounded-lg border p-2" value={editing.room} onChange={e => update(editing.id, { room: e.target.value })}>{rooms.map(r => <option key={r}>{r}</option>)}</select></label><label className="block text-sm font-semibold">Optional caption<textarea rows={2} maxLength={250} className="mt-1 w-full rounded-lg border p-2" value={editing.caption} onChange={e => update(editing.id, { caption: e.target.value })}/></label></>}{confirmDelete && <p className="text-sm text-slate-600 dark:text-muted-foreground">This removes the image from the browser draft, not from your device.</p>}{addingRoom && <label className="block text-sm font-semibold">Room or space name<input className="mt-1 w-full rounded-lg border p-2" maxLength={55} value={customRoom} onChange={e => setCustomRoom(e.target.value)} placeholder="Bedroom 3, courtyard, prayer room..."/></label>}{preview && <>{cover && <><img src={coverUrl} alt="Cover" className="h-56 w-full rounded-xl object-cover"/><p className="text-sm font-semibold"><Star className="mr-1 inline size-4 text-[#ECAE40] dark:text-[#F1CC79]"/> {cover.name}</p></>}{rooms.filter(room => tour.photos.some(p => p.room === room)).map(room => <div key={room}><h3 className="mb-2 font-bold">{room}</h3><div className="grid grid-cols-3 gap-2">{tour.photos.filter(p => p.room === room).map(p => <img key={p.id} src={urlOf(p)} alt={p.name} className="h-20 w-full rounded object-cover"/>)}</div></div>)}</>}</div><div className="flex justify-end gap-2 border-t p-4"><button type="button" onClick={closeModals} className="rounded-xl border px-4 py-2 text-sm">{editing || preview ? "Done" : "Cancel"}</button>{confirmDelete && <button type="button" className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white" onClick={() => remove(confirmDelete)}>Remove photo</button>}{addingRoom && <button type="button" className="pv-primary-button px-4 py-2 text-sm dark:focus-visible:ring-2 dark:focus-visible:ring-ring" onClick={() => {
                    const name = customRoom.trim();
                    if (!name)
                        return;
                    commit({ ...tourRef.current, rooms: [...new Set([...tourRef.current.rooms, name])] });
                    setActiveRoom(name);
                    setCustomRoom("");
                    setAddingRoom(false);
                }}><Check className="mr-1 inline size-4"/> Add room</button>}</div></div></div>}
  </div>;
}
