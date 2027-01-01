"use client";
import { productSeoPath } from "@/lib/seo-product-url";


import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { settingsData } from "@/redux/reducer/settingSlice";
import { X, Send, Bot, ExternalLink , ArrowUp } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { allItemApi } from "@/utils/api";
import { parseIntent } from "@/lib/chatbot/intent-parser.mjs";
import { retrieveKnowledge } from "@/lib/chatbot/retrieval.mjs";
import { searchPath } from "@/lib/seo-search-url";

// Deliberately NOT a general AI service: only verified routes and
// platform capabilities visible in CA HUBB's existing source are answered.
const FAQ = [
  { keys: ["post", "sell", "advert", "listing add", "ad create", "ad listing", "add listing", "ad kaise", "ad kese", "ad lagana", "post kar", "bechna"], en: "To post an ad on CA HUBB, open Ad Listing and follow the form. You may need to sign in first.", ur: "CA HUBB par ad post karne ke liye Ad Listing page kholein aur form complete karein. Pehle login karna zaroori ho sakta hai.", href: "/ad-listing", label: "Ad Listing" },
  { keys: ["find", "search", "browse", "buy", "product", "price", "vehicle", "mobile", "bike", "property", "category", "dhund", "dhoond", "khareed", "kharid", "qeemat", "kitne", "gaari", "gari", "saman"], en: "Browse CA HUBB's public listings by category or search term. Please check a listing's detail page for its latest price and availability.", ur: "CA HUBB par categories ya search se public ads dekh sakte hain. Latest price aur availability listing ki detail page par confirm karein.", href: "/ads", label: "Browse Listings" },
  { keys: ["favorite", "favourite", "saved", "wishlist", "like", "pasand", "save ki"], en: "You can find your saved items in Favorites. Sign-in may be required.", ur: "Apni saved listings Favorites mein dekh sakte hain. Login zaroori ho sakta hai.", href: "/favorites", label: "Favorites" },
  { keys: ["my ads", "my listing", "my ad", "manage ads", "edit ad", "meri ads", "meri ad", "apni ad"], en: "Manage your posted listings from My Ads.", ur: "Apni post ki hui ads ko My Ads page se manage karein.", href: "/my-ads", label: "My Ads" },
  { keys: ["message", "chat seller", "inbox", "seller", "contact seller", "paigham", "seller se baat"], en: "Use CA HUBB Chat to message buyers and sellers.", ur: "Buyers aur sellers se baat karne ke liye CA HUBB ka Chat section use karein.", href: "/chat", label: "Chat" },
  { keys: ["profile", "account", "login", "register", "password", "verification", "verify", "mera account", "password bhool", "tasdeeq"], en: "Account details are available in My Profile. For verification, visit User Verification.", ur: "Account details My Profile mein milti hain. Verification ke liye User Verification page open karein.", href: "/profile", label: "My Profile" },
  { keys: ["notification", "alerts", "ittila", "khabar"], en: "View account notifications on the Notifications page. Browser push alerts may require permission.", ur: "Account ki notifications Notifications page par dekhein. Browser alerts ke liye permission lag sakti hai.", href: "/notifications", label: "Notifications" },
  { keys: ["inspection", "car inspection", "autostore", "sell it for me", "auction", "registration", "service", "khidmat", "car check", "gaari check"], en: "CA HUBB offers service pages including Car Inspection, Sell It For Me and Autostore. Check each service page for details.", ur: "CA HUBB ki services mein Car Inspection, Sell It For Me aur Autostore shamil hain. Tafseel ke liye service page dekhein.", href: "/services/car-inspection", label: "Explore Services" },
  { keys: ["news", "blog", "article", "community", "blog kaha", "khabrain"], en: "Read published updates on the CA HUBB Blogs and News pages.", ur: "CA HUBB ki updates Blogs aur News pages par parh sakte hain.", href: "/blogs", label: "Blogs" },
  { keys: ["support", "help", "contact", "phone", "email", "whatsapp", "madad", "rabta", "number"], en: "You can find CA HUBB support details on Contact Us, or use the WhatsApp button below.", ur: "CA HUBB se rabta karne ke liye Contact Us page ya neeche WhatsApp button use karein.", href: "/contact-us", label: "Contact Us" },
];
const QUICK = ["How to post an ad?", "Browse listings", "CA HUBB services", "Contact support"];

