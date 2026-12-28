import {readCatalogPage} from "./laravelStayLifecycle.mjs";
import Api from "@/api/AxiosInterceptors";
// Intentionally disconnected Short Stay adapter. Replace with authorized CA HUBB API integration later.
const unavailable = () => new Error("CA HUBB Short Stay backend is not connected.");
export async function readPublicCatalog(options={}) {
    return readCatalogPage(Api, process.env.NEXT_PUBLIC_API_URL, options);
}
export function getFunctions() { return null; }
export function httpsCallable() { return async () => { throw unavailable(); }; }
export function doc() { return null; }
export async function getDoc() { throw unavailable(); }
export async function checkStayReviewer() { return false; }
export function newSmartStaySubmissionId() { return globalThis.crypto?.randomUUID?.() || String(Date.now()); }
export function watchApprovedStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export function watchMyStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export function watchReviewedStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export function watchPendingStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export async function uploadStayPhotos() { throw unavailable(); }
export async function submitStayListing() { throw unavailable(); }
export function watchStayRequests(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export async function sendStayRequest() { throw unavailable(); }
export async function reserveStayRequest() { throw unavailable(); }
export async function decideStayRequest() { throw unavailable(); }
export async function cancelStayRequest() { throw unavailable(); }
export async function manageHostListing() { throw unavailable(); }
export async function reviewStayListing() { throw unavailable(); }
export async function getBookingSettings() { throw unavailable(); }
export async function quoteStay() { throw unavailable(); }
export async function reserveStay() { throw unavailable(); }
export async function getReservation() { throw unavailable(); }
export async function cancelReservation() { throw unavailable(); }
export async function unavailableStays() { throw unavailable(); }
export async function getMyReservation() { throw unavailable(); }
export async function searchStayAvailability() { throw unavailable(); }
export async function getMyReservations() { throw unavailable(); }
export async function listMyStayBookings() { throw unavailable(); }
export async function listStayBookingEvents() { throw unavailable(); }
export async function markStayBookingEventRead() { throw unavailable(); }
export async function syncStayBookingEvents() { throw unavailable(); }
export async function submitStayReview() { throw unavailable(); }
export async function listStayReviews() { throw unavailable(); }
export async function quoteStayExtension() { throw unavailable(); }
export async function respondStayReview() { throw unavailable(); }
export async function getStayReviewSummary() { throw unavailable(); }
export const stayProofLimit = 4 * 1024 * 1024;
export async function loadShortStayBilling() { throw unavailable(); }
export async function submitStayPackagePayment() { throw unavailable(); }
export async function reviewStayPackagePayment() { throw unavailable(); }
export async function uploadSmartStayTourPhotos() { throw unavailable(); }
export async function submitSmartStayPending() { throw unavailable(); }
export async function openStayRequestChat() { throw unavailable(); }


export async function readPublicStay(id, { signal } = {}) {
    if (!/^[1-9]\d*$/.test(String(id))) return null;

    try {
        const response = await Api.get(
            `stays/listings/${encodeURIComponent(id)}`,
            { signal }
        );

        const data = response.data?.data;

        if (!data || String(data.id) !== String(id)) {
            throw new Error("Invalid property response");
        }

        return data;
    } catch (error) {
        if (error.response?.status === 404) return null;
        throw error;
    }
}

export const laravelStayApi = {
    hostListings: () =>
        Api.get("stays/host/listings"),

    hostDrafts: () =>
        Api.get("stays/host/drafts"),

    createListing: (payload) =>
        Api.post("stays/host/listings", payload),

    getListing: (id) =>
        Api.get(`stays/host/listings/${id}`),

    updateListing: (id, payload) =>
        Api.patch(`stays/host/listings/${id}`, payload),

    createUnit: (id, payload) =>
        Api.post(`stays/host/listings/${id}/units`, payload),

    uploadImage: (id, formData) =>
        Api.post(`stays/host/listings/${id}/images`, formData),

    submitListing: (id) =>
        Api.post(`stays/host/listings/${id}/submit`),

    hostReservations: () =>
        Api.get("stays/host/reservations"),

    guestReservations: () =>
        Api.get("stays/guest/reservations")
};

export async function readStayDashboard(
    section,
    { page = 1, signal } = {}
) {
    const routes = {
        hostListings: "stays/host/listings",
        hostReservations: "stays/host/reservations",
        guestReservations: "stays/guest/reservations",
        hostDrafts: "stays/host/drafts", guestPayments:"stays/guest/payments", guestRefunds:"stays/guest/refunds", notifications:"stays/notifications"
    };

    if (!Object.prototype.hasOwnProperty.call(routes, section))
        throw new Error("Invalid dashboard section.");

    if (!Number.isSafeInteger(page) || page < 1)
        throw new Error("Invalid page.");

    const response = await Api.get(routes[section], {
        params: { page },
        signal
    });

    const body = response.data;

    if (!Array.isArray(body?.data))
        throw new Error("Invalid dashboard response.");

    return {
        rows: body.data,
        next: (body.links?.next || body.next_page_url) ? page + 1 : null,
        total: body.meta?.total ?? null
    };
}

export const laravelBookingApi = Object.freeze({
    quote(stayId, payload) {
        return Api.post(
            `stays/listings/${encodeURIComponent(stayId)}/quote`,
            payload
        );
    },

    reserve(stayId, payload) {
        return Api.post(
            `stays/listings/${encodeURIComponent(stayId)}/reservations`,
            payload
        );
    },

    getReservation(reference) {
        return Api.get(
            `stays/reservations/${encodeURIComponent(reference)}`
        );
    },

    cancel(reference) {
        return Api.post(
            `stays/reservations/${encodeURIComponent(reference)}/cancel`
        );
    },

    paymentInstructions(reference) {
        return Api.get(
            `stays/reservations/${encodeURIComponent(reference)}/payment-instructions`
        );
    }
});

export function buildLaravelQuotePayload({
    unitId,
    planType,
    checkIn,
    checkOut,
    checkInTime,
    checkOutTime,
    adults,
    children = 0,
    infants = 0,
    pets = 0
}) {
    const unit = Number(unitId);

    if (!Number.isSafeInteger(unit) || unit < 1)
        throw new Error("Select a valid accommodation.");

    const plans = [
        "hourly", "nightly", "24h",
        "day24", "weekly", "monthly"
    ];

    if (!plans.includes(planType))
        throw new Error("Select a valid rental plan.");

    function datetime(day, time) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day))
            throw new Error("Select a valid date.");

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
            throw new Error("Select a valid time.");

        const value = `${day}T${time}:00+05:00`;

        if (!Number.isFinite(Date.parse(value)))
            throw new Error("Invalid booking date.");

        return `${day} ${time}`;
    }

    const start = datetime(checkIn, checkInTime);
    const end = datetime(checkOut, checkOutTime);

    if (end <= start)
        throw new Error("Check-out must be after check-in.");

    function count(value, min, max) {
        const n = Number(value);

        if (!Number.isInteger(n) || n < min || n > max)
            throw new Error("Invalid guest count.");

        return n;
    }

    return {
        unit_id: unit,
        plan_type: planType,
        check_in: start,
        check_out: end,
        adults: count(adults, 1, 1000),
        children: count(children, 0, 1000),
        infants: count(infants, 0, 1000),
        pets: count(pets, 0, 100)
    };
}

