"use client";
import { draftKey } from "../draftKey";
const DATABASE = () => draftKey("cahubb-smart-stay-photo-tour-v1");
const STORE = "draft";
const KEY = "photo-tour";
const MAX_PHOTOS = 100;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;
const OPTIMIZE_AT_BYTES = 4 * 1024 * 1024;
/** Compress browser-local image copies for submission; IndexedDB originals stay untouched. */
async function optimizeForUpload(blob, photoNumber) {
    if (blob.size <= OPTIMIZE_AT_BYTES)
        return blob;
    let bitmap;
    try {
        bitmap = await createImageBitmap(blob);
    }
    catch {
        throw new Error(`Photo ${photoNumber} could not be processed. Use a valid JPG, PNG or WebP image.`);
    }
    try {
        for (const longestSide of [2048, 1600, 1200, 960]) {
            const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
            const width = Math.max(1, Math.round(bitmap.width * scale));
            const height = Math.max(1, Math.round(bitmap.height * scale));
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d", { alpha: false });
            if (!context)
                throw new Error("Browser image optimization is unavailable.");
            // Solid background avoids black/transparent artifacts when converting PNG.
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, width, height);
            context.drawImage(bitmap, 0, 0, width, height);
            for (const quality of [0.86, 0.72, 0.58]) {
                const encoded = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", quality));
                if (encoded && encoded.type === "image/webp" && encoded.size > 0 && encoded.size <= MAX_UPLOAD_BYTES)
                    return encoded;
            }
        }
    }
    finally {
        bitmap.close();
    }
    throw new Error(`Photo ${photoNumber} could not be optimized for upload. Try a smaller JPG or WebP image.`);
}
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
/** PV_DEMO_SVG_UPLOAD_BRIDGE_FIX_V1
 * Convert ONLY the illustrations inserted by our local demo setup to WebP.
 * SVG is never sent to Firebase and normal user-supplied SVG remains unsupported.
 */
async function convertDemoSvgToWebP(blob, photoNumber) {
    const xml = await blob.text();
    if (!xml.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') ||
        !xml.includes('Illustration for layout testing - not a real property photo') ||
        !xml.includes('DEMO ') ||
        /<\s*(script|foreignObject|image|use|iframe)\b|\bon[a-z]+\s*=|\bhref\s*=|@import|url\(\s*['"]?https?:/i.test(xml)) {
        throw new Error(`Photo ${photoNumber} is not a recognized demo illustration. Replace it with a JPG, PNG or WebP in Step 5.`);
    }
    // PV_FIX_DEMO_SVG_BROWSER_DECODE_V2
    // Chrome does not consistently support createImageBitmap(SVG Blob).
    // Decode the known local demo SVG via an object URL, then rasterize to WebP.
    const objectUrl = URL.createObjectURL(blob);
    try {
        const image = await new Promise((resolve, reject) => {
            const element = new Image();
            element.onload = () => {
                if (element.naturalWidth < 1 || element.naturalHeight < 1) {
                    reject(new Error("Empty demo image."));
                }
                else {
                    resolve(element);
                }
            };
            element.onerror = () => reject(new Error("Browser could not read the demo illustration."));
            element.src = objectUrl;
        });
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d", { alpha: false });
        if (!context)
            throw new Error("Canvas conversion is unavailable in this browser.");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const result = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.82));
        if (!result || result.type !== "image/webp" || result.size < 1 || result.size > MAX_UPLOAD_BYTES) {
            throw new Error("Demo photo could not be encoded to WebP.");
        }
        return result;
    }
    catch {
        throw new Error(`Demo photo ${photoNumber} could not be converted in this browser. Replace it with a real JPG, PNG or WebP photo in Step 5.`);
    }
    finally {
        URL.revokeObjectURL(objectUrl);
    }
}
function readPhotoTour() {
    if (typeof indexedDB === "undefined") {
        return Promise.reject(new Error("Photo storage is unavailable in this browser."));
    }
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE(), 1);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains(STORE)) {
                request.result.createObjectStore(STORE);
            }
        };
        request.onerror = () => reject(request.error ?? new Error("Cannot open local photo storage."));
        request.onsuccess = () => {
            const db = request.result;
            try {
                const tx = db.transaction(STORE, "readonly");
                const read = tx.objectStore(STORE).get(KEY);
                read.onsuccess = () => resolve(read.result);
                read.onerror = () => reject(read.error ?? new Error("Cannot read saved Photo Tour."));
                tx.oncomplete = () => db.close();
                tx.onabort = () => db.close();
            }
            catch (error) {
                db.close();
                reject(error);
            }
        };
    });
}
/**
 * Reconstructs File objects from the exact Photo Tour saved by Step 5.
 * Rejects invalid/oversized photos instead of silently discarding them.
 * Retains upload order, photo rooms, captions and exactly one selected cover.
 */
export async function readSmartStayLocalPhotos() {
    const data = await readPhotoTour();
    const photos = data?.photos;
    if (!Array.isArray(photos) || photos.length < 1) {
        throw new Error("Add at least one photo in Step 5 before submitting.");
    }
    if (photos.length > MAX_PHOTOS) {
        throw new Error(`Select no more than ${MAX_PHOTOS} photos for submission.`);
    }
    const coverId = data?.coverId;
    if (!coverId || photos.filter(photo => photo?.id === coverId).length !== 1) {
        throw new Error("Select exactly one cover photo in Step 5.");
    }
    const ids = new Set();
    const prepared = [];
    for (const [order, photo] of photos.entries()) {
        if (!photo || typeof photo.id !== "string" || !photo.id || ids.has(photo.id)) {
            throw new Error("One of your photo records is invalid or duplicated. Check Step 5.");
        }
        ids.add(photo.id);
        const isDemoSvg = photo?.blob instanceof Blob && photo.blob.type === "image/svg+xml" &&
            /^demo-[a-z0-9-]+\.svg$/i.test(photo.filename ?? "") &&
            photo.caption === "Illustrative demo graphic, not an actual room photo.";
        if (!(photo.blob instanceof Blob) || (!ACCEPTED.includes(photo.blob.type) && !isDemoSvg) ||
            photo.blob.size < 1 || photo.blob.size > MAX_ORIGINAL_BYTES) {
            throw new Error(`Photo ${order + 1} must be a valid JPG, PNG or WebP image up to 20 MB. Replace unsupported images in Step 5.`);
        }
        if (typeof photo.room !== "string" || !photo.room.trim() || photo.room.length > 80) {
            throw new Error(`Photo ${order + 1} needs a valid room category.`);
        }
        const caption = typeof photo.caption === "string" ? photo.caption.trim() : "";
        if (caption.length > 300)
            throw new Error(`Photo ${order + 1} caption is too long.`);
        const uploadBlob = isDemoSvg ? await convertDemoSvgToWebP(photo.blob, order + 1) : photo.blob;
        const optimized = await optimizeForUpload(uploadBlob, order + 1);
        const extension = optimized.type === "image/png" ? "png" : optimized.type === "image/webp" ? "webp" : "jpg";
        const originalName = photo.filename || photo.name || `stay-photo-${order + 1}.${extension}`;
        const safeName = originalName.replace(/[\\/\u0000-\u001f]/g, "-").slice(0, 150).replace(/\.(jpe?g|png|webp)$/i, "") || `stay-photo-${order + 1}`;
        const file = new File([optimized], `${safeName}.${extension}`, { type: optimized.type });
        prepared.push({ file, room: photo.room.trim(), caption, isCover: photo.id === coverId, order });
    }
    return prepared;
}
