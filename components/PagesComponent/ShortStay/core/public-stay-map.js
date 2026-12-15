export function fromApproved(stay) {
    const smart = stay.smartStay;
    const gallery = smart?.photoTour?.length ? [...smart.photoTour].sort((a, b) => a.order - b.order) : [];
    const cover = gallery.find(p => p.isCover)?.url || gallery[0]?.url || stay.imageUrls[0] || "/cahubb-short-stay/no-photo.svg";
    const category = smart?.categoryKey || stay.category;
    const planKeys = smart ? Object.keys(smart.pricing.plans).filter(p => smart.pricing.plans[p]) : ["nightly"];
    const privacy = smart?.rooms.privacy.bathroom?.toString().toLowerCase() || "";
    return { id: stay.id, title: stay.title, city: smart?.location.city || stay.city, area: smart?.location.area || stay.area,
        category, accommodation: smart?.accommodationType || "entire", image: cover,
        bedrooms: smart?.rooms.bedrooms ?? stay.bedrooms, bathrooms: smart?.rooms.bathrooms ?? stay.bathrooms,
        beds: smart?.rooms.beds ?? stay.bedrooms,
        guests: smart ? smart.rooms.adults + smart.rooms.children : stay.maxGuests,
        price: stay.nightlyRatePkr, amenities: smart ? [...smart.rooms.amenities, ...smart.rooms.customAmenities] : stay.amenities,
        description: stay.description, images: gallery.length ? gallery.map(p => p.url) : stay.imageUrls,
        highlights: smart?.highlights || [], plans: planKeys,
        petFriendly: smart ? smart.pricing.rules.pets : null,
        privateBathroom: privacy.includes("private") ? true : privacy.includes("shared") ? false : null,
        bookingMode: (stay.ownerBookingPreferences?.autoBooking ?? smart?.pricing.autoBooking ?? true) ? "instant" : "request", cancellation: smart?.pricing.cancellation || "", isDemo: false };
}