export const laravelStayLookups = Object.freeze({
    countries(params = {}) {
        return Api.get("countries", { params });
    },

    states(countryId, params = {}) {
        return Api.get("states", {
            params: { ...params, country_id: countryId }
        });
    },

    cities(stateId, params = {}) {
        return Api.get("cities", {
            params: { ...params, state_id: stateId }
        });
    },

    areas(cityId, params = {}) {
        return Api.get("areas", {
            params: { ...params, city_id: cityId }
        });
    },

    categories() {
        return Api.get("stays/categories");
    },

    amenities() {
        return Api.get("stays/amenities");
    }
});

export function buildLaravelStayPayload(input) {
    function integer(value, label, min = 1, max = 1000) {
        const n = Number(value);
        if (!Number.isSafeInteger(n) || n < min || n > max)
            throw new Error(`Invalid ${label}.`);
        return n;
    }

    function requiredText(value, label, min, max) {
        const text = String(value ?? "").trim();
        if (text.length < min || text.length > max)
            throw new Error(`Invalid ${label}.`);
        return text;
    }

    const accommodationType = input.accommodationType;

    if (!["entire", "private", "hostel"].includes(accommodationType))
        throw new Error("Select a valid accommodation type.");

    const bathrooms = Number(input.bathrooms);

    if (!Number.isFinite(bathrooms) || bathrooms < 0.5 || bathrooms > 500)
        throw new Error("Invalid bathroom count.");

    const payload = {
        title: requiredText(input.title, "listing title", 5, 150),
        description: requiredText(input.description, "description", 20, 10000),

        category_id: integer(input.categoryId, "Short Stay category", 1, Number.MAX_SAFE_INTEGER),
        accommodation_type: accommodationType,

        country_id: integer(input.countryId, "country", 1, Number.MAX_SAFE_INTEGER),
        state_id: integer(input.stateId, "state", 1, Number.MAX_SAFE_INTEGER),
        city_id: integer(input.cityId, "city", 1, Number.MAX_SAFE_INTEGER),

        address: requiredText(input.address, "property address", 5, 1000),

        max_guests: integer(input.maxGuests, "guest capacity"),
        adults: integer(input.adults, "adult capacity"),
        children: integer(input.children ?? 0, "children capacity", 0),
        infants: integer(input.infants ?? 0, "infant capacity", 0),

        bedrooms: integer(input.bedrooms, "bedrooms", 0, 500),
        beds: integer(input.beds, "beds"),
        bathrooms
    };

    if (input.areaId)
        payload.area_id = integer(input.areaId, "area", 1, Number.MAX_SAFE_INTEGER);

    if (input.areaName)
        payload.area_name = requiredText(input.areaName, "area name", 1, 150);

    if (input.addressUnit)
        payload.address_unit = requiredText(input.addressUnit, "address unit", 1, 100);

    if (payload.adults > payload.max_guests)
        throw new Error("Adult capacity exceeds maximum guests.");

    return payload;
}

