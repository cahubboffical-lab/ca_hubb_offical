"use client";

import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import dynamic from "next/dynamic";
import { ChevronDown, House, MapPin, Tag, Search, Mic } from "lucide-react";
import { getCityData } from "@/redux/reducer/locationSlice";
import { categoryApi, getParentCategoriesApi } from "@/utils/api";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import { searchPath } from "@/lib/seo-search-url";
import styles from "./PropertyHero.module.css";
import PropertyFilterSelect from "./PropertyFilterSelect";
import { uniquePropertyCategories } from "./propertyCategoryPresentation";
import BannerBreadcrumb from "./BannerBreadcrumb";

const LocationModal = dynamic(() => import("@/components/Location/LocationModal.jsx"), { ssr: false });
const PURPOSES = [{ label: "Buy", slug: "property-for-sale" }, { label: "Rent", slug: "property-for-rent" }];
const BUY_PRICES = [[0, 2500000, "Under 25 lakh"], [2500000, 5000000, "25 – 50 lakh"], [5000000, 10000000, "50 lakh – 1 crore"], [10000000, 20000000, "1 – 2 crore"], [20000000, 50000000, "2 – 5 crore"], [50000000, null, "5 crore and above"]];
const RENT_PRICES = [[0, 25000, "Under 25,000"], [25000, 50000, "25,000 – 50,000"], [50000, 100000, "50,000 – 1 lakh"], [100000, 200000, "1 – 2 lakh"], [200000, null, "2 lakh and above"]];
async function categoryPath(slug) {
  const result = await getParentCategoriesApi.getPaymentCategories({ slug, tree: 0 });
  return Array.isArray(result?.data?.data) ? result.data.data : [];
}
export default function PropertyHero() {
  const location = useSelector(getCityData);
  const language = useSelector(getCurrentLangCode);
  const [locationOpen, setLocationOpen] = useState(false);
  const [purpose, setPurpose] = useState(PURPOSES[0].slug);
  const [type, setType] = useState("");
  const [price, setPrice] = useState("");
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [types, setTypes] = useState({ slug: "", rows: [], loading: true });
  const category = type || purpose;
  const buying = purpose === PURPOSES[0].slug;
  const prices = buying ? BUY_PRICES : RENT_PRICES;
  const currentTypes = types.slug === purpose ? types.rows : [];
  const locationLabel = location?.address_translated || location?.formattedAddress || location?.area || location?.city || location?.state || location?.country || "Search Location";

  useEffect(() => {
    let active = true;
    setTypes({ slug: purpose, rows: [], loading: true });
    (async () => {
      try {
        const path = await categoryPath(purpose);
        const id = path.at(-1)?.id;
        if (!id || !active) return;
        const rows = [];
        let page = 1;
        while (active) {
          const result = await categoryApi.getCategory({ category_id: id, page });
          const data = result?.data?.data;
          if (!Array.isArray(data?.data)) break;
          rows.push(...data.data.filter(row => row?.slug));
          if (!(Number(data.last_page) > page)) break;
          page += 1;
        }
        if (active) setTypes({ slug: purpose, rows: uniquePropertyCategories(rows), loading: false });
      } catch { /* Keep the purpose-level search usable if categories are unavailable. */ }
      finally { if (active) setTypes(prev => ({ ...prev, loading: false })); }
    })();
    return () => { active = false; };
  }, [purpose, language]);

  useEffect(() => () => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onresult = recognition.onerror = recognition.onend = null;
      recognition.abort();
    }
  }, []);

  function changePurpose(next) {
    if (next === purpose) return;
    setPurpose(next); setType(""); setPrice(""); setVoiceMessage("");
  }
  function navigateToResults(query = "") {
    const params = new URLSearchParams({ category });
    if (query.trim()) params.set("query", query.trim());
    if (location?.areaId) { params.set("areaId", String(location.areaId)); if (location.area) params.set("area", location.area); }
    else if (location?.city) params.set("city", location.city);
    else if (location?.state) params.set("state", location.state);
    else if (location?.country) params.set("country", location.country);
    const range = price !== "" ? prices[Number(price)] : null;
    if (range) { params.set("min_price", String(range[0])); if (range[1] !== null) params.set("max_price", String(range[1])); }
    if (language && language !== "en") params.set("lang", language);
    window.location.assign(searchPath(params));
  }

  function startVoiceSearch() {
    if (listening) { recognitionRef.current?.stop(); return; }
    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechAPI) { setVoiceMessage("Voice search is not supported in this browser."); return; }
    setVoiceMessage("");
    try {
      const recognition = new SpeechAPI();
      recognitionRef.current = recognition;
      recognition.lang = document.documentElement.lang || "en-PK";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = event => {
        const phrase = event.results?.[0]?.[0]?.transcript?.trim();
        if (phrase) navigateToResults(phrase);
      };
      recognition.onerror = event => {
        setListening(false);
        if (event.error !== "aborted") setVoiceMessage(event.error === "not-allowed" ? "Please allow microphone access." : "Voice search failed. Please try again.");
      };
      recognition.onend = () => setListening(false);
      recognition.start();
      setListening(true);
    } catch { setListening(false); setVoiceMessage("Voice search is unavailable."); }
  }

  return <section className={`container ${styles.outer}`} aria-label="Find property on CA HUBB">
    <div className={styles.banner}>
      <img className={styles.image} src="/ca-hubb-landing-hero/property-golden.webp" alt="" fetchPriority="high" decoding="async" />
      <div className={styles.overlay} aria-hidden="true" />
      <BannerBreadcrumb title="Properties" />
      <div className={styles.content}>
        <h1 className={styles.heading}>Find Your Ideal <span>Property</span></h1>
        <p className={styles.subtitle}>Buy, Rent &amp; Sell Homes, Plots and Commercial Spaces in Pakistan.</p>
        <form className={styles.form} role="search" onSubmit={event => { event.preventDefault(); navigateToResults(); }}>
          <div className={styles.tabs} role="group" aria-label="Property purpose">
            {PURPOSES.map(item => <button key={item.slug} type="button" disabled={listening} aria-pressed={purpose === item.slug} onClick={() => changePurpose(item.slug)}>{item.label}</button>)}
          </div>
          <div className={styles.panel}>
            <PropertyFilterSelect label="Property type" placeholder={types.loading ? "Loading Property Types…" : "All Property Types"} value={type} onChange={setType} disabled={listening} Icon={House} options={currentTypes.map(row => ({ value: row.slug, label: row.label, icon: row.icon }))}/>
            <button type="button" className={`${styles.control} ${styles.location}`} disabled={listening} onClick={() => setLocationOpen(true)} aria-label={`Select location: ${locationLabel}`}>
              <MapPin size={22} aria-hidden="true"/><span title={locationLabel}>{locationLabel}</span><ChevronDown size={17} aria-hidden="true"/>
            </button>
            <PropertyFilterSelect label="Price range in PKR" placeholder="Price (PKR)" value={price} onChange={setPrice} disabled={listening} Icon={Tag} options={prices.map((range, index) => ({ value: String(index), label: range[2] }))}/>
            <div className={styles.actions}>
              <button type="button" className={styles.mic} aria-label={listening ? "Stop voice search" : "Search by voice"} aria-pressed={listening} title={listening ? "Listening — click to stop" : "Search by voice"} onClick={startVoiceSearch}><Mic size={20} aria-hidden="true"/></button>
              <button type="submit" className={styles.submit} disabled={listening}><Search size={20} aria-hidden="true"/>Search</button>
            </div>
          </div>
          <span className={styles.status} role="status">{listening ? "Listening…" : voiceMessage}</span>
        </form>
      </div>
    </div>
    {locationOpen && <LocationModal IsLocationModalOpen={locationOpen} setIsLocationModalOpen={setLocationOpen} stayOnPage />}
  </section>;
}