// Only CA HUBB-specific questions are answered. Detect Roman Urdu (and Urdu script)
// so the user receives an answer in the language they use.
const isRomanUrdu = (value) => /[\u0600-\u06FF]/.test(value) || /\b(?:assalam|salam|walaikum|mujhe|mery|meri|mera|mein|main|kaise|kese|kia|kya|kyun|q|hai|hain|ho|karna|karo|karun|chahiye|chahta|chahti|batao|bataye|dikhao|dikhaye|kahan|kahaan|kaha|apni|apna|aap|hum|iski|uski|kitne|qeemat|gaari|gari|khareed|kharid|bechna|milay|milega|milengi|par|se|ko|ki|ka|ke)\b/i.test(value);
const languageFor = (question) => isRomanUrdu(question) ? "ur" : "en";

// Public marketplace search uses the same endpoint as the Ads page.
// No account-private information is requested or stored.
const listingIntent = (question) => {
  const q = question.toLowerCase().trim();
  if (/\b(how to|how do i|kaise|kese|kya hai|what is|post|create|manage|edit|register|registration|inspection|service|support|contact|account|login|password)\b/i.test(q)) return false;
  return /\b(find|search|show|buy|available|availability|price|cost|sale|selling|listed|listings?|ads?|cars?|bikes?|mobiles?|phones?|iphone|samsung|laptop|property|houses?|plots?|vehicles?|electronics|furniture|jobs?|chahiye|dikhao|dikhaye|dhundo|dhoondo|kitne|qeemat|gaari|gari|kharidna|khareedna|bechni|milay|milega|milengi)\b/i.test(q) || /[\u0627-\u06ff]/.test(q);
};
const listingSearchTerm = (question) => {
  const cleaned = question
    .replace(/\b(?:please|can you|could you|mujhe|mere liye|show me|find me|search for|i want|i need|available|availability|find|search|show|buy|kahan|kahaan|hai|hain|chahiye|dikhao|dikhaye|dhundo|dhoondo|ki|ka|ke|do|milega|milengi|price|cost|kitne|qeemat)\b/gi, " ")
    .replace(/[?.!,]+/g, " ").replace(/\s+/g, " ").trim();
  return (cleaned || question).slice(0, 100);
};
const extractListing = (item) => ({
  title: String(item?.translated_name || item?.name || item?.title || "CA HUBB listing").slice(0,110),
  price: String(item?.formatted_price || item?.price || "Price not provided").slice(0,70),
  href: typeof item?.slug === "string" && /^[a-zA-Z0-9_-]{1,200}$/.test(item.slug)
    ? productSeoPath(item) : null,
});

