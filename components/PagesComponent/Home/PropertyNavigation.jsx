"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { ChevronDown } from "lucide-react";
import PropertyCategoryIcon from "./PropertyCategoryIcon";
import { uniquePropertyCategories } from "./propertyCategoryPresentation";
import CustomLink from "@/components/Common/CustomLink";
import { categoryApi, getParentCategoriesApi } from "@/utils/api";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import { useCategorySearchParams } from "@/lib/use-category-search-params";
import { backendCategorySlug } from "@/lib/seo-category-url";
import styles from "./PropertyNavigation.module.css";

const purposes = [{ label: "Buy", slug: "property-for-sale" }, { label: "Rent", slug: "property-for-rent" }];
const propertySlugs = new Set(["property", ...purposes.map(p => p.slug), "houses", "houses-1", "apartments", "apartment", "flat", "flat-1", "lands", "lands-1", "offices", "office", "farm-house", "farm-house-1", "villa", "villa-1", "residential-building", "residential-floor", "shop", "warehouse", "showroom", "commercial", "plots", "guest-house", "rooms"]);
export function usePropertySection() {
  const pathname = usePathname() || "";
  const params = useCategorySearchParams();
  if (pathname === "/property" || pathname.startsWith("/property/")) return true;
  if (pathname === "/blogs" && params.get("tag") === "property") return true;
  return (/^\/(ads|search)(\/|$)/.test(pathname) && propertySlugs.has(backendCategorySlug(params.get("category"))));
}
function categoryHref(slug) { return `/ads?category=${encodeURIComponent(slug)}`; }
async function loadChildren(slug) {
  const response = await getParentCategoriesApi.getPaymentCategories({ slug, tree: 0 });
  const path = response?.data?.data;
  const id = Array.isArray(path) ? path.at(-1)?.id : null;
  if (!id) return [];
  const children = [];
  for (let page = 1; ; page++) {
    const res = await categoryApi.getCategory({ category_id: id, page });
    const data = res?.data?.data;
    if (!Array.isArray(data?.data)) break;
    children.push(...data.data.filter(row => row?.slug));
    if (!(Number(data.last_page) > page)) break;
  }
  return uniquePropertyCategories(children);
}
export default function PropertyNavigation() {
  const language = useSelector(getCurrentLangCode);
  const pathname = usePathname();
  const [open, setOpen] = useState(null);
  const [rows, setRows] = useState({});
  const [pending, setPending] = useState(true);
  const nav = useRef(null);
  useEffect(() => {
    let active = true;
    setPending(true); setRows({});
    Promise.all(purposes.map(async ({slug}) => [slug, await loadChildren(slug).catch(() => [])])).then(results => {
      if (active) { setRows(Object.fromEntries(results)); setPending(false); }
    });
    return () => { active = false; };
  }, [language]);
  useEffect(() => { setOpen(null); }, [pathname]);
  useEffect(() => {
    function outside(event) { if (!nav.current?.contains(event.target)) setOpen(null); }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return <div className={styles.bar}>
    <nav className={`container ${styles.nav}`} aria-label="Property navigation" ref={nav} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null); }} onKeyDown={event => { if (event.key === "Escape") { const trigger = nav.current?.querySelector('[aria-expanded="true"]'); setOpen(null); trigger?.focus(); } }}>
      {purposes.map(({label, slug}) => <div className={styles.item} key={slug} onPointerEnter={event => { if (event.pointerType === "mouse") setOpen(slug); }} onPointerLeave={event => { if (event.pointerType === "mouse") setOpen(current => current === slug ? null : current); }}>
        <button type="button" className={styles.trigger} aria-expanded={open === slug} aria-controls={open === slug ? `property-nav-${slug}` : undefined} onClick={event => setOpen(current => event.detail !== 0 && window.matchMedia("(hover: hover) and (pointer: fine)").matches ? slug : current === slug ? null : slug)}>{label}<ChevronDown size={15} aria-hidden="true"/></button>
        {open === slug && <div className={styles.dropdown} id={`property-nav-${slug}`}>
          {(rows[slug] || []).map(row => <CustomLink key={row.slug} href={categoryHref(row.slug)} className={styles.option} onClick={() => setOpen(null)}><PropertyCategoryIcon kind={row.icon}/>{row.label}</CustomLink>)}
          {pending && <span className={styles.note}>Loading categories…</span>}
          <CustomLink href={categoryHref(slug)} className={styles.all} onClick={() => setOpen(null)}>View all properties for {label === "Buy" ? "sale" : "rent"} →</CustomLink>
        </div>}
      </div>)}
      <CustomLink className={styles.trigger} href="/property/short-stay" aria-current={pathname?.startsWith("/property/short-stay") ? "page" : undefined} onClick={() => setOpen(null)}>Short Stay</CustomLink>
      <CustomLink className={styles.trigger} href="/ads/offices" onClick={() => setOpen(null)}>Commercial</CustomLink>
      <CustomLink className={styles.trigger} href="/blogs?tag=property" onClick={() => setOpen(null)}>Blogs</CustomLink>
    </nav>
  </div>;
}
