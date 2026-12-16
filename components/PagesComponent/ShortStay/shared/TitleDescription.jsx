"use client";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, Eye, Info, Pencil, Plus, Sparkles, X, } from "lucide-react";
export function defaultTitleDescription() {
    return {
        title: "",
        description: "",
        highlights: [],
    };
}
export function validTitleDescription(value) {
    const titleLength = value.title.trim().length;
    const descriptionLength = value.description.trim().length;
    return (titleLength >= 10 &&
        titleLength <= 80 &&
        descriptionLength >= 50 &&
        descriptionLength <= 1500);
}
const suggestedHighlights = [
    "Family friendly",
    "Couples welcome",
    "Business travel",
    "Peaceful location",
    "City view",
    "Near shopping",
    "Near public transport",
    "Self check-in",
    "Great for long stays",
];
export default function TitleDescription({ value, onChange, }) {
    const [preview, setPreview] = useState(false);
    const [custom, setCustom] = useState("");
    const [showAiInfo, setShowAiInfo] = useState(false);
    function update(key, nextValue) {
        onChange({ ...value, [key]: nextValue });
    }
    function toggleHighlight(name) {
        update("highlights", value.highlights.includes(name)
            ? value.highlights.filter((item) => item !== name)
            : [...value.highlights, name]);
    }
    function addHighlight() {
        const name = custom.trim();
        if (!name)
            return;
        if (value.highlights.some((item) => item.toLowerCase() === name.toLowerCase()) ||
            suggestedHighlights.some((item) => item.toLowerCase() === name.toLowerCase()))
            return;
        update("highlights", [...value.highlights, name]);
        setCustom("");
    }
    const titleLength = value.title.trim().length;
    const descriptionLength = value.description.trim().length;
    return (<div className="space-y-7">
      <div>
        <h2 className="text-2xl font-semibold text-[#09243E] dark:text-foreground">
          Give your property a great introduction
        </h2>
        <p className="mt-2 text-gray-500 dark:text-muted-foreground">
          Write a clear title and short description to help
          guests understand your property.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b pb-4">
        <button type="button" onClick={() => setPreview(false)} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ${!preview
            ? "bg-[#09243E] text-white"
            : "border text-[#09243E] dark:text-foreground"}`}>
          <Pencil size={16}/>
          Edit Details
        </button>

        <button type="button" onClick={() => setPreview(true)} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ${preview
            ? "bg-[#09243E] text-white"
            : "border text-[#09243E] dark:text-foreground"}`}>
          <Eye size={16}/>
          Guest Preview
        </button>
      </div>

      {!preview ? (<>
          <div>
            <div className="mb-2 flex justify-between gap-3">
              <label htmlFor="stay-title" className="font-semibold text-[#09243E] dark:text-foreground">
                Property title *
              </label>
              <span className="text-sm text-gray-500 dark:text-muted-foreground">
                {value.title.length}/80
              </span>
            </div>

            <input id="stay-title" value={value.title} maxLength={80} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Cozy 2-Bedroom Apartment in DHA Lahore" className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#ECAE40] dark:border-border"/>

            <p className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-muted-foreground">
              {titleLength >= 10 ? (<CheckCircle2 size={15} className="text-green-600"/>) : (<Info size={15}/>)}
              Enter at least 10 characters. Keep the title accurate.
            </p>
          </div>

          <div>
            <div className="mb-2 flex justify-between gap-3">
              <label htmlFor="stay-description" className="font-semibold text-[#09243E] dark:text-foreground">
                About your property *
              </label>
              <span className="text-sm text-gray-500 dark:text-muted-foreground">
                {value.description.length}/1500
              </span>
            </div>

            <textarea id="stay-description" value={value.description} maxLength={1500} onChange={(event) => update("description", event.target.value)} rows={6} placeholder="Describe the space, sleeping arrangements, comfort and what guests can expect." className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#ECAE40] dark:border-border"/>

            <p className="mt-2 text-xs text-gray-500 dark:text-muted-foreground">
              {descriptionLength < 50
                ? `Add ${50 - descriptionLength} more characters.`
                : "Description length is valid."}
            </p>

            <button type="button" onClick={() => setShowAiInfo(!showAiInfo)} className="mt-4 flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium text-[#09243E] dark:text-foreground">
              <Sparkles size={17}/>
              Improve with AI
            </button>

            {showAiInfo && (<div className="mt-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-600 dark:bg-card dark:text-muted-foreground">
                AI writing assistance is not connected in this
                local demo yet. Your existing description has
                not been changed.
              </div>)}
          </div>

          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="text-lg font-semibold text-[#09243E] dark:text-foreground">
                Property highlights
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                Optional. Choose only highlights that are true.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {suggestedHighlights.map((name) => {
                const selected = value.highlights.includes(name);
                return (<button key={name} type="button" aria-pressed={selected} onClick={() => toggleHighlight(name)} className={`flex min-h-14 items-center gap-2 rounded-xl border-2 p-3 text-left text-sm ${selected
                        ? "border-[#ECAE40] bg-[#FFF8E8] dark:bg-[#302719]"
                        : "border-gray-200 hover:border-[#ECAE40] dark:border-border"}`}>
                    {selected ? (<CheckCircle2 size={18} className="shrink-0 text-[#ECAE40] dark:text-[#F1CC79]"/>) : (<Circle size={18} className="shrink-0 text-gray-400 dark:text-muted-foreground"/>)}
                    <span className="text-[#09243E] dark:text-foreground">{name}</span>
                  </button>);
            })}
            </div>

            <div className="flex gap-2">
              <input value={custom} maxLength={60} onChange={(event) => setCustom(event.target.value)} onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    addHighlight();
                }
            }} placeholder="Add another highlight" aria-label="Custom property highlight" className="min-w-0 flex-1 rounded-xl border px-4 py-3 outline-none focus:border-[#ECAE40]"/>

              <button type="button" onClick={addHighlight} disabled={!custom.trim()} className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-[#09243E] disabled:opacity-40 dark:text-foreground">
                <Plus size={16}/>
                Add
              </button>
            </div>

            {value.highlights
                .filter((item) => !suggestedHighlights.includes(item))
                .map((name) => (<div key={name} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 dark:bg-card">
                  <span className="text-sm">{name}</span>
                  <button type="button" onClick={() => toggleHighlight(name)} aria-label={`Remove ${name}`}>
                    <X size={17}/>
                  </button>
                </div>))}
          </section>

          <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600 dark:bg-card dark:text-muted-foreground">
            Amenities, guest capacity and nearby places are
            already stored in previous sections. You do not
            need to type them again.
          </div>
        </>) : (<div className="space-y-5">
          <div className="rounded-xl border p-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#ECAE40] dark:text-[#F1CC79]">
              Guest listing preview
            </p>

            <h3 className="text-xl font-bold text-[#09243E] dark:text-foreground">
              {value.title.trim() || "Your property title"}
            </h3>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600 dark:text-muted-foreground">
              {value.description.trim() ||
                "Your description will appear here."}
            </p>

            {value.highlights.length > 0 && (<div className="mt-5 border-t pt-4">
                <p className="mb-3 font-semibold text-[#09243E] dark:text-foreground">
                  Highlights
                </p>

                <div className="flex flex-wrap gap-2">
                  {value.highlights.map((name) => (<span key={name} className="rounded-lg bg-[#FFF8E8] px-3 py-2 text-xs text-[#09243E] dark:bg-[#302719] dark:text-foreground">
                      {name}
                    </span>))}
                </div>
              </div>)}
          </div>

          <button type="button" onClick={() => setPreview(false)} className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-[#09243E] dark:text-foreground">
            <ArrowLeft size={17}/>
            Edit Description
          </button>
        </div>)}

      {!validTitleDescription(value) && (<p className="text-sm text-amber-700 dark:text-[#F1CC79]">
          Complete the required title and description to
          continue to the next step.
        </p>)}
    </div>);
}
