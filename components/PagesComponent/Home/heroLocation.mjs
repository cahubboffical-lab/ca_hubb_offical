export function locationLabel(location) {
  return location?.address_translated || location?.formattedAddress || location?.area || location?.city || location?.state || location?.country || 'Search Location';
}
export function hasCoordinates(location) {
  const lat=location?.lat, lng=location?.long;
  return lat != null && lng != null && String(lat).trim() !== '' && String(lng).trim() !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && Math.abs(Number(lat))<=90 && Math.abs(Number(lng))<=180;
}
export function applyHeroLocation(params, location, radius) {
  for (const key of ['areaId','area','city','state','country','lat','lng','km_range']) params.delete(key);
  if (location?.country) params.set('country',location.country);
  if (location?.state) params.set('state',location.state);
  if (location?.city) params.set('city',location.city);
  if (location?.areaId) { params.set('areaId',String(location.areaId)); if(location.area)params.set('area',location.area); }
  if(location?.searchMode !== 'city' && Number(radius)>0 && hasCoordinates(location)) {
    params.set('lat',String(location.lat)); params.set('lng',String(location.long)); params.set('km_range',String(radius));
  }
  return params;
}
