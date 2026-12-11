import { House, Building2, Building, MapPin, BriefcaseBusiness, Store, Castle, Tractor, Hotel, Layers, Warehouse, CarFront, Landmark, BedDouble, DoorOpen, LayoutGrid } from 'lucide-react';
const icons = { house: House, apartment: Building2, flat: Building, plot: MapPin, office: BriefcaseBusiness, shop: Store, villa: Castle, farm: Tractor, building: Hotel, floor: Layers, warehouse: Warehouse, showroom: CarFront, commercial: Landmark, guest: BedDouble, room: DoorOpen, other: LayoutGrid };
export default function PropertyCategoryIcon({ kind, size = 19 }) {
  const Icon = icons[kind] || LayoutGrid;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
