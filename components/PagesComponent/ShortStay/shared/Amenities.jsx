"use client";
import { useState } from "react";
import { Wifi, Snowflake, Thermometer, Tv, Droplets, BatteryCharging, BedDouble, Bath, CookingPot, Shirt, Utensils, Car, ArrowUpDown, Sun, Trees, ShieldCheck, Laptop, Dumbbell, Waves, Flame, BriefcaseMedical, Plug, Wind, Coffee, Plus, X, Check, } from "lucide-react";
export function defaultAmenities() {
    return {
        selected: [],
        custom: [],
    };
}
const groups = [
    {
        title: "Essentials",
        description: "Everyday comforts for guests",
        items: [
            { name: "Wi-Fi", icon: Wifi },
            { name: "Air Conditioning", icon: Snowflake },
            { name: "Heating", icon: Thermometer },
            { name: "TV", icon: Tv },
            { name: "Hot Water", icon: Droplets },
            { name: "Electricity Backup", icon: BatteryCharging },
            { name: "Bed Linen", icon: BedDouble },
            { name: "Towels", icon: Bath },
        ],
    },
    {
        title: "Kitchen & Laundry",
        description: "Cooking and washing facilities",
        items: [
            { name: "Kitchen", icon: CookingPot },
            { name: "Refrigerator", icon: Plug },
            { name: "Microwave", icon: Coffee },
            { name: "Washing Machine", icon: Wind },
            { name: "Iron", icon: Shirt },
            { name: "Dining Area", icon: Utensils },
        ],
    },
    {
        title: "Parking & Building",
        description: "Building facilities and accessibility",
        items: [
            { name: "Free Parking", icon: Car },
            { name: "Paid Parking", icon: Car },
            { name: "Elevator", icon: ArrowUpDown },
            { name: "Balcony", icon: Sun },
            { name: "Garden", icon: Trees },
            { name: "Security / CCTV", icon: ShieldCheck },
        ],
    },
    {
        title: "Extra Comfort",
        description: "Additional facilities",
        items: [
            { name: "Workspace", icon: Laptop },
            { name: "Gym", icon: Dumbbell },
            { name: "Swimming Pool", icon: Waves },
            { name: "BBQ Area", icon: Flame },
            { name: "First Aid Kit", icon: BriefcaseMedical },
            { name: "Fire Extinguisher", icon: ShieldCheck },
        ],
    },
];
export default function Amenities({ value, onChange, }) {
    const [customName, setCustomName] = useState("");
    function toggle(name) {
        const exists = value.selected.includes(name);
        onChange({
            ...value,
            selected: exists
                ? value.selected.filter(item => item !== name)
                : [...value.selected, name],
        });
    }
    function addCustom() {
        const name = customName.trim();
        if (!name)
            return;
        const exists = [
            ...value.selected,
            ...value.custom,
        ].some(item => item.toLowerCase() === name.toLowerCase());
        if (exists)
            return;
        onChange({
            selected: [...value.selected, name],
            custom: [...value.custom, name],
        });
        setCustomName("");
    }
    function removeCustom(name) {
        onChange({
            selected: value.selected.filter(item => item !== name),
            custom: value.custom.filter(item => item !== name),
        });
    }
    function clearAll() {
        onChange(defaultAmenities());
    }
    return (<div className="space-y-7">
      <div>
        <h2 className="text-2xl font-bold text-[#09243E] dark:text-foreground">
          What amenities does your property offer?
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-muted-foreground">
          Select all facilities your guests can actually use.
          You can choose multiple options.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-[#09243E] dark:text-foreground">
          {value.selected.length} amenities selected
        </p>

        <button type="button" onClick={clearAll} disabled={value.selected.length === 0} className="text-sm font-medium text-red-600 disabled:opacity-40 dark:text-[#FCA5A5]">
          Clear all
        </button>
      </div>

      {groups.map(group => (<section key={group.title} className="border-t border-gray-200 pt-6 dark:border-border">
          <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
            {group.title}
          </h3>

          <p className="mb-4 mt-1 text-sm text-gray-500 dark:text-muted-foreground">
            {group.description}
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {group.items.map(item => {
                const selected = value.selected.includes(item.name);
                const Icon = item.icon;
                return (<button key={item.name} type="button" aria-pressed={selected} onClick={() => toggle(item.name)} className={`relative flex min-h-[108px] flex-col items-center justify-center gap-3 rounded-xl border p-3 text-center transition ${selected
                        ? "border-2 border-[#ECAE40] bg-[#FFF8E8] dark:bg-[#302719]"
                        : "border-gray-200 bg-white hover:border-[#ECAE40] dark:border-border dark:bg-card"}`}>
                  <span className="absolute right-2 top-2">
                    {selected ? (<Check size={17} className="text-[#ECAE40] dark:text-[#F1CC79]"/>) : null}
                  </span>

                  <Icon size={25} className="text-[#09243E] dark:text-foreground"/>

                  <span className="text-sm font-medium text-[#09243E] dark:text-foreground">
                    {item.name}
                  </span>
                </button>);
            })}
          </div>
        </section>))}

      <section className="border-t border-gray-200 pt-6 dark:border-border">
        <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
          Other facilities
        </h3>

        <p className="mb-3 mt-1 text-sm text-gray-500 dark:text-muted-foreground">
          Add a facility that is not listed above.
        </p>

        <div className="flex gap-2">
          <input value={customName} maxLength={50} onChange={event => setCustomName(event.target.value)} onKeyDown={event => {
            if (event.key === "Enter") {
                event.preventDefault();
                addCustom();
            }
        }} placeholder="e.g. Water filtration system" className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#ECAE40] dark:border-border"/>

          <button type="button" onClick={addCustom} disabled={!customName.trim()} className="flex items-center gap-1 rounded-xl bg-[#09243E] px-4 py-3 font-medium text-white disabled:opacity-40">
            <Plus size={17}/>
            Add
          </button>
        </div>

        {value.custom.length > 0 && (<div className="mt-4 flex flex-wrap gap-2">
            {value.custom.map(name => (<span key={name} className="inline-flex items-center gap-2 rounded-full bg-[#FFF8E8] px-3 py-2 text-sm text-[#09243E] dark:bg-[#302719] dark:text-foreground">
                {name}

                <button type="button" aria-label={`Remove ${name}`} onClick={() => removeCustom(name)} className="text-red-600 dark:text-[#FCA5A5]">
                  <X size={15}/>
                </button>
              </span>))}
          </div>)}
      </section>

      <div className="rounded-xl bg-[#F5F7FA] p-4 dark:bg-card">
        <p className="text-sm font-medium text-[#09243E] dark:text-foreground">
          Remember
        </p>

        <p className="mt-1 text-sm text-gray-600 dark:text-muted-foreground">
          Only select amenities that are available to guests.
          You can leave this entire step empty if your property
          does not offer these facilities.
        </p>
      </div>
    </div>);
}
