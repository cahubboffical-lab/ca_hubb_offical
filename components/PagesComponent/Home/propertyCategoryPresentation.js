// Display-only normalization. Never rewrite backend slugs or category IDs.
const definitions = [
  ['farm-house', 'Farm House', 'farm', 7, /farm[\s-]*house/],
  ['residential-building', 'Residential Building', 'building', 8, /residential[\s-]*building/],
  ['residential-floor', 'Residential Floor', 'floor', 9, /residential[\s-]*floor|portion/],
  ['guest-house', 'Guest House', 'guest', 12, /guest[\s-]*house/],
  ['villa', 'Villa', 'villa', 6, /\bvilla[s]?\b/],
  ['houses', 'Houses', 'house', 0, /\bhouses?\b/],
  ['apartments', 'Apartments', 'apartment', 1, /\bapartments?\b/],
  ['flat', 'Flats', 'flat', 2, /\bflats?\b/],
  ['lands', 'Plots', 'plot', 3, /\b(?:lands?|plots?)\b/],
  ['office', 'Offices', 'office', 4, /\boffices?\b/],
  ['shop', 'Shops', 'shop', 5, /\bshops?\b/],
  ['warehouse', 'Warehouse', 'warehouse', 10, /\bwarehouses?\b/],
  ['showroom', 'Showroom', 'showroom', 11, /\bshowrooms?\b/],
  ['commercial', 'Commercial', 'commercial', 13, /commercial/],
  ['room', 'Rooms', 'room', 14, /\brooms?\b/],
];
export function presentPropertyCategory(row) {
  const raw = String(row.name || row.translated_name || row.slug || '').trim();
  const key = `${raw} ${row.slug || ''}`.toLowerCase().replace(/_/g, '-');
  const match = definitions.find(([, , , , re]) => re.test(key));
  if (match) {
    const [preferred, label, icon, rank] = match;
    return { ...row, label, icon, rank, preferred };
  }
  return { ...row, label: raw, icon: 'other', rank: 100, preferred: '' };
}
export function uniquePropertyCategories(rows) {
  const byLabel = new Map();
  for (const row of rows || []) {
    if (!row?.slug) continue;
    const item = presentPropertyCategory(row);
    const key = item.label.toLowerCase().replace(/\s+/g, ' ').trim();
    const previous = byLabel.get(key);
    const score = x => x.slug === x.preferred ? 0 : /-\d+$/.test(x.slug) ? 2 : 1;
    if (!previous || score(item) < score(previous)) byLabel.set(key, item);
  }
  return [...byLabel.values()].sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label));
}
