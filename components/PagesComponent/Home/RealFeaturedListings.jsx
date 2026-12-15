"use client";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getCityData, getKilometerRange } from "@/redux/reducer/locationSlice";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import { allItemApi } from "@/utils/api";
import { scopeCategories, inScope, locationParams, unpackListings, mergeItems } from "@/lib/marketplace-listing-scope";
import ProductCard from "@/components/Common/ProductCard";
import { Button } from "@/components/ui/button";

const roots = { motors: [104, 455], property: [219], electronics: [11, 410, 453, 15] };
const isFeatured = item => [true, 1, "1", "true"].includes(item?.is_feature);
const titles = { motors: "Featured Motors", property: "Featured Properties", electronics: "Featured Electronics" };

export default function RealFeaturedListings({ scope }) {
  const city = useSelector(getCityData) || {};
  const km = useSelector(getKilometerRange);
  const language = useSelector(getCurrentLangCode);
  const generation = useRef(0);
  const busy = useRef(false);
  const allowed = useRef(null);
  const [items, setItems] = useState([]);
  const [cursors, setCursors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  async function load(pages, token, categorySet, replace = false) {
    busy.current = true;
    setLoading(true);
    setError(false);
    try {
      const entries = await Promise.all(Object.entries(pages).filter(([, page]) => page).map(async ([root, page]) => {
        const response = await allItemApi.getItems({ ...locationParams(city, km), status: "featured", page, limit: 12, ...(root === "all" ? {} : { category_id: Number(root) }) });
        const result = unpackListings(response);
        return { root, next: page < Number(result.last_page || 1) ? page + 1 : null, items: result.data.filter(item => item?.id != null && isFeatured(item) && (!categorySet || inScope(item, categorySet))).map(item => ({ ...item, is_feature: true })) };
      }));
      if (token !== generation.current) return;
      setItems(prev => mergeItems(replace ? [] : prev, entries.flatMap(entry => entry.items)));
      setCursors(Object.fromEntries(entries.map(entry => [entry.root, entry.next])));
    } catch {
      if (token === generation.current) setError(true);
    } finally {
      if (token === generation.current) { busy.current = false; setLoading(false); }
    }
  }

  useEffect(() => {
    const token = ++generation.current;
    setItems([]); setCursors({}); setLoading(true); setError(false); busy.current = true;
    (async () => {
      try {
        const categories = scope ? await scopeCategories(scope) : null;
        if (token !== generation.current) return;
        allowed.current = categories ? new Set(categories.map(c => String(c.id))) : null;
        const ids = scope ? (roots[scope] || []).filter(id => allowed.current.has(String(id))) : ["all"];
        await load(Object.fromEntries(ids.map(id => [id, 1])), token, allowed.current, true);
      } catch {
        if (token === generation.current) { setError(true); setLoading(false); busy.current = false; }
      }
    })();
    return () => { generation.current++; };
  }, [scope, city.lat, city.long, city.areaId, city.city, city.state, city.country, km, language, retry]);

  const hasMore = Object.values(cursors).some(Boolean);
  if (!loading && !error && !items.length && !hasMore) return null;
  return <section className="container mt-12 mb-8" aria-label={titles[scope] || "Featured Ads"}>
    <h2 className="text-xl sm:text-2xl font-medium mb-6">{titles[scope] || "Featured Ads"}</h2>
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
      {items.map(item => <ProductCard key={item.id} item={item} handleLike={id => setItems(prev => prev.map(i => String(i.id) === String(id) ? {...i, is_liked: !i.is_liked} : i))} />)}
    </div>
    {loading && <p role="status" className="mt-4">Loading featured ads…</p>}
    {error && <p role="alert" className="mt-4">Unable to load featured ads. <Button onClick={() => setRetry(v => v + 1)}>Retry</Button></p>}
    {hasMore && !error && <div className="flex justify-center mt-6"><Button disabled={loading} onClick={() => { if (!busy.current) load(cursors, generation.current, allowed.current); }}>Load more featured ads</Button></div>}
  </section>;
}
