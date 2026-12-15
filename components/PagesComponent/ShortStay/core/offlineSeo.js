// No live catalogue or SEO claims while backend is disconnected.
export async function getPublicStaySeo() { return null; }
export const STAY_AREA_INDEXING_ENABLED = false;
export async function isSeoIndexable() { return false; }
export async function getStayLocation(city, area) { if (!city || !/^[a-z0-9-]+$/.test(city) || area && !/^[a-z0-9-]+$/.test(area))
    return null; const label = s => s ? s.split("-").map(x => x[0]?.toUpperCase() + x.slice(1)).join(" ") : ""; return { city: label(city), area: label(area), matches: [] }; }
