export const demoStays = [];
export const stayTypes = ["Entire home", "Apartment", "Private room", "Single room", "Guesthouse"];
export const stayAmenities = ["Wi-Fi", "Air conditioning", "Kitchen", "Parking", "Workspace", "TV", "Power backup"];
export const formatPkr = (amount) => `PKR ${amount.toLocaleString("en-PK")}`;
export function nightCount(checkIn, checkOut) {
    const from = Date.parse(`${checkIn}T00:00:00Z`);
    const to = Date.parse(`${checkOut}T00:00:00Z`);
    if (!Number.isFinite(from) || !Number.isFinite(to))
        return 0;
    return Math.max(0, Math.round((to - from) / 86400000));
}
export const demoStayExtras = {};