// V62: lightweight typewriter labels. Support links and chat behavior stay unchanged.
const WHATSAPP_LINES = ["Connect on WhatsApp", "Speak with Our Team", "Get a Quick Response"];
const CHAT_LINES = ["Live Chat Support", "Talk to an Expert", "We're Here to Assist You", "Request a Free Consultation", "Let's Discuss Your Needs"];
function TypewriterLabel({ lines, className }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [letters, setLetters] = useState(0);
  const [erasing, setErasing] = useState(false);
  useEffect(() => {
    const text = lines[wordIndex];
    const pause = !erasing && letters === text.length;
    const delay = pause ? 1700 : erasing ? 38 : 75;
    const timer = setTimeout(() => {
      if (pause) setErasing(true);
      else if (erasing && letters === 0) {
        setErasing(false);
        setWordIndex((index) => (index + 1) % lines.length);
      } else setLetters((count) => count + (erasing ? -1 : 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [letters, erasing, lines, wordIndex]);
  return <span className={`cah-v62-typing-label ${className}`} aria-hidden="true"><span>{lines[wordIndex].slice(0, letters)}</span><span className="cah-v62-caret" /></span>;
}

// CAHUBB_FOOTER_DOCK_BOUNDARY_V1
function footerDockOffset(bottom, previousOffset, dividerTop, gap = 12) {
  if (![bottom, previousOffset, dividerTop, gap].every(Number.isFinite)) return 0;
  return Math.max(0, Math.ceil(bottom + previousOffset - dividerTop + gap));
}
function attachFooterDockBoundary(dock) {
  if (!dock) return () => {};
  const originalTranslate = dock.style.translate;
  let offset = 0;
  let frame = null;
  let divider = null;
  let stopped = false;
  let observer;
  const apply = (next) => {
    if (next === offset) return;
    offset = next;
    dock.style.translate = next ? "0 -" + next + "px" : originalTranslate;
  };
  const measure = () => {
    frame = null;
    if (stopped) return;
    const nextDivider = document.querySelector(".cah-premium-footer .cah-pf-bottom");
    if (divider !== nextDivider) {
      if (divider) observer?.unobserve(divider);
      divider = nextDivider;
      if (divider) observer?.observe(divider);
    }
    if (!dock.isConnected) {
      apply(0);
      return;
    }
    const widgets = [...dock.querySelectorAll(
      ".cah-v27-whatsapp, .cah-v27-chat-toggle, .cah-v62-typing-label"
    )].filter((element) => element.getClientRects().length);
    if (!widgets.length) { apply(0); return; }
    const bottom = Math.max(...widgets.map((element) => element.getBoundingClientRect().bottom));
    const arrow = arrowPosition({scrollY:window.scrollY,width:document.documentElement.clientWidth,height:window.innerHeight,scrollHeight:(document.scrollingElement || document.documentElement).scrollHeight,open:!!dock.querySelector(".cah-v27-chat")});
    const dividerTop = divider?.getClientRects().length ? divider.getBoundingClientRect().top : Infinity;
    const boundary = Math.min(dividerTop, arrow ? arrow.top : Infinity);
    apply(Number.isFinite(boundary) ? footerDockOffset(bottom, offset, boundary) : 0);
  };
  const schedule = () => {
    if (!stopped && frame === null) frame = window.requestAnimationFrame(measure);
  };
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(schedule);
    observer.observe(dock);
    observer.observe(document.documentElement);
    if (document.body) observer.observe(document.body);
  }
  // A footer can arrive after the layout mounts or be replaced by navigation.
  const mutations = typeof MutationObserver !== "undefined" ? new MutationObserver(schedule) : null;
  if (mutations && document.body) mutations.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("scroll", schedule, { passive: true, capture: true });
  window.addEventListener("resize", schedule, { passive: true });
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize", schedule);
  viewport?.addEventListener("scroll", schedule);
  measure();
  return () => {
    stopped = true;
    if (frame !== null) window.cancelAnimationFrame(frame);
    observer?.disconnect();
    mutations?.disconnect();
    window.removeEventListener("scroll", schedule, true);
    window.removeEventListener("resize", schedule);
    viewport?.removeEventListener("resize", schedule);
    viewport?.removeEventListener("scroll", schedule);
    dock.style.translate = originalTranslate;
  };
}

// CAHUBB_FLOATING_BACK_TO_TOP_V1
// CAHUBB_FLOATING_ARROW_ORIGINAL_POSITION_V2
// CAHUBB_FLOATING_ARROW_BOTTOM_ONLY_V3
function arrowPosition({scrollY,width,height,scrollHeight,footerRight,open}) {
  if (open || ![scrollY,width,height,scrollHeight].every(Number.isFinite) || width < 52 || height < 64) return null;
  const maxScroll = scrollHeight - height;
  // Only show at the bottom of a scrollable page; tolerate subpixel rounding.
  if (maxScroll <= 8 || scrollY <= 0 || maxScroll - scrollY > 8) return null;
  const right = Number.isFinite(footerRight) ? Math.min(width,footerRight) : width;
  return {top:Math.floor(height-56),left:Math.max(4,Math.min(width-48,Math.round(right-16-44)))};
}
function monitorFloatingArrow(button) {
  if (!button) return () => {};
  let frame = null, observedDock = null, stopped = false;
  const dockObserver = typeof MutationObserver !== "undefined" ? new MutationObserver(schedule) : null;
  const layoutObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
  const bodyObserver = typeof MutationObserver !== "undefined" ? new MutationObserver(schedule) : null;
  function measure() {
    frame = null;
    if (stopped) return;
    const dock = document.querySelector(".cah-v27-dock");
    if (dock !== observedDock) {
      dockObserver?.disconnect();
      if (observedDock) layoutObserver?.unobserve(observedDock);
      observedDock = dock;
      if (dock) {
        dockObserver?.observe(dock,{attributes:true,attributeFilter:["style","class"],childList:true});
        layoutObserver?.observe(dock);
      }
    }
    const footerInner = document.querySelector(".cah-premium-footer .cah-pf-bottom-inner");
    const position = arrowPosition({
      scrollY: window.scrollY,
      width: document.documentElement.clientWidth,
      height: window.innerHeight,
      scrollHeight: (document.scrollingElement || document.documentElement).scrollHeight,
      footerRight: footerInner?.getBoundingClientRect().right,
      open: !!dock?.querySelector(".cah-v27-chat")
    });
    if (!position) { button.hidden = true; return; }
    button.style.top = position.top+"px";
    button.style.left = position.left+"px";
    button.hidden = false;
  }
  function schedule() {
    if (!stopped && frame === null) frame = window.requestAnimationFrame(measure);
  }
  layoutObserver?.observe(document.documentElement);
  if (document.body) {
    layoutObserver?.observe(document.body);
    bodyObserver?.observe(document.body,{childList:true,subtree:true});
  }
  window.addEventListener("scroll",schedule,{passive:true,capture:true});
  window.addEventListener("resize",schedule,{passive:true});
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize",schedule);
  viewport?.addEventListener("scroll",schedule);
  measure();
  return () => {
    stopped = true;
    if (frame !== null) window.cancelAnimationFrame(frame);
    dockObserver?.disconnect();layoutObserver?.disconnect();bodyObserver?.disconnect();
    window.removeEventListener("scroll",schedule,true);
    window.removeEventListener("resize",schedule);
    viewport?.removeEventListener("resize",schedule);
    viewport?.removeEventListener("scroll",schedule);
  };
}
function CAHubbFloatingBackToTop() {
  const arrowRef = useRef(null);
  useEffect(() => monitorFloatingArrow(arrowRef.current), []);
  return (
    <>
      <button ref={arrowRef} hidden type="button" className="cah-floating-back-to-top" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})}>
        <ArrowUp size={30} strokeWidth={2.35} aria-hidden="true"/>
      </button>
      <style jsx global>{`
        button.cah-floating-back-to-top{position:fixed;z-index:60;display:grid;place-items:center;width:44px;height:44px;padding:0;margin:0;border:0;border-radius:0;background:transparent;color:#fff;cursor:pointer;box-shadow:none;appearance:none;transition:transform .2s ease,color .2s ease;touch-action:manipulation}
        button.cah-floating-back-to-top[hidden]{display:none!important}
        button.cah-floating-back-to-top svg{display:block;filter:drop-shadow(0 1px 1px #09243e) drop-shadow(0 0 2px #09243e)}
        button.cah-floating-back-to-top:hover,button.cah-floating-back-to-top:focus-visible{color:#ECAE40;background:transparent;border:0;box-shadow:none}
        button.cah-floating-back-to-top:focus-visible{outline:2px solid #ECAE40;outline-offset:2px}
        @media(hover:hover) and (pointer:fine){button.cah-floating-back-to-top:hover{transform:scale(1.12)}}
        @media(prefers-reduced-motion:reduce){button.cah-floating-back-to-top{transition:none}button.cah-floating-back-to-top:hover{transform:none}}
      `}</style>
    </>
  );
}

export default function CAHubbHelpDock() {
  const pathname = usePathname();
  const isInspectionService = [
    "/services/car-inspection",
    "/services/auction-sheet-verification",
    "/motors/car-inspection"
  ].includes(pathname?.replace(/\/$/, ""));
  const isPlotFinder = pathname?.replace(/\/$/, "") === "/property/tools/plot-finder";
  const settings = useSelector(settingsData);
  const [open, setOpen] = useState(false);
  const dockRef = useRef(null);
  useEffect(() => attachFooterDockBoundary(dockRef.current), [pathname, open]);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([{ from: "bot", text: "Welcome to CA HUBB! 👋 Whether you're looking to buy, sell or explore our services, I'm here to help. What can I do for you today?" }]);
  const [loading, setLoading] = useState(false);
  // User-specified CA HUBB WhatsApp number: 03238408148 -> Pakistan E.164 digits.
  const officialNumber = "923238408148";

  // CAHUBB_CHATBOT_INTEGRATION_V25
  const searchContext = useRef(null);
  const requestLock = useRef(false);

  const ask = async (value) => {
    const question = String(value || "").trim().slice(0,300);

    if (!question || requestLock.current) return;

    const lang = languageFor(question);
    const roman = lang === "ur";

    const reply = (message) => setMessages(items =>
      [...items.slice(-12), {from:"bot", ...message}]
    );

    setDraft("");
    setMessages(items =>
      [...items.slice(-12), {from:"user", text:question}]
    );

    let intent = parseIntent(question);
    const knowledge = retrieveKnowledge(question);

    const followUp =
      /^(?:show me |show )?(?:cheaper|less expensive|sasti|sasta)(?: options| ones)?[?.!]*$/i.test(question);

    const budgetOnly =
      /^(?:under|below|above|over|up to|between|budget)\b/i.test(question)
      && !intent.group && !intent.search;

    if ((followUp || budgetOnly) && searchContext.current) {
      intent = {
        ...searchContext.current,
        ...(budgetOnly ? {
          min_price: intent.min_price,
          max_price: intent.max_price
        } : {})
      };

      if (followUp) {
        reply({
          text: roman
            ? "Apna naya maximum budget batayein, misal ke taur par under 50k."
            : "What is your new maximum budget? For example, under 50k."
        });
        return;
      }
    }

    if (intent.intent === "knowledge" && knowledge) {
      reply({
        text: roman ? knowledge.romanUrdu : knowledge.en,
        href: knowledge.href,
        label: knowledge.title
      });
      return;
    }

    if (intent.intent !== "listing") {
      reply({
        text: roman
          ? "Is sawal ka verified jawab abhi available nahi hai. CA HUBB Support se rabta karein."
          : "I do not have a verified answer to this question yet. Please contact CA HUBB Support.",
        href: "/contact-us",
        label: "Contact Support"
      });
      return;
    }

    if (!intent.search && !intent.city &&
        intent.min_price === undefined &&
        intent.max_price === undefined) {
      reply({
        text: "Which product or category are you looking for?",
        href: "/ads",
        label: "Browse Listings"
      });
      return;
    }

    const params = new URLSearchParams();

    if (intent.search) params.set("query", intent.search);
    if (intent.city) params.set("city", intent.city);
    if (intent.min_price !== undefined)
      params.set("min_price", String(intent.min_price));
    if (intent.max_price !== undefined)
      params.set("max_price", String(intent.max_price));

    const href = searchPath(params);

    searchContext.current = {...intent};
    requestLock.current = true;
    setLoading(true);

    try {
      const response = await allItemApi.getItems({
        search: intent.search || undefined,
        city: intent.city,
        min_price: intent.min_price,
        max_price: intent.max_price,
        page: 1,
        limit: 5
      });

      if (response?.data?.error === true)
        throw new Error("Listing API error");

      const raw = Array.isArray(response?.data?.data?.data)
        ? response.data.data.data
        : Array.isArray(response?.data?.data)
          ? response.data.data
          : response?.data?.items;

      if (!Array.isArray(raw))
        throw new Error("Unexpected API response");

      const listings = raw
        .filter(item => {
          const status = String(item?.status || "").toLowerCase();

          if (["pending","rejected","inactive","sold out",
               "sold_out","draft","expired","deleted"].includes(status))
            return false;

          if (intent.city &&
              String(item?.city || "").toLowerCase() !==
              intent.city.toLowerCase())
            return false;

          if (intent.min_price !== undefined ||
              intent.max_price !== undefined) {
            const price = Number(item?.price);

            if (!Number.isFinite(price) || price <= 0)
              return false;

            if (intent.min_price !== undefined &&
                price < intent.min_price) return false;

            if (intent.max_price !== undefined &&
                price > intent.max_price) return false;
          }

          return true;
        })
        .map(extractListing)
        .filter(item => item.href)
        .slice(0,5);

      reply({
        text: listings.length
          ? (roman
              ? "Aap ki requirements ke mutabiq available listings neeche hain. Latest details listing page par confirm karein."
              : "Here are listings returned for your requirements. Confirm current availability on the listing page.")
          : (roman
              ? "Is search mein matching listing nahi mili. Budget barha kar ya doosri city select karke try karein."
              : "No matching listings were returned. Try increasing your budget or changing the location."),
        listings,
        href,
        label: roman ? "Search results dekhein" : "View search results"
      });

    } catch (error) {
      reply({
        text: roman
          ? "Listings filhaal load nahi ho rahi hain. Dobara try karein."
          : "Listings are temporarily unavailable. Please try again.",
        href,
        label: "Open marketplace search"
      });
    } finally {
      requestLock.current = false;
      setLoading(false);
    }
  };

  return (
    <>
    <div ref={dockRef} className={`cah-v27-dock${isPlotFinder ? " cah-plot-support" : ""}${isInspectionService ? " cah-service-support-v19" : ""}`} aria-label="CA HUBB support options">
      {open && <section className="cah-v27-chat" aria-label="CA HUBB help chat">
        <div className="cah-v27-chat-head"><span><Bot size={19} aria-hidden="true" /> CA HUBB Support</span><button type="button" aria-label="Close CA HUBB chat" onClick={() => setOpen(false)}><X size={18}/></button></div>
        <p className="cah-v27-chat-note">Official CA HUBB Website Assistance · English & Roman Urdu</p>
        <div className="cah-v27-chat-messages" role="log" aria-live="polite">{messages.map((msg, index) => <div key={index} className={msg.from === "bot" ? "cah-v27-msg bot" : "cah-v27-msg user"}><p>{msg.text}</p>{Array.isArray(msg.listings) && msg.listings.map((listing, index) => <div key={`${index}-${listing.title}`} style={{marginTop:8, padding:8, border:"1px solid rgba(10,40,64,.15)", borderRadius:8}}><strong>{listing.title}</strong><div>{listing.price}</div>{listing.href && <Link href={listing.href} onClick={() => setOpen(false)}>View listing <ExternalLink size={13}/></Link>}</div>)}{msg.href && <Link href={msg.href} onClick={() => setOpen(false)}>{msg.label} <ExternalLink size={13}/></Link>}</div>)}</div>
        {loading && <p className="cah-v27-chat-note" role="status">Checking CA HUBB listings...</p>}<div className="cah-v27-quick">{QUICK.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}</div>
        <form className="cah-v27-form" onSubmit={(event) => { event.preventDefault(); ask(draft); }}><input aria-label="Ask about CA HUBB" placeholder="Ask in English or Roman Urdu..." value={draft} maxLength={300} onChange={(event) => setDraft(event.target.value)}/><button type="submit" disabled={!draft.trim() || loading} aria-label="Send message"><Send size={18}/></button></form>
      </section>}
      <div className="cah-v27-actions">
        {!open && <><TypewriterLabel lines={WHATSAPP_LINES} className="cah-v62-whatsapp-label"/><TypewriterLabel lines={CHAT_LINES} className="cah-v62-chat-label"/></>}
        <a className="cah-v27-whatsapp" onClick={()=>window.caPixel?.send("Contact",{channel:"whatsapp"})} href={`https://wa.me/${officialNumber}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with CA HUBB on WhatsApp 03238408148" title="CA HUBB WhatsApp"><FaWhatsapp size={25}/></a>
        <button className="cah-v27-chat-toggle" type="button" onClick={() => setOpen((previous) => !previous)} aria-label={open ? "Close CA HUBB help" : "Open CA HUBB help"} aria-expanded={open}>{open ? <X size={23}/> : <Bot size={23}/>}</button>
      </div>
    </div>
    <CAHubbFloatingBackToTop />
    </>
  );
}
