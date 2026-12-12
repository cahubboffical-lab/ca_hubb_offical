"use client";

import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { getCityData } from "@/redux/reducer/locationSlice";
import { MapPin, ShieldCheck, Zap, Headphones } from "lucide-react";
import PropertyHero from "./PropertyHero";
import propertyStyles from "./PropertyHero.module.css";
import electronicsStyles from "./ElectronicsHero.module.css";
import Link from "next/link";
import {searchPath} from "@/lib/seo-search-url";
import BannerBreadcrumb from "./BannerBreadcrumb";

// Presentation-only component. Search uses the existing /ads?query= flow; location opens the existing header modal.
// It never fetches, writes or substitutes listings.
// CA HUBB V85 HERO SLIDER - existing image preserved
const CA_V85_SLIDES = [
  "/ca-hubb-design/hero-marketplace-v13.jpg",
  "/ca-hubb-hero-v85/property.jpg",
  "/ca-hubb-hero-v85/iphone.jpg",
  "/ca-hubb-hero-v85/jacket.jpg",
  "/ca-hubb-hero-v85/electronics.jpg"
];
// CAHUBB THREE LANDING HERO V1
const HERO_MODES = {
  home: { eyebrow: '', title: 'Buy, Sell & Discover', accent: 'Great Deals', sub: 'Vehicles, Property, Mobiles, Electronics, Furniture and more — all in one marketplace.', placeholder: 'Search vehicles, mobiles, property and more...', browse: 'Browse Listings', post: 'Post Your Ad', category: '' },
  motors: { eyebrow: 'CA HUBB MOTORS', title: 'Find Your Next Car', accent: 'Buy & Sell Cars, Bikes and Auto Accessories', sub: 'Explore vehicles and bikes on CA HUBB. Find your next ride with confidence.', placeholder: 'Search vehicles...', browse: 'Browse Vehicles', post: 'Post Your Ad', category: 'cars-vehicles' },
  property: { eyebrow: 'CA HUBB PROPERTY', title: 'Find Your Ideal Property', accent: 'Buy, Rent & Sell Homes, Plots and Commercial Spaces', sub: 'Explore houses, apartments, land and rental properties in Pakistan.', placeholder: 'Search houses, apartments, plots...', browse: 'Browse Properties', post: 'Post Your Property', category: 'property' }
  ,electronics: { eyebrow: '', title: 'Find Your Next', accent: 'Electronics Deal', sub: 'Explore mobiles, laptops, audio, cameras and more on CA HUBB.', placeholder: 'Search electronics, mobiles, laptops...', browse: 'Browse Electronics', post: 'Post Your Ad', category: 'electronics' }
};
export default function SignatureHero({ mode = 'home' }) {
  const content = HERO_MODES[mode] || HERO_MODES.home;
  const isHome = mode === 'home';
  const browseHref = content.category ? '/ads?category='+encodeURIComponent(content.category) : '/ads';
  const selectedCity = useSelector(getCityData);
  const buildSearch = term => {
    const params = new URLSearchParams({query:term.trim()});
    if (content.category) params.set("category", content.category);
    return searchPath(params);
  };
  const [query, setQuery] = useState("");
  // Keep loaded slides mounted so a slow request cannot expose the background.
  const [hero, setHero] = useState({ current: 0, previous: null, requested: 1 });
  const readySlides = useRef(new Set());
  const markHeroReady = async (event, index) => {
    const image = event.currentTarget;
    try {
      if (image.decode) await image.decode();
    } catch { return; }
    if (image.naturalWidth > 0) readySlides.current.add(index);
  };

  useEffect(() => {
    if (!isHome) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setHero(current => ({ ...current, requested: Math.max(current.requested, 2) }));
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setHero(current => {
        const next = (current.current + 1) % CA_V85_SLIDES.length;
        if (!readySlides.current.has(next) || !readySlides.current.has(current.current)) return current;
        return { current: next, previous: current.current,
          requested: Math.min(CA_V85_SLIDES.length, Math.max(current.requested, next + 2)) };
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isHome]);

  const locationLabel = selectedCity?.address_translated || selectedCity?.formattedAddress || "Add Location";
  const openExistingLocationModal = () => window.dispatchEvent(new Event("ca-hubb-v11-open-location"));
  // CA HUBB V33: Speech recognition searches existing real listings; never records audio server-side.
  const voiceRecognitionRef = useRef(null);
  const [voiceListening, setVoiceListening] = useState(false);
  const startVoiceSearchV33 = () => {
    if (voiceListening) { voiceRecognitionRef.current?.stop(); return; }
    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechAPI) { window.alert("Voice search is not supported in this browser. Please use Chrome or type your search."); return; }
    try {
      const recognition = new SpeechAPI();
      voiceRecognitionRef.current = recognition;
      recognition.lang = document.documentElement.lang || "en-PK";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const phrase = (event.results?.[0]?.[0]?.transcript || "").trim();
        if (!phrase) return;
        setQuery(phrase);
        // Reuse CA HUBB's normal listings search route, not a third-party search engine.
        window.location.assign(buildSearch(phrase));
      };
      recognition.onerror = (event) => {
        setVoiceListening(false);
        if (event.error !== "aborted") window.alert(event.error === "not-allowed" ? "Please allow microphone access in Chrome Site Settings." : "Voice search could not understand speech. Please try again.");
      };
      recognition.onend = () => setVoiceListening(false);
      recognition.start();
      setVoiceListening(true);
    } catch (error) { setVoiceListening(false); window.alert("Voice search is unavailable. Please type your search."); }
  };
  // CAHUBB_ELECTRONICS_HERO_V2
  if (mode === "electronics") {
    return (
      <section
        className={`container ${propertyStyles.outer}`}
        aria-label="Find electronics on CA HUBB"
      >
        <div className={`${propertyStyles.banner} ${electronicsStyles.banner}`}>
          <BannerBreadcrumb title="Electronics" />

          <div className={`${propertyStyles.content} ${electronicsStyles.content}`}>
            <h1 className={propertyStyles.heading}>
              {content.title} <span>{content.accent}</span>
            </h1>

            <p className={propertyStyles.subtitle}>
              {content.sub}
            </p>

            <form
              className={propertyStyles.form}
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                window.location.assign(buildSearch(query));
              }}
            >
              <div className={`${propertyStyles.panel} ${electronicsStyles.panel}`}>

                <div className={propertyStyles.control}>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>

                  <label
                    className="sr-only"
                    htmlFor="electronics-search-query"
                  >
                    Search electronics
                  </label>

                  <input
                    id="electronics-search-query"
                    className={electronicsStyles.input}
                    type="search"
                    name="query"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={content.placeholder}
                  />
                </div>

                <button
                  type="button"
                  className={`${propertyStyles.control} ${propertyStyles.location}`}
                  onClick={openExistingLocationModal}
                  title={locationLabel}
                  aria-label={`Select location: ${locationLabel}`}
                >
                  <MapPin size={20} aria-hidden="true" />
                  <span>{locationLabel}</span>
<svg
  width="17"
  height="17"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="2"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-hidden="true"
>
  <path d="m6 9 6 6 6-6" />
</svg>
                </button>

                <div className={propertyStyles.actions}>
                  <button
                    type="button"
                    className={propertyStyles.mic}
                    aria-pressed={voiceListening}
                    aria-label={voiceListening ? "Stop voice search" : "Search by voice"}
                    onClick={startVoiceSearchV33}
                    title={voiceListening ? "Listening - click to stop" : "Search by voice"}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="9" y="2" width="6" height="12" rx="3" />
                      <path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8" />
                    </svg>
                  </button>

                  <button
                    type="submit"
                    className={propertyStyles.submit}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-4-4" />
                    </svg>
                    Search
                  </button>
                </div>

              </div>
            </form>
          </div>
        </div>
      </section>
    );
  }

  if (mode === "property") return <PropertyHero />;
  return (
    <section className={`ca-elite-hero container cah-three-hero cah-three-${mode}`} aria-label={content.eyebrow}>
      {mode === "electronics" && <BannerBreadcrumb title="Electronics" />}
      <div className="ca-elite-hero-inner">
        <div className="ca-elite-hero-copy">
          {content.eyebrow && <p className="ca-elite-eyebrow">{content.eyebrow}</p>}
          <h1>{content.title}<span>{content.accent}</span></h1>
          <p className="ca-elite-hero-sub">{content.sub}</p>
          <form className="ca-elite-hero-search" action="/ads" method="get" role="search" onSubmit={e=>{e.preventDefault();window.location.assign(buildSearch(query));}}>
            <label className="sr-only" htmlFor="ca-elite-search-query">Search listings</label>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <input id="ca-elite-search-query" type="search" name="query" value={query} onChange={e => setQuery(e.target.value)} placeholder={content.placeholder} />
            
            <button type="button" className="ca-v33-mic" data-listening={voiceListening ? "true" : "false"} onClick={startVoiceSearchV33} aria-label={voiceListening ? "Stop voice search" : "Search by voice"} title={voiceListening ? "Listening — click to stop" : "Speak to search CA HUBB listings"}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/></svg>
            </button><button type="button" className="cah-search-location" onClick={openExistingLocationModal} title={locationLabel} aria-label={`Select location: ${locationLabel}`}><MapPin size={16} aria-hidden="true"/><span>{locationLabel}</span></button><button type="submit" aria-label="Search listings">Search</button>
          </form>
          <div className="cah-hero-benefits"><span><ShieldCheck size={17} aria-hidden="true"/> Buy & Sell</span><span><Zap size={17} aria-hidden="true"/> Quick Listings</span><span><Headphones size={17} aria-hidden="true"/> Support</span></div>
          <div className="ca-elite-hero-links">
            <Link href="/ad-listing" className="cah-hero-post">{content.post} <span aria-hidden="true">→</span></Link>
            <Link href={browseHref} className="cah-hero-browse">{content.browse} <span aria-hidden="true">→</span></Link>

          </div>
        </div>
        {mode !== "electronics" && <div className="ca-elite-hero-visual" aria-hidden="true">
          {isHome ? <div style={{ display: "grid", width: "100%", maxWidth: 500, isolation: "isolate", borderRadius: 18 }}>
            {CA_V85_SLIDES.slice(0, hero.requested).map((src, index) => (
              <img
                key={src}
                src={src}
                alt=""
                decoding="async"
                fetchPriority={index === 0 ? "high" : "low"}
                onLoad={event => markHeroReady(event, index)}
                ref={image => {
                  if (image?.complete && image.naturalWidth > 0 && !readySlides.current.has(index)) {
                    void markHeroReady({ currentTarget: image }, index);
                  }
                }}
                style={{
                  gridArea: "1 / 1",
                  zIndex: index === hero.current ? 2 : index === hero.previous ? 1 : 0,
                  opacity: index === hero.current || index === hero.previous ? 1 : 0,
                  transition: index === hero.current && hero.previous !== null ? "opacity 650ms ease-out" : "none",
                  pointerEvents: "none"
                }}
              />
            ))}
          </div> : <img src={`/ca-hubb-landing-hero/${mode}.webp`} alt="" decoding="async" fetchPriority="high" className="cah-special-art" />}
        </div>}
      </div>
    </section>
  );
}