export function buildLaravelUnitPayload(input) {
    const name = String(input.name ?? "").trim();
    const capacity = Number(input.capacity);
    const unitType = input.accommodationType;

    if (!name || name.length > 150)
        throw new Error("Invalid accommodation name.");

    if (!["entire", "private", "hostel"].includes(unitType))
        throw new Error("Invalid accommodation type.");

    if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 1000)
        throw new Error("Invalid accommodation capacity.");

    const pricing = Object.entries(input.rates ?? {}).map(
        ([plan, value]) => {
            const amount = Number(value);

            if (!["hourly", "nightly", "day24", "weekly", "monthly"].includes(plan))
                throw new Error("Invalid rental plan.");

            if (!Number.isFinite(amount) || amount < 1 ||
                amount > 999999999 ||
                !/^\d+(\.\d{1,2})?$/.test(String(amount)))
                throw new Error(`Invalid ${plan} price.`);

            return {
                plan_type: plan,
                amount
            };
        }
    );

    if (!pricing.length || pricing.length > 5)
        throw new Error("Select at least one valid rental plan.");

    return {
        name,
        unit_type: unitType,
        capacity,
        pricing
    };
}

export async function validateLaravelStayPhotos(photos) {
    if (!Array.isArray(photos) || !photos.length)
        throw new Error("Add at least one property photo.");

    for (const file of photos) {
        if (!(file instanceof Blob))
            throw new Error("Invalid photo file.");

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
            throw new Error("Only JPG, PNG and WebP photos are supported.");

        if (file.size > 10 * 1024 * 1024 || file.size === 0)
            throw new Error("Invalid photo size. Maximum 10 MB.");

        const bitmap = await createImageBitmap(file);

        try {
            if (
                bitmap.width < 320 ||
                bitmap.height < 240 ||
                bitmap.width > 8000 ||
                bitmap.height > 8000
            ) {
                throw new Error("Photo dimensions are outside the supported range.");
            }
        } finally {
            bitmap.close();
        }
    }
}

export async function uploadLaravelStayPhotos(
    stayId,
    photos,
    onProgress
) {
    if (!/^[1-9]\d*$/.test(String(stayId)))
        throw new Error("Invalid Laravel property ID.");

    await validateLaravelStayPhotos(photos);

    const uploaded = [];

    for (let index = 0; index < photos.length; index++) {
        const file = photos[index];
        const form = new FormData();

        form.append("image", file, file.name || `property-${index + 1}`);
        form.append("is_cover", index === 0 ? "1" : "0");

        const response = await laravelStayApi.uploadImage(stayId, form);

        uploaded.push(response.data?.data ?? response.data);

        if (typeof onProgress === "function")
            onProgress(index + 1, photos.length);
    }

    return uploaded;
}

