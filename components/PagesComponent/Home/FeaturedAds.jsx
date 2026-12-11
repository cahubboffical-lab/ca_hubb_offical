"use client";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { userSignUpData } from "@/redux/reducer/authSlice";
import { productSeoPath } from "@/lib/seo-product-url";
import CustomImage from "@/components/Common/CustomImage";
import CustomLink from "@/components/Common/CustomLink";

export default function FeaturedAds({ sections, loading }) {
  const user = useSelector(userSignUpData);
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const items = Array.from(new Map((Array.isArray(sections) ? sections : []).flatMap(section => Array.isArray(section?.section_data) ? section.section_data : []).filter(item => item?.id != null && [true, 1, "1", "true"].includes(item.is_feature)).map(item => [item.id, item])).values());
  const demo = !loading && !items.length && process.env.NODE_ENV === "development";
  const samples = [
    {id:"sample-civic",name:"Honda Civic 2021",formatted_price:"PKR 5,300,000",city:"Multan",image:"/featured-preview/civic.webp"},
    {id:"sample-iphone",name:"iPhone 15 Pro Max",formatted_price:"PKR 280,000",city:"Lahore",image:"/featured-preview/iphone.webp"},
    {id:"sample-house",name:"5 Marla House",formatted_price:"PKR 18,000,000",city:"Islamabad",image:"/featured-preview/house.webp"},
    {id:"sample-bike",name:"Honda CG 125",formatted_price:"PKR 230,000",city:"Lahore",image:"/featured-preview/bike.webp"}
  ];
  const records = demo ? samples : items;
  const pages = Math.max(1, Math.ceil(records.length / 4));
  const current = Math.min(page, pages - 1);
  useEffect(() => { setPage(p => Math.min(p, pages - 1)); }, [pages]);
  const visible = expanded ? records : records.slice(current * 4, current * 4 + 4);
  return <section aria-labelledby="cah-featured-title" className="container" style={{marginTop: 24, marginBottom: 24}}>
    <div className="cah-feature-panel">
      <div className="cah-feature-head"><h2 id="cah-featured-title">Featured Ads</h2>{records.length > 0 && <button type="button" aria-expanded={expanded} onClick={() => {setExpanded(v => !v); setPage(0);}}>{expanded ? "Show less" : "View All Featured Ads →"}</button>}</div>
      {loading ? <p role="status">Loading featured ads…</p> : !records.length ? <p>No featured ads available right now.</p> : <div className="cah-feature-grid">
        {visible.map(item => {
          const name = item.translated_item?.name || item.name || "Listing";
          const price = Number(item.category?.is_job_category) === 1 ? item.formatted_salary_range : item.formatted_price;
          if (demo) return <article key={item.id} className="cah-feature-card"><div className="cah-feature-photo"><img src={item.image} alt={name} /><span>FEATURED</span></div><div className="cah-feature-copy"><h3>{name}</h3><p className="cah-feature-price">{price}</p><p className="cah-feature-address">{item.city}</p></div></article>;
          const href = user?.id != null && String(user.id) === String(item.user_id) ? `/my-listing/${item.slug}` : productSeoPath(item);
          return <CustomLink key={item.id} href={href} className="cah-feature-card"><div className="cah-feature-photo"><CustomImage key={item.image} src={item.image} alt={name} width={320} height={220} /><span>FEATURED</span></div><div className="cah-feature-copy"><h3>{name}</h3>{price && <p className="cah-feature-price">{price}</p>}<p className="cah-feature-address">{item.translated_address || item.city || item.address || ""}</p></div></CustomLink>;
        })}
      </div>}
      {demo && <p style={{fontSize:12,color:"#667085",margin:"12px 0 0"}}>Sample listings — design preview only.</p>}
      {!expanded && (pages > 1 || demo) && !loading && <div className="cah-feature-nav"><button type="button" aria-label="Previous featured ads" disabled={current===0} onClick={()=>setPage(current-1)}>‹</button><button type="button" aria-label="Next featured ads" disabled={current>=pages-1} onClick={()=>setPage(current+1)}>›</button></div>}
    </div>
    <style jsx global>{`
      .cah-feature-panel{border:1px solid #e1e5eb;border-radius:16px;padding:16px;background:#fff;color:#09243e}
      .cah-feature-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
      .cah-feature-head h2{font-size:24px;font-weight:700;margin:0}.cah-feature-head button{font-size:13px;color:#087bb8;text-align:right;background:none;border:0;cursor:pointer}
      .cah-feature-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
      .cah-feature-card{display:block;border:1px solid #e1e5eb;border-radius:8px;overflow:hidden;background:#fff;text-decoration:none;color:inherit;min-width:0}
      .cah-feature-photo{position:relative;aspect-ratio:4/3;background:#f5f6f7;overflow:hidden}.cah-feature-photo img{width:100%;height:100%;object-fit:cover;display:block}.cah-feature-photo span{position:absolute;top:0;left:0;background:#09243e;color:#fff;font-size:11px;font-weight:700;padding:5px 8px;line-height:1.2}
      .cah-feature-copy{padding:10px}.cah-feature-copy h3{font-size:15px;font-weight:600;margin:0 0 5px;overflow-wrap:anywhere}.cah-feature-price{color:#087c43;font-size:14px;margin:0 0 4px}.cah-feature-address{color:#667085;font-size:13px;margin:0;overflow-wrap:anywhere}
      .cah-feature-nav{display:flex;justify-content:center;gap:12px;margin-top:14px}.cah-feature-nav button{border:1px solid #09243e;border-radius:50%;width:30px;height:30px;font-size:22px;line-height:1;background:#fff;color:#09243e;cursor:pointer}.cah-feature-nav button:disabled{opacity:.35;cursor:default}
      @media(max-width:767px){.cah-feature-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.cah-feature-panel{padding:12px}.cah-feature-head h2{font-size:20px}}
    `}</style>
  </section>;
}
