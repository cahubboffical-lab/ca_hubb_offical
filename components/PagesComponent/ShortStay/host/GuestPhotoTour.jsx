"use client";
/* eslint-disable @next/next/no-img-element -- Images use browser-local IndexedDB object URLs. */
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Image as ImageIcon, Images, X, } from "lucide-react";
export default function GuestPhotoTour({ photos, title, initialRoom, onClose }) {
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const rooms = useMemo(() => {
        const names = [...new Set(photos.map(photo => photo.room))];
        return [
            ...names.filter(room => room.trim().toLowerCase() !== "additional photos"),
            ...names.filter(room => room.trim().toLowerCase() === "additional photos"),
        ];
    }, [photos]);
    const activePhoto = lightboxIndex === null ? null : photos[lightboxIndex];
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = previous; };
    }, []);
    useEffect(() => {
        if (!initialRoom)
            return;
        const index = rooms.indexOf(initialRoom);
        if (index >= 0) {
            document.getElementById(`pv-tour-room-${index}`)?.scrollIntoView({ block: "start" });
        }
    }, [initialRoom, rooms]);
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                if (lightboxIndex !== null)
                    setLightboxIndex(null);
                else
                    onClose();
            }
            if (lightboxIndex !== null && photos.length > 0 && event.key === "ArrowRight") {
                event.preventDefault();
                setLightboxIndex(index => index === null ? null : (index + 1) % photos.length);
            }
            if (lightboxIndex !== null && photos.length > 0 && event.key === "ArrowLeft") {
                event.preventDefault();
                setLightboxIndex(index => index === null ? null : (index - 1 + photos.length) % photos.length);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [lightboxIndex, onClose, photos.length]);
    function gotoRoom(room) {
        const index = rooms.indexOf(room);
        if (index >= 0) {
            document.getElementById(`pv-tour-room-${index}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }
    function openPhoto(id) {
        const index = photos.findIndex(photo => photo.id === id);
        if (index >= 0)
            setLightboxIndex(index);
    }
    return (<div role="dialog" aria-modal="true" aria-label="Property photo tour" className="fixed inset-0 z-[210] overflow-y-auto overscroll-contain bg-white text-[#09243E] dark:bg-card dark:text-foreground">
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-8 dark:border-border dark:bg-card dark:text-foreground">
          <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#ECAE40] dark:hover:bg-muted">
            <ArrowLeft className="size-5"/> <span className="hidden sm:inline">Back to listing</span><span className="sm:hidden">Back</span>
          </button>
          <div className="min-w-0 text-center">
            <p className="max-w-[50vw] truncate text-sm font-bold">{title || "Property photo tour"}</p>
            <p className="text-xs text-slate-500 dark:text-muted-foreground">{photos.length} photos · {rooms.length} spaces</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close photo tour" className="rounded-lg p-2 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#ECAE40] dark:hover:bg-muted"><X className="size-5"/></button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto" id="pv-tour-scroll">
          <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-8 sm:pt-12">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Photo tour</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">Select a space to jump to its photos. Click any photo to view it full screen.</p>

            {/* Wrapped thumbnail grid: no horizontal scroll bar or carousel buttons. */}
            <nav aria-label="Photo categories" className="mt-7 grid grid-cols-2 gap-x-3 gap-y-5 border-b border-slate-200 pb-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 dark:border-border">
              {rooms.map(room => {
            const image = photos.find(photo => photo.room === room);
            const count = photos.filter(photo => photo.room === room).length;
            return (<button type="button" key={room} onClick={() => gotoRoom(room)} className="group min-w-0 text-left focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECAE40]" aria-label={`Jump to ${room}, ${count} photos`}>
                    {image ? (<img src={image.url} alt="" className="aspect-[4/3] w-full rounded-lg border border-slate-200 object-cover shadow-sm transition duration-200 group-hover:brightness-95 group-hover:shadow-md dark:border-border"/>) : (<span className="flex aspect-[4/3] items-center justify-center rounded-lg bg-slate-100 dark:bg-muted dark:text-foreground"><Images className="size-6"/></span>)}
                    <span className="mt-2 block truncate text-sm font-semibold group-hover:underline">{room}</span>
                    <span className="block text-xs text-slate-500 dark:text-muted-foreground">{count} {count === 1 ? "photo" : "photos"}</span>
                  </button>);
        })}
            </nav>

            <div className="divide-y divide-slate-200 dark:divide-border">
              {rooms.map((room, roomIndex) => {
            const roomPhotos = photos.filter(photo => photo.room === room);
            return (<section id={`pv-tour-room-${roomIndex}`} key={room} className="scroll-mt-5 py-9 sm:py-12">
                    <div className="grid gap-5 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-10">
                      <div className="md:pt-1">
                        <h2 className="text-xl font-bold sm:text-2xl">{room}</h2>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-muted-foreground"><ImageIcon className="size-4"/>{roomPhotos.length} {roomPhotos.length === 1 ? "photo" : "photos"}</p>
                      </div>
                      <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-3">
                        {roomPhotos.map((photo, index) => {
                    const feature = roomPhotos.length > 2 && index === 0;
                    return (<button type="button" key={photo.id} onClick={() => openPhoto(photo.id)} aria-label={`View ${photo.name} in full screen`} className={`group relative min-w-0 overflow-hidden rounded-xl bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECAE40] dark:bg-muted ${feature ? "col-span-2" : ""}`}>
                              <img src={photo.url} alt={photo.name} className={`w-full object-cover transition duration-200 group-hover:scale-[1.015] ${feature ? "aspect-[16/9] max-h-[420px]" : "aspect-[4/3] max-h-[300px]"}`}/>
                              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-3 pb-3 pt-8 text-xs font-semibold text-white sm:text-sm">{photo.caption || photo.name}</span>
                            </button>);
                })}
                      </div>
                    </div>
                  </section>);
        })}
            </div>
            {photos.length === 0 && <p className="py-12 text-center text-sm text-slate-500 dark:text-muted-foreground">No photos have been added yet.</p>}
          </div>
        </div>
      </div>

      {activePhoto && lightboxIndex !== null && (<div role="dialog" aria-modal="true" aria-label="Full screen photo viewer" className="fixed inset-0 z-[220] flex flex-col bg-black text-white">
          <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <button type="button" onClick={() => setLightboxIndex(null)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/15"><X className="size-5"/>Close</button>
            <span className="text-sm tabular-nums">{lightboxIndex + 1} / {photos.length}</span>
            <span className="max-w-[35%] truncate text-xs text-slate-300">{activePhoto.room}</span>
          </header>
          <div className="flex min-h-0 flex-1 items-center justify-between gap-1 px-2 sm:gap-4 sm:px-6">
            <button type="button" aria-label="Previous photo" onClick={() => setLightboxIndex(index => index === null ? null : (index - 1 + photos.length) % photos.length)} className="shrink-0 rounded-full border border-white/30 bg-white/10 p-2 hover:bg-white/25 sm:p-3"><ChevronLeft className="size-5 sm:size-6"/></button>
            <img src={activePhoto.url} alt={activePhoto.name} className="min-h-0 min-w-0 max-h-full max-w-full flex-1 object-contain"/>
            <button type="button" aria-label="Next photo" onClick={() => setLightboxIndex(index => index === null ? null : (index + 1) % photos.length)} className="shrink-0 rounded-full border border-white/30 bg-white/10 p-2 hover:bg-white/25 sm:p-3"><ChevronRight className="size-5 sm:size-6"/></button>
          </div>
          <footer className="shrink-0 px-4 py-3 text-center text-sm text-slate-200">{activePhoto.caption || activePhoto.name}</footer>
        </div>)}
    </div>);
}