const activePropertySubmissions = new Set();

export async function submitLaravelProperty({
    ownerId,
    property,
    units,
    photos,
    onProgress
}) {
    if (!ownerId)
        throw new Error("Please sign in first.");

    const key = `cahubb-stay-submission-${ownerId}`;

    if (activePropertySubmissions.has(key))
        throw new Error("Submission already in progress.");

    activePropertySubmissions.add(key);

    let stayId = null;

    const progress = message => onProgress?.(message);

    const save = status => localStorage.setItem(
        key,
        JSON.stringify({ stayId, status, updatedAt: Date.now() })
    );

    try {
        const previous = JSON.parse(
            localStorage.getItem(key) || "null"
        );

        if (previous && previous.status !== "submitted")
            throw new Error(
                "Check your previous submission in the host dashboard before retrying."
            );

        const payload = buildLaravelStayPayload(property);

        if (payload.accommodation_type !== "entire")
            throw new Error(
                "Private room and hostel sleeping inventory integration is pending."
            );

        if (!Array.isArray(units) || units.length !== 1)
            throw new Error("Select one entire accommodation.");

        const unit = buildLaravelUnitPayload(units[0]);

        if (unit.capacity !== payload.max_guests)
            throw new Error("Accommodation capacity does not match guest capacity.");

        if (payload.adults + payload.children + payload.infants > payload.max_guests)
            throw new Error("Guest capacity exceeded.");

        await validateLaravelStayPhotos(photos);

        const metadata = await readLaravelStayMetadata();

        if (!metadata.categories.some(
            item => Number(item.id) === payload.category_id
        )) {
            throw new Error("Invalid Short Stay category.");
        }

        payload.amenity_ids = [...new Set(
            (property.amenityIds || []).map(Number)
        )];

        if (payload.amenity_ids.some(id =>
            !metadata.amenities.some(item => Number(item.id) === id)
        )) {
            throw new Error("Invalid property amenities.");
        }

        payload.pricing = unit.pricing.map(price => ({
            plan_type: price.plan_type === "day24"
                ? "24h"
                : price.plan_type,
            amount: price.amount
        }));

        if (payload.pricing.some(price =>
            !metadata.rental_plans.includes(price.plan_type)
        )) {
            throw new Error("Unsupported rental plan.");
        }

        if (property.checkIn)
            payload.check_in_time = property.checkIn;

        if (property.checkOut)
            payload.check_out_time = property.checkOut;

        progress("Creating property...");
        save("creating");

        const response = await laravelStayApi.createListing(payload);
        const record = response.data?.data;

        if (!/^[1-9]\d*$/.test(String(record?.id)))
            throw new Error("Invalid property creation response.");

        stayId = String(record.id);
        save("property-created");

        // Laravel creates the primary accommodation automatically.
        // Do not create another accommodation here.

        await uploadLaravelStayPhotos(
            stayId,
            photos,
            (done, total) =>
                progress(`Uploading ${done} of ${total} photos...`)
        );

        save("photos-uploaded");

        progress("Submitting for admin approval...");

        await laravelStayApi.submitListing(stayId);

        const verified = await laravelStayApi.getListing(stayId);
        const listing = verified.data?.data;

        if (
            String(listing?.id) !== stayId ||
            listing?.status !== "pending_review"
        ) {
            throw new Error("Check the submission status in your host dashboard.");
        }

        save("submitted");

        progress("Submitted for admin approval.");

        return stayId;

    } catch (error) {
        const validation = Object.values(
            error.response?.data?.errors || {}
        ).flat().join(" ");

        const message = validation ||
            error.response?.data?.message ||
            error.message ||
            "Submission failed.";

        throw new Error(
            stayId
                ? `${message} Property ID: ${stayId}. Check your host dashboard before retrying.`
                : message
        );

    } finally {
        activePropertySubmissions.delete(key);
    }
}

export async function readLaravelStayMetadata({ signal } = {}) {
    const response = await Api.get("stays/metadata", { signal });
    const data = response.data?.data;

    if (
        !Array.isArray(data?.categories) ||
        !Array.isArray(data?.amenities) ||
        !Array.isArray(data?.rental_plans)
    ) {
        throw new Error("Invalid Short Stay metadata response.");
    }

    return data;
}
