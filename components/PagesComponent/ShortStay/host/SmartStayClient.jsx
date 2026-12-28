"use client";
import { draftKey } from "../draftKey";
import Link from "next/link";
import { smartCapacityIssue, validRoomsGuests } from "@/components/PagesComponent/ShortStay/shared/RoomsGuests";
import SmartReviewStep from "./SmartReviewStep";
import SmartPricingStep, { defaultSmartPricing, restoreSmartPricing, validSmartPricing } from "./SmartPricingStep";
import SmartTitleDescriptionStep, { emptySmartListingCopy, restoreSmartListingCopy, suggestedListingCopy } from "./SmartTitleDescriptionStep";
import SmartPhotoTourStep, { clearSmartPhotoTour } from "./SmartPhotoTourStep";
import SmartRoomsStep, { defaultSmartRooms, restoreSmartRooms } from "./SmartRoomsStep";
import SmartLocationStep, { emptySmartLocation, restoreSmartLocation, } from "./SmartLocationStep";
import Api from "@/api/AxiosInterceptors";
import { metadata, errorText, validatePhotos } from "../core/laravelListingSubmission.mjs";
import { readSmartStayLocalPhotos } from "../core/smart-stay-photo-bridge";
import { categoryFor, selectedCategory, inventoryIssue, locationIssue, pricingIssue, wizardFields, finalPayloadIssue } from "../core/smartWizardValidation.mjs";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bed, BedDouble, Building2, createLucideIcon, Check, CheckCircle2, DoorOpen, Hotel, House, RotateCcw, UsersRound, } from "lucide-react";
const STORAGE_KEY = () => draftKey("cahubb-smart-stay-draft-v1");
const steps = [
    "Accommodation",
    "Property Category",
    "Location",
    "Rooms & Amenities",
    "Photo Tour",
    "Description",
    "Pricing & Rules",
    "Review & Finish",
];
const options = [
    {
        value: "entire",
        title: "An entire place",
        description: "Guests have the whole place to themselves.",
        icon: House,
    },
    {
        value: "private",
        title: "A room",
        description: "Guests have their own room in a home, plus access to shared spaces.",
        icon: DoorOpen,
    },
    {
        value: "hostel",
        title: "A shared room in a hostel",
        description: "Guests sleep in a shared room in a professionally managed hostel with staff onsite 24/7.",
        icon: UsersRound,
    },
];
const GuesthouseIcon = createLucideIcon("Guesthouse", [
    ["path", { d: "M3 10L12 3l9 7v10H3z", key: "house" }],
    ["path", { d: "M6 18v-6m0 4h12m0 2v-4a1 1 0 0 0-1-1h-6v3", key: "bed" }],
    ["circle", { cx: "8.5", cy: "13.5", r: "0.5", key: "pillow" }],
]);
const FarmhouseIcon = createLucideIcon("Farmhouse", [
    ["path", { d: "M2 11l10-8 10 8M4 10v10h16V10M4 13h16M8 13v7m8-7v7", key: "porch" }],
    ["path", { d: "M11 8h2", key: "attic" }],
]);
const CottageIcon = createLucideIcon("Cottage", [
    ["path", { d: "M2 13L12 4l10 9M5 11v9h14v-9m-3-3V4h3v7M10 20v-5h4v5", key: "cabin" }],
]);
const OtherPlaceIcon = createLucideIcon("OtherPlace", [
    ["path", { d: "M3 10L12 3l9 7v10H3zM8 14h.01m4 0h.01m4 0h.01", key: "house-with-ellipsis" }],
]);
const categoryOptions = {
    entire: [
        { id: "house", icon: House, title: "House", description: "An entire house, villa or bungalow." },
        { id: "apartment", icon: Building2, title: "Apartment", description: "A complete apartment, flat or penthouse." },
        { id: "guesthouse", icon: GuesthouseIcon, title: "Guesthouse", description: "An entire guesthouse for exclusive use." },
        { id: "farmhouse", icon: FarmhouseIcon, title: "Farmhouse", description: "A farmhouse with private guest accommodation." },
        { id: "villa", icon: House, title: "Villa", description: "A complete villa." },
        { id: "hotel", icon: Hotel, title: "Hotel", description: "Hotel accommodation." },
        { id: "cottage", icon: CottageIcon, title: "Cottage", description: "Choose a matching official category when available." },
        { id: "other", icon: OtherPlaceIcon, title: "Other entire place", description: "Another kind of complete accommodation." },
    ],
    private: [
        { id: "house-room", icon: House, title: "Room in a house", description: "A private bedroom inside a house." },
        { id: "apartment-room", icon: Building2, title: "Room in an apartment", description: "A private room inside an apartment." },
        { id: "guesthouse-room", icon: GuesthouseIcon, title: "Room in a guesthouse", description: "A private guestroom with possible shared facilities." },
        { id: "farmhouse-room", icon: FarmhouseIcon, title: "Room in a farmhouse", description: "A private room within a farmhouse." },
        { id: "other-room", icon: Bed, title: "Other private room", description: "Another kind of private bedroom." },
    ],
    hostel: [
        { id: "hostel-dorm", icon: BedDouble, title: "Hostel dormitory", description: "A bed in a shared hostel room." },
        { id: "hostel-building", icon: Hotel, title: "Private hostel building", description: "A managed hostel offering shared sleeping spaces." },
        { id: "hostel-other", icon: UsersRound, title: "Other managed hostel", description: "Another professionally managed shared hostel accommodation." },
    ],
};
function validType(value) {
    return value === "entire" || value === "private" || value === "hostel";
}
export default function SmartStayClient() {
    const [selection, setSelection] = useState("entire");
    const [step, setStep] = useState(1);
    const [maxReached, setMaxReached] = useState(1);
    const [listingCopy, setListingCopy] = useState({ ...emptySmartListingCopy, highlights: [] });
    const [pricingDetails, setPricingDetails] = useState(defaultSmartPricing());
    const [roomsDetails, setRoomsDetails] = useState(defaultSmartRooms);
    const [location, setLocation] = useState({
        ...emptySmartLocation,
    });
    const [propertyCategory, setPropertyCategory] = useState("");
    const [officialCategoryId,setOfficialCategoryId]=useState("");
    const [meta,setMeta]=useState(null),[metaError,setMetaError]=useState(""),[retryMeta,setRetryMeta]=useState(0);
    const [notice,setNotice]=useState(null),[checking,setChecking]=useState(false),[reviewReady,setReviewReady]=useState(false);
    const photoGuard=useRef(null);
    const navLock=useRef(false),restored=useRef(false);
    useEffect(()=>{const ctrl=new AbortController();setMeta(null);setMetaError("");metadata(Api,ctrl.signal).then(v=>{if(!ctrl.signal.aborted)setMeta(v);}).catch(e=>{if(!ctrl.signal.aborted)setMetaError(errorText(e));});return()=>ctrl.abort();},[retryMeta]);
    const [loaded, setLoaded] = useState(false);
    const [saveStatus, setSaveStatus] = useState("loading");
    useEffect(() => {
        const timer = window.setTimeout(() => {
            try {
                const raw = window.localStorage.getItem(STORAGE_KEY());
                if (raw) {
                    const draft = JSON.parse(raw);
                    if (draft.version === 1 && validType(draft.accommodationType)) {
                        setSelection(draft.accommodationType);
                        const matchingCategory = categoryOptions[draft.accommodationType]
                            .find((item) => item.id === draft.propertyCategory);
                        setPropertyCategory(matchingCategory?.id ?? "");
                        setOfficialCategoryId(String(draft.officialCategoryId||""));
                        setLocation(restoreSmartLocation(draft.location));
                        setPricingDetails(restoreSmartPricing(draft.pricingDetails));
                        setRoomsDetails(restoreSmartRooms(draft.roomsDetails));
                        // AUTO_FILL_STEP6_V1: Restore edits; fill only an entirely blank Step 6 draft.
                        const savedCopy = restoreSmartListingCopy(draft.listingCopy);
                        if (draft.step === 6 &&
                            matchingCategory &&
                            !savedCopy.title.trim() &&
                            !savedCopy.description.trim() &&
                            savedCopy.highlights.length === 0) {
                            setListingCopy(suggestedListingCopy(draft.accommodationType, matchingCategory.id, restoreSmartLocation(draft.location), restoreSmartRooms(draft.roomsDetails)));
                        }
                        else {
                            setListingCopy(savedCopy);
                        }
                        // Only Step 1 and Step 2 exist in this development version.
                        setStep(draft.step === 8 && matchingCategory ? 8 : draft.step === 7 && matchingCategory ? 7 : draft.step === 6 && matchingCategory ? 6 : draft.step === 5 && matchingCategory ? 5 : draft.step === 4 && matchingCategory ? 4 : draft.step === 3 && matchingCategory ? 3 : draft.step === 2 ? 2 : 1);
                        // SMART_STAY_NAV_GUARD_V1: restore only steps the host has actually reached.
                        setMaxReached(matchingCategory
                            ? Math.min(8, Math.max(1, Number.isInteger(draft.maxReached) ? Number(draft.maxReached) :
                                Number.isInteger(draft.step) ? Number(draft.step) : 1))
                            : draft.step === 2 ? 2 : 1);
                    }
                }
            }
            catch {
                // Invalid or unavailable local draft: use defaults.
            }
            setLoaded(true);
            setSaveStatus("saved");
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);
    useEffect(() => {
        if (!loaded)
            return;
        const timer = window.setTimeout(() => {
            try {
                const draft = {
                    version: 1,
                    accommodationType: selection,
                    propertyCategory,
                    officialCategoryId,
                    location,
                    roomsDetails,
                    listingCopy,
                    pricingDetails,
                    maxReached,
                    step,
                };
                window.localStorage.setItem(STORAGE_KEY(), JSON.stringify(draft));
                setSaveStatus("saved");
            }
            catch {
                setSaveStatus("saving");
            }
        }, 350);
        return () => window.clearTimeout(timer);
    }, [loaded, selection, propertyCategory, officialCategoryId, location, roomsDetails, listingCopy, pricingDetails, maxReached, step]);
    function chooseType(value) {
        if (value !== selection) {
            setPropertyCategory("");
            setOfficialCategoryId("");
        }
        setSelection(value);
        setSaveStatus("saving");
    }
    function chooseCategory(id) {
        setPropertyCategory(id);
        setOfficialCategoryId("");
        setSaveStatus("saving");
    }
    function changeLocation(next) {
        setLocation(next);
        setSaveStatus("saving");
    }
    const input={type:selection,category:propertyCategory,categoryId:officialCategoryId,location,rooms:roomsDetails,copy:listingCopy,pricing:pricingDetails,meta};
    const issue=(field,message)=>({field,message});
    function requiredStepError(n){
      if(n===1&&!validType(selection))return issue("stay-accommodation","Choose an accommodation type.");
      if(n===2){
        if(!meta)return issue("stay-category",metaError?"Unable to load official categories. Retry.":"Loading official categories. Please wait.");
        if(!propertyCategory)return issue("stay-category","Choose a property category.");
        if(!selectedCategory(selection,propertyCategory,meta,officialCategoryId))return issue("stay-category-official","Select a matching official property category.");
      }
      if(n===3)return locationIssue(location);
      if(n===4){
        const r=roomsDetails.rooms, kind=selection==="private"?"Private Room":selection==="hostel"?"Shared Room":propertyCategory==="apartment"?"Apartment":"House";
        const space=selection==="private"?"Private Room":selection==="hostel"?"Shared Room":"Entire Place";
        if(!["Furnished","Semi-furnished","Unfurnished"].includes(r.furnishing))return issue("furnishing","Select your furnishing type.");
        if(!validRoomsGuests(r,kind,space))return issue("stay-guest-count","Complete the guest counts, bedrooms, beds, bathrooms and furnishing selection.");
        const cap=smartCapacityIssue(r,Object.values(roomsDetails.bedTypes).reduce((a,b)=>a+Number(b),0));
        if(cap)return issue("stay-bed-types",cap);
        const inventory=inventoryIssue(selection,roomsDetails);if(inventory)return inventory;
        if(selection!=="entire")for(const k of [...(selection==="private"?["occupants"]:[]),"bedroomLock","bathroom","entrance"])if(!roomsDetails.privacy[k])return issue("stay-privacy-"+k,"Select the required "+({occupants:"occupancy",bedroomLock:"bedroom lock",bathroom:"bathroom",entrance:"entrance"})[k]+" arrangement.");
      }
      if(n===6){
        if(listingCopy.title.trim().length<10||listingCopy.title.trim().length>80)return issue("smart-stay-title","Enter a listing title of 10–80 characters.");
        if(listingCopy.description.trim().length<50||listingCopy.description.trim().length>1500)return issue("smart-stay-description","Enter a description of 50–1,500 characters.");
      }
      if(n===7){
        const p=pricingIssue(pricingDetails,meta);if(p)return p;
        if(!validSmartPricing(pricingDetails))return issue("stay-supported-settings","Check rental plan prices and booking settings.");
        const f=finalPayloadIssue(input);if(f)return issue("stay-supported-settings",f.message);
      }
      return null;
    }
    function showIssue(n,error){
      setReviewReady(false);setStep(n);setNotice({...error,step:n});setSaveStatus("saving");
    }
    function focusIssue(){
      const field=notice?.field;setNotice(null);
      window.setTimeout(()=>{const el=document.getElementById(field)||document.getElementById("stay-active-step");if(!el)return;el.scrollIntoView({behavior:"smooth",block:"center"});const focus=el.matches("input,textarea,button,select")?el:el.querySelector("input:not([type=hidden]),select,textarea,button:not([disabled])");focus?.focus({preventScroll:true});if(field==="stay-bed-types"&&el.tagName==="BUTTON")el.click();el.classList.add("ring-2","ring-red-500","rounded-lg");el.setAttribute("aria-invalid","true");window.setTimeout(()=>{el.classList.remove("ring-2","ring-red-500");el.removeAttribute("aria-invalid");},3500);},100);
    }
    async function checkPhotos(){try{if(photoGuard.current)await photoGuard.current();const photos=await readSmartStayLocalPhotos();await validatePhotos(photos);return null;}catch(e){return issue("stay-photo-upload",errorText(e));}}
    // Old drafts may have reached Review under weaker validation. Reopen the first incomplete step.
    useEffect(()=>{
      if(!loaded||!meta||restored.current)return;
      restored.current=true;
      for(let n=1;n<step;n++){const error=requiredStepError(n);if(error){showIssue(n,error);return;}}
      if(step>5){navLock.current=true;setChecking(true);void checkPhotos().then(error=>{if(error)showIssue(5,error);else if(step===8)setReviewReady(true);}).finally(()=>{navLock.current=false;setChecking(false);});}
    },[loaded,meta]);
    async function changeStep(next, fromNextButton = false) {
      if(navLock.current||next===step||next<1||next>8||(!fromNextButton&&next>maxReached)||(fromNextButton&&next!==step+1))return;
      if(next<=step){setReviewReady(false);setNotice(null);setStep(next);setSaveStatus("saving");window.scrollTo({top:0,behavior:"smooth"});return;}
      navLock.current=true;setChecking(true);
      try{
        // Recheck every preceding step, even when the numbered navigation already unlocked it.
        for(let n=1;n<next;n++){
          const error= n===5?await checkPhotos():requiredStepError(n);
          if(error){showIssue(n,error);return;}
        }
        if(next===6&&!listingCopy.title.trim()&&!listingCopy.description.trim()&&!listingCopy.highlights.length)setListingCopy(suggestedListingCopy(selection,propertyCategory,location,roomsDetails));
        setReviewReady(next===8);setNotice(null);setMaxReached(old=>Math.max(old,next));setStep(next);setSaveStatus("saving");window.scrollTo({top:0,behavior:"smooth"});
      }finally{navLock.current=false;setChecking(false);}
    }
    function resetDraft() {
        setReviewReady(false);
        if (!window.confirm("Start a new draft? Your current saved selection will be cleared.")) {
            return;
        }
        try {
            window.localStorage.removeItem(STORAGE_KEY());
        }
        catch {
            // The form can still reset in memory.
        }
        setSelection("entire");
        setPropertyCategory("");
        setOfficialCategoryId("");
        setNotice(null);
        setLocation({ ...emptySmartLocation });
        setRoomsDetails(defaultSmartRooms());
        setListingCopy({ ...emptySmartListingCopy, highlights: [] });
        setPricingDetails(defaultSmartPricing());
        void clearSmartPhotoTour().catch(() => {
            window.alert("Photo draft could not be cleared from browser storage.");
        });
        setStep(1);
        setMaxReached(1);
        setSaveStatus("saving");
    }
    const selected = options.find((option) => option.value === selection);
    return (<main className="pv-standard min-h-screen bg-[#F7F8FA] px-4 py-8 text-[#09243E] sm:py-12 dark:bg-background dark:text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/property/short-stay/host" className="inline-flex items-center gap-2 text-sm font-semibold text-[#09243E] hover:text-[#ECAE40] dark:text-foreground dark:hover:text-[#F1CC79]">
            <ArrowLeft className="size-4"/>
            Host dashboard
          </Link>

          <div className="flex items-center gap-3">
            <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-muted-foreground">
              {saveStatus === "saved" ? (<>
                  <CheckCircle2 className="size-4 text-green-600"/>
                  Saved on this device
                </>) : saveStatus === "saving" ? ("Saving...") : ("Loading draft...")}
            </span>

            <button type="button" onClick={resetDraft} disabled={!loaded || checking} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-border dark:bg-card dark:text-foreground">
              <RotateCcw className="size-3.5"/>
              Restart
            </button>
          </div>
        </header>

        {/* NUMBERED PROGRESS STEPPER */}
        <section aria-label="Listing progress" className="overflow-hidden rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-sm md:px-7 dark:border-border dark:bg-card dark:text-foreground">
          <div className="overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:thin]">
            <div className="grid min-w-[760px] grid-cols-8 gap-2">
              {steps.map((label, index) => {
            const number = index + 1;
            const complete = number < step;
            const active = number === step;
            const accessible = loaded && number <= maxReached;
            return (<button key={label} type="button" disabled={!accessible || !loaded || checking} onClick={() => changeStep(number)} aria-current={active ? "step" : undefined} className="flex min-w-0 flex-col items-center gap-2 text-center disabled:cursor-default">
                    <span className={`flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition ${complete
                    ? "border-[#09243E] bg-[#09243E] text-white"
                    : active
                        ? "border-[#D1A526] bg-[#D1A526] text-white dark:text-[#070B12]"
                        : "border-slate-200 bg-[#F5F5F5] text-slate-500 dark:border-border dark:bg-muted dark:text-muted-foreground"}`}>
                      {complete ? <Check className="size-5"/> : number}
                    </span>

                    <span className={`text-xs leading-4 ${active
                    ? "font-bold text-[#09243E] dark:text-foreground"
                    : "font-medium text-slate-600 dark:text-muted-foreground"}`}>
                      {label}
                    </span>
                  </button>);
        })}
            </div>
          </div>

          <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-muted dark:text-foreground">
            <div className="h-full bg-[#D1A526] transition-all duration-300" style={{ width: `${(step / steps.length) * 100}%` }}/>
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-muted-foreground">
            <span>Step {step} of 8</span>
            <span>{Math.round((step / 8) * 100)}% complete</span>
          </div>
        </section>

        {/* ACTIVE WIZARD CONTENT */}
        <section id="stay-active-step" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-7 dark:border-border dark:bg-card dark:text-foreground">
          {step === 1 ? (<>
              <h1 className="text-2xl font-bold tracking-tight text-[#09243E] md:text-3xl dark:text-foreground">
                What type of place will guests have?
              </h1>

              <p className="mt-2 text-sm text-muted-foreground">
                Choose the accommodation guests will be booking.
              </p>

              <div id="stay-accommodation" className="mt-7 space-y-3">
                {options.map((option) => {
                const Icon = option.icon;
                const active = selection === option.value;
                return (<button key={option.value} type="button" disabled={!loaded} aria-pressed={active} onClick={() => chooseType(option.value)} className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition sm:p-5 ${active
                        ? "border-[#ECAE40] bg-[#FBF6EA] ring-1 ring-[#ECAE40] dark:bg-[#302719]"
                        : "border-[#E2E8F0] bg-white hover:border-[#ECAE40] dark:border-border dark:bg-card"}`}>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-[#09243E] sm:text-lg dark:text-foreground">
                          {option.title}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-muted-foreground">
                          {option.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <Icon className={`size-8 ${active ? "text-[#ECAE40] dark:text-[#F1CC79]" : "text-[#344B68] dark:text-muted-foreground"}`} strokeWidth={1.7}/>
                        {active && (<CheckCircle2 className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/>)}
                      </div>
                    </button>);
            })}
              </div>
            </>) : step === 2 ? (<>
              <h1 className="text-2xl font-bold text-[#09243E] md:text-3xl dark:text-foreground">
                Accommodation category
              </h1>

              <p className="mt-3 text-sm text-muted-foreground">
                Selected: {selected?.title}
              </p>

              <p className="mt-5 text-sm font-semibold text-[#09243E] dark:text-foreground">
                What type of property is it?
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">
                Choose the option that best describes your accommodation.
              </p>

              <div id="stay-category" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categoryOptions[selection].map((item) => {
                const active = propertyCategory === item.id;
                const Icon = item.icon;
                return (<button key={item.id} type="button" disabled={!loaded} aria-pressed={active} onClick={() => chooseCategory(item.id)} className={`flex min-h-32 flex-col justify-between gap-3 rounded-xl border p-4 text-left transition ${active
                        ? "border-[#ECAE40] bg-[#FBF6EA] ring-1 ring-[#ECAE40] dark:bg-[#302719]"
                        : "border-[#E2E8F0] bg-white hover:border-[#ECAE40] dark:border-border dark:bg-card"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <Icon aria-hidden="true" className={`size-7 ${active ? "text-[#ECAE40] dark:text-[#F1CC79]" : "text-[#344B68] dark:text-muted-foreground"}`}/>
                        {active && <CheckCircle2 className="size-5 text-[#ECAE40] dark:text-[#F1CC79]"/>}
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#09243E] sm:text-base dark:text-foreground">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </button>);
            })}
              </div>

              {metaError&&<p role="alert" className="text-red-700 text-sm">{metaError} <button type="button" onClick={()=>setRetryMeta(n=>n+1)} className="underline">Retry</button></p>}
              {!meta&&!metaError&&<p role="status" className="text-sm">Loading official categories…</p>}
              {propertyCategory&&meta&&!categoryFor(selection,propertyCategory,meta)&&<label className="block text-sm font-semibold">Official category *<select id="stay-category-official" value={officialCategoryId} onChange={e=>setOfficialCategoryId(e.target.value)} className="mt-2 w-full rounded-xl border p-3"><option value="">Select category</option>{meta.categories.filter(c=>selection==="entire"?!["privateroom","sharedroom","hostel"].includes(c.name.toLowerCase().replace(/[^a-z]/g,"")):true).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
              {propertyCategory&&meta&&selectedCategory(selection,propertyCategory,meta,officialCategoryId)&&<p className="text-sm">Official category: {selectedCategory(selection,propertyCategory,meta,officialCategoryId).name}</p>}
              {propertyCategory && (<p className="mt-5 flex items-center gap-2 text-sm text-green-700 dark:text-[#86EFAC]">
                  <CheckCircle2 className="size-4"/>
                  Selected: {categoryOptions[selection].find((item) => item.id === propertyCategory)?.title}
                </p>)}

            </>) : step === 3 ? (<SmartLocationStep value={location} onChange={changeLocation}/>) : step === 4 ? (<SmartRoomsStep meta={meta} type={selection} category={propertyCategory} value={roomsDetails} onChange={(next) => { setRoomsDetails(next); setSaveStatus("saving"); }}/>) : step === 5 ? (<SmartPhotoTourStep validationRef={photoGuard} bedrooms={selection === "private" ? 1 : roomsDetails.rooms.bedrooms} bathrooms={roomsDetails.rooms.bathrooms}/>) : step === 6 ? (<SmartTitleDescriptionStep type={selection} category={propertyCategory} location={location} rooms={roomsDetails} value={listingCopy} onChange={(next) => { setListingCopy(next); setSaveStatus("saving"); }}/>) : step === 7 ? (<SmartPricingStep meta={meta} value={pricingDetails} onChange={(next) => { setPricingDetails(next); setSaveStatus("saving"); }}/>) : (<SmartReviewStep fields={meta&&reviewReady?wizardFields(input):null} officialCategory={selectedCategory(selection,propertyCategory,meta,officialCategoryId)?.name} accommodationType={selection} category={propertyCategory} location={location} rooms={roomsDetails} listingCopy={listingCopy} pricing={pricingDetails} onEdit={changeStep}/>)}

          {metaError&&step!==2&&<p role="alert" className="mt-3 text-sm text-red-700">{metaError} <button type="button" className="underline" onClick={()=>setRetryMeta(n=>n+1)}>Retry official metadata</button></p>}
          {notice&&notice.step===step&&<div role="alertdialog" aria-modal="true" aria-label="Required information" className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-card"><h2 className="font-bold text-lg">Complete {steps[step-1]}</h2><p className="mt-3 text-sm">{notice.message}</p><button autoFocus type="button" onClick={focusIssue} className="pv-primary-button mt-5 w-full px-5 py-3 font-semibold">Go to field</button></div></div>}
          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 dark:border-border">
            <button type="button" onClick={() => changeStep(step - 1)} disabled={!loaded || checking || step === 1} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold disabled:opacity-40 dark:border-border">
              <ArrowLeft className="size-4"/>
              Back
            </button>

            {step!==8&&<button type="button" disabled={!loaded || checking} onClick={() => changeStep(step + 1, true)} className="pv-primary-button inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold disabled:opacity-50 dark:focus-visible:ring-2 dark:focus-visible:ring-ring">
              {checking?"Checking…":"Next"}
              <ArrowRight className="size-4"/>
            </button>}
          </div>
        </section>
      </div>
    </main>);
}
