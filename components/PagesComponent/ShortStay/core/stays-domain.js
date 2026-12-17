export function hasActiveStayRequestHold(request, now) {
    return request.status === "pending" && typeof request.holdExpiresAt === "number" && request.holdExpiresAt > now;
}
export const staysFirebaseEnabled = false; // live backend intentionally excluded
export function utcDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
        return NaN;
    const parsed = Date.parse(`${value}T00:00:00.000Z`);
    return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value ? parsed : NaN;
}
export function validateStayDates(checkIn, checkOut, now = new Date()) {
    const start = utcDay(checkIn);
    const end = utcDay(checkOut);
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    if (!Number.isFinite(start) || !Number.isFinite(end))
        throw new Error("Please select valid check-in and check-out dates.");
    if (start < today)
        throw new Error("Check-in cannot be in the past.");
    const nights = (end - start) / 86400000;
    if (nights < 1 || nights > 30)
        throw new Error("Choose a stay from 1 to 30 nights.");
    if ((start - today) / 86400000 > 365)
        throw new Error("Bookings can be requested up to a year ahead.");
    return nights;
}
export function validateStayDraft(draft) {
    if (draft.title.trim().length < 12 || draft.title.trim().length > 100)
        throw new Error("Enter a title between 12 and 100 characters.");
    if (draft.description.trim().length < 40 || draft.description.trim().length > 1500)
        throw new Error("Describe the accommodation in 40–1,500 characters.");
    if (draft.city !== "Lahore" || draft.area.trim().length < 3 || draft.area.trim().length > 80)
        throw new Error("Enter a valid Lahore neighborhood.");
    if (!["Apartment", "Entire home", "Private room", "Single room", "Guesthouse"].includes(draft.category))
        throw new Error("Select a valid stay type.");
    if (!["Private", "Shared", "Not applicable"].includes(draft.bathroomAccess))
        throw new Error("Select a valid bathroom arrangement.");
    if ((draft.category === "Single room" || draft.category === "Private room") && draft.bathroomAccess === "Not applicable")
        throw new Error("Choose a private or shared bathroom for a room listing.");
    if (draft.category === "Single room" && (draft.bedrooms !== 1 || draft.maxGuests > 2))
        throw new Error("A single room must have 1 bedroom and accommodate at most 2 guests.");
    if (!Number.isInteger(draft.nightlyRatePkr) || draft.nightlyRatePkr < 1000 || draft.nightlyRatePkr > 1000000)
        throw new Error("Nightly price must be between PKR 1,000 and PKR 1,000,000.");
    if (!Number.isInteger(draft.bedrooms) || draft.bedrooms < 1 || draft.bedrooms > 20 || !Number.isInteger(draft.bathrooms) || draft.bathrooms < 1 || draft.bathrooms > 20)
        throw new Error("Enter valid bedroom and bathroom counts.");
    if (!Number.isInteger(draft.maxGuests) || draft.maxGuests < 1 || draft.maxGuests > 30)
        throw new Error("Guest capacity must be 1–30.");
    if (draft.imageUrls.length < 1 || draft.imageUrls.length > 8 || draft.imageUrls.some((url) => !url.startsWith("https://")))
        throw new Error("Upload at least one accommodation photo (maximum 8).");
}
