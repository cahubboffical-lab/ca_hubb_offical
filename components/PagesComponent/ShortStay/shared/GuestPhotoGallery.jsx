"use client";
import {draftKey} from "../draftKey";
import { useEffect, useState } from "react";
const DATABASE = () => draftKey("cahubb-short-stay-classic-photos-v1");
const STORE = "drafts";
const DRAFT_ID = "short-stay-v2";
export default function GuestPhotoGallery({ onAddPhotos, }) {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let active = true;
        const urls = [];
        const request = indexedDB.open(DATABASE());
        request.onsuccess = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE)) {
                db.close();
                if (active)
                    setLoading(false);
                return;
            }
            const transaction = db.transaction(STORE, "readonly");
            const get = transaction.objectStore(STORE).get(DRAFT_ID);
            get.onsuccess = () => {
                if (!active) {
                    db.close();
                    return;
                }
                const photos = (get.result ?? []);
                const gallery = photos
                    .filter((photo) => photo.blob instanceof Blob)
                    .map((photo) => {
                    const url = URL.createObjectURL(photo.blob);
                    urls.push(url);
                    return {
                        id: photo.id,
                        label: photo.label,
                        url,
                    };
                });
                setImages(gallery);
                setLoading(false);
                db.close();
            };
            get.onerror = () => {
                if (active)
                    setLoading(false);
                db.close();
            };
        };
        request.onerror = () => {
            if (active)
                setLoading(false);
        };
        return () => {
            active = false;
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, []);
    if (loading) {
        return (<div className="flex h-64 items-center justify-center rounded-xl bg-gray-100 text-gray-500 dark:bg-muted dark:text-muted-foreground">
        Loading property photos...
      </div>);
    }
    if (images.length === 0) {
        return (<div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl bg-gray-100 p-5 dark:bg-muted">
        <p className="text-sm text-gray-600 dark:text-muted-foreground">
          No property photos uploaded yet.
        </p>

        <button type="button" onClick={onAddPhotos} className="rounded-xl border bg-white px-5 py-3 font-medium text-[#09243E] dark:bg-card dark:text-foreground">
          Add Photos
        </button>
      </div>);
    }
    return (<div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl">
        <img src={images[0].url} alt={images[0].label || "Property cover photo"} className="h-72 w-full object-cover sm:h-96"/>

        <span className="absolute bottom-4 left-4 rounded-lg bg-[#09243E] px-3 py-2 text-xs font-semibold text-white">
          Cover Photo
        </span>
      </div>

      {images.length > 1 && (<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.slice(1, 5).map((photo) => (<div key={photo.id} className="overflow-hidden rounded-xl">
              <img src={photo.url} alt={photo.label || "Property photo"} className="h-28 w-full object-cover sm:h-36"/>
            </div>))}
        </div>)}

      <p className="text-right text-xs text-gray-500 dark:text-muted-foreground">
        {images.length} property photos
      </p>
    </div>);
}
