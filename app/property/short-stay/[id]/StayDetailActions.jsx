"use client";
import Link from "next/link";
import {useAuthUser} from "@/components/PagesComponent/ShortStay/core/useAuthUser";
import {chatHref} from "@/components/PagesComponent/ShortStay/core/laravelStayChat.mjs";
import { useLaravelFavorites } from "@/components/PagesComponent/ShortStay/core/useLaravelFavorites";
import { useEffect, useState } from "react";
import { Check, Heart, Share2 } from "lucide-react";
const STORAGE_KEY = "cahubb-short-stay-favourites-v1";
export default function StayDetailActions({ stayId, title, }) {
    const {saved:ids,toggle,notice:favoriteNotice}=useLaravelFavorites();
    const {user}=useAuthUser();
    const saved=ids.includes(String(stayId));
    const [notice,setNotice]=useState("");
    function toggleSaved(){void toggle(stayId);}
    async function share() {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title, url });
                window.caPixel?.send("ShareAd",{method:"native",content_category:"short_stay"});
                return;
            }
            await navigator.clipboard.writeText(url);
            window.caPixel?.send("ShareAd",{method:"copy_link",content_category:"short_stay"});
            setNotice("Property link copied.");
        }
        catch (error) {
            if (error instanceof DOMException &&
                error.name === "AbortError") {
                return;
            }
            setNotice("Unable to share automatically. Copy the page URL.");
        }
    }
    return (<div className="flex flex-wrap items-center gap-2">
      <Link className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-border" href={user?chatHref({stayId,guestId:user.uid}):"/property/short-stay/sign-in"}>Message owner</Link>
      <button type="button" onClick={() => void share()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#09243E] transition hover:border-[#ECAE40] hover:bg-amber-50 dark:border-border dark:bg-card dark:text-foreground" aria-label="Share property">
        <Share2 className="size-4"/>
        Share
      </button>

      <button type="button" onClick={toggleSaved} aria-label={saved ? "Remove saved property" : "Save property"} aria-pressed={saved} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#09243E] transition hover:border-[#ECAE40] hover:bg-amber-50 dark:border-border dark:bg-card dark:text-foreground">
        <Heart className={`size-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`}/>
        {saved ? "Saved" : "Save"}
      </button>

      {(notice || favoriteNotice) && (<span role="status" className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-muted-foreground">
          <Check className="size-3.5"/>
          {notice || favoriteNotice}
        </span>)}
    </div>);
}
