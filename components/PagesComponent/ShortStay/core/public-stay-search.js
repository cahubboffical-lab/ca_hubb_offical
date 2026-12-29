export function filterStayCandidates(catalog, f) {
    const q = f.query.toLocaleLowerCase().trim(), city = f.city.toLocaleLowerCase().trim();
    return catalog.filter(s => (!city || s.city.trim().toLocaleLowerCase() === city) && (!q || `${s.title} ${s.area} ${s.city} ${s.category}`.toLocaleLowerCase().includes(q)) &&
        (!f.type || s.category === f.type) && (f.live && f.hasDates || s.guests >= f.guests) && s.bedrooms >= f.bedrooms && s.bathrooms >= f.bathrooms && (!f.minPrice && !f.maxPrice || s.pricePlan === "nightly" && s.price != null && s.price >= Number(f.minPrice || 0) && s.price <= Number(f.maxPrice || Infinity)) &&
        f.amenities.every(a => s.amenities.some(v => v.toLowerCase() === a.toLowerCase())) && f.plans.every(p => s.plans.includes(p)) && (!f.pets || s.petFriendly === true) && (!f.privateBath || s.privateBathroom === true) && (!f.instant || s.bookingMode === "instant") && (!f.flexible || s.cancellation === "flexible"));
}
