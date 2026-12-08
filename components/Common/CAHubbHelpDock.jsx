"use client";
import { productSeoPath } from "@/lib/seo-product-url";


import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { settingsData } from "@/redux/reducer/settingSlice";
import { X, Send, Bot, ExternalLink } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { allItemApi } from "@/utils/api";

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

export default function CAHubbHelpDock() {
  const settings = useSelector(settingsData);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([{ from: "bot", text: "Welcome to CA HUBB! 👋 Whether you're looking to buy, sell or explore our services, I'm here to help. What can I do for you today?" }]);
  const [loading, setLoading] = useState(false);
  // User-specified CA HUBB WhatsApp number: 03238408148 -> Pakistan E.164 digits.
  const officialNumber = "923238408148";
  const ask = async (value) => {
    const question = String(value || "").trim().slice(0, 300);
    if (!question || loading) return;
    const lang = languageFor(question);
    setDraft("");
    setMessages((items) => [...items.slice(-12), { from: "user", text: question }]);

    if (listingIntent(question)) {
      setLoading(true);
      try {
        const response = await allItemApi.getItems({search: listingSearchTerm(question), page: 1, limit: 5});
        if (response?.data?.error === true) throw new Error("Listing API returned an error");
        const rawItems = Array.isArray(response?.data?.data?.data)
          ? response.data.data.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : Array.isArray(response?.data?.items)
              ? response.data.items
              : null;
        if (!Array.isArray(rawItems)) throw new Error("Unexpected listing API response");
        const listings = rawItems.slice(0, 5).map(extractListing);
        const text = listings.length
          ? (lang === "ur"
              ? `CA HUBB par ${listings.length} public ads mili hain. Latest price aur availability detail page par confirm karein.`
              : `Found ${listings.length} public CA HUBB listings. Please confirm the current price and availability on each detail page.`)
          : (lang === "ur"
              ? "Is search par filhaal koi public ad nahi mili. Browse Listings par dobara try karein."
              : "No public listings found for this search. Please try Browse Listings.");
        setMessages((items) => [...items.slice(-12), {
          from: "bot", text, listings, href: `/ads?query=${encodeURIComponent(question)}`, label: lang === "ur" ? "Tamam results dekhein" : "View all results"
        }]);
      } catch (_error) {
        setMessages((items) => [...items.slice(-12), {
          from: "bot", text: lang === "ur"
            ? "CA HUBB listings filhaal load nahi ho rahi hain. Main koi price ya ad guess nahi karunga. Browse Listings par try karein."
            : "CA HUBB listings are temporarily unavailable. I won't guess any prices or ads. Please try Browse Listings.",
          href: `/ads?query=${encodeURIComponent(question)}`, label: lang === "ur" ? "Ads search karein" : "Search CA HUBB ads"
        }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    const lower = question.toLowerCase();
    const match = FAQ.find((item) => item.keys.some((key) => {
      const needle = key.toLowerCase();
      return lower === needle || lower.startsWith(`${needle} `) || lower.endsWith(` ${needle}`) || lower.includes(` ${needle} `);
    }));
    const response = match || {
      en: "I can help with verified CA HUBB listings, website features and services only. For anything else, please contact CA HUBB Support.",
      ur: "Main sirf CA HUBB ki listings, website features aur services ke baare mein madad kar sakta hoon. Mazeed madad ke liye Support se rabta karein.",
      href: "/contact-us", label: "CA HUBB Support"
    };
    setMessages((items) => [...items.slice(-12), { from: "bot", text: response[lang], href: response.href, label: response.label }]);
  };

  return (
    <div className="cah-v27-dock" aria-label="CA HUBB support options">
      {open && <section className="cah-v27-chat" aria-label="CA HUBB help chat">
        <div className="cah-v27-chat-head"><span><Bot size={19} aria-hidden="true" /> CA HUBB Support</span><button type="button" aria-label="Close CA HUBB chat" onClick={() => setOpen(false)}><X size={18}/></button></div>
        <p className="cah-v27-chat-note">Official CA HUBB Website Assistance · English & Roman Urdu</p>
        <div className="cah-v27-chat-messages" role="log" aria-live="polite">{messages.map((msg, index) => <div key={index} className={msg.from === "bot" ? "cah-v27-msg bot" : "cah-v27-msg user"}><p>{msg.text}</p>{Array.isArray(msg.listings) && msg.listings.map((listing, index) => <div key={`${index}-${listing.title}`} style={{marginTop:8, padding:8, border:"1px solid rgba(10,40,64,.15)", borderRadius:8}}><strong>{listing.title}</strong><div>{listing.price}</div>{listing.href && <Link href={listing.href} onClick={() => setOpen(false)}>View listing <ExternalLink size={13}/></Link>}</div>)}{msg.href && <Link href={msg.href} onClick={() => setOpen(false)}>{msg.label} <ExternalLink size={13}/></Link>}</div>)}</div>
        {loading && <p className="cah-v27-chat-note" role="status">Checking CA HUBB listings...</p>}<div className="cah-v27-quick">{QUICK.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}</div>
        <form className="cah-v27-form" onSubmit={(event) => { event.preventDefault(); ask(draft); }}><input aria-label="Ask about CA HUBB" placeholder="Ask in English or Roman Urdu..." value={draft} maxLength={300} onChange={(event) => setDraft(event.target.value)}/><button type="submit" disabled={!draft.trim() || loading} aria-label="Send message"><Send size={18}/></button></form>
      </section>}
      <div className="cah-v27-actions">
        {!open && <><TypewriterLabel lines={WHATSAPP_LINES} className="cah-v62-whatsapp-label"/><TypewriterLabel lines={CHAT_LINES} className="cah-v62-chat-label"/></>}
        <a className="cah-v27-whatsapp" href={`https://wa.me/${officialNumber}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with CA HUBB on WhatsApp 03238408148" title="CA HUBB WhatsApp"><FaWhatsapp size={25}/></a>
        <button className="cah-v27-chat-toggle" type="button" onClick={() => setOpen((previous) => !previous)} aria-label={open ? "Close CA HUBB help" : "Open CA HUBB help"} aria-expanded={open}>{open ? <X size={23}/> : <Bot size={23}/>}</button>
      </div>
    </div>
  );
}
