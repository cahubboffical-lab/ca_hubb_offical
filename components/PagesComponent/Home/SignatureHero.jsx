"use client";

import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { getCityData } from "@/redux/reducer/locationSlice";
import { MapPin } from "lucide-react";
import Link from "next/link";
import {searchPath} from "@/lib/seo-search-url";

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
export default function SignatureHero() {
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
  }, []);

  const selectedCity = useSelector(getCityData);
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
        window.location.assign(searchPath(new URLSearchParams({query:phrase})));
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
  return (
    <section className="ca-elite-hero container" aria-label="Explore CA HUBB marketplace">
      <div className="ca-elite-hero-inner">
        <div className="ca-elite-hero-copy">
          <p className="ca-elite-eyebrow">CA HUBB · BUY & SELL MARKETPLACE</p>
          <h1>Find your next <span>great deal.</span></h1>
          <p className="ca-elite-hero-sub">Explore vehicles, mobiles, property and more on CA HUBB.</p>
          <form className="ca-elite-hero-search" action="/ads" method="get" role="search" onSubmit={e=>{e.preventDefault();window.location.assign(searchPath(new URLSearchParams({query:query.trim()})));}}>
            <label className="sr-only" htmlFor="ca-elite-search-query">Search listings</label>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <input id="ca-elite-search-query" type="search" name="query" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search vehicles, mobiles, property..." />
            
            <button type="button" className="ca-v33-mic" data-listening={voiceListening ? "true" : "false"} onClick={startVoiceSearchV33} aria-label={voiceListening ? "Stop voice search" : "Search by voice"} title={voiceListening ? "Listening — click to stop" : "Speak to search CA HUBB listings"}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/></svg>
            </button><button type="submit" aria-label="Search listings">Search</button>
          </form>
          <div className="ca-elite-hero-links">
            <Link href="/ads">Browse listings <span aria-hidden="true">→</span></Link>
            <Link href="/ad-listing">Post your ad <span aria-hidden="true">↗</span></Link>
            <button type="button" className="ca-v11-location-action" onClick={openExistingLocationModal} title={locationLabel}><MapPin size={15} aria-hidden="true"/><span>{locationLabel}</span></button>
          </div>
        </div>
        <div className="ca-elite-hero-visual" aria-hidden="true">
          <div style={{ display: "grid", width: "100%", maxWidth: 500, isolation: "isolate", borderRadius: 18 }}>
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
          </div>
        </div>
      </div>
    </section>
  );
}
