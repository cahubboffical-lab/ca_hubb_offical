"use client";

// CAHUBB_ELECTRONICS_V3
import {useEffect,useState} from "react";
import Link from "next/link";
import CustomLink from "@/components/Common/CustomLink";
import {scopeCategories} from "@/lib/marketplace-listing-scope";

import styles from "./ElectronicsSections.module.css";

export function ElectronicsCategories(){
 const [categories,setCategories]=useState([]);
 const [status,setStatus]=useState("loading");
 const [retry,setRetry]=useState(0);

 useEffect(()=>{
  let active=true;
  setStatus("loading");

  scopeCategories("electronics").then(rows=>{
   if(!active)return;
   setCategories(rows.filter(c=>c.id&&c.slug&&c.name));
   console.log("[Electronics Category Inventory]");
   console.table(rows.map(c=>({
    id:c.id,
    parent:c.parent_category_id,
    name:c.name,
    slug:c.slug,
    children:c.subcategories_count
   })));
 
   setStatus("ready");
  }).catch(()=>{
   if(active)setStatus("error");
  });

  return()=>{active=false};
 },[retry]);


 const groups=[
  ["Mobile Phones",/^(mobile phones|smartphones|mobiles)$/i,"mobiles","mobile phones"],
  ["Laptops",/\blaptops?\b/i,null,"laptop"],
  ["Computers",/^(computers|computers & networking|desktop computers)$/i,"computers-networking","computer"],
  ["Accessories",/^(mobile accessories|electronics accessories|accessories|chargers & batteries)$/i,null,"accessories"],
  ["Cameras",/\bcameras?\b/i,null,"camera"],
  ["Gaming",/\b(gaming|gaming consoles|video games)\b/i,null,"gaming"],
  ["TV & Audio",/^(tv & audio|tvs & home theater|televisions|audio & headphones)$/i,null,"TV"],
  ["Home Appliances",/^home appliances$/i,"home-appliances","home appliances"]
 ];

 const selected=groups.map(([label,pattern,photo,query])=>{
  const match=categories.find(c=>pattern.test(c.name.trim()));
  const image="/electronics-category-icons/"+label.toLowerCase().replace(" & ","-").replace(/\s+/g,"-")+".svg";

  const params=new URLSearchParams({
   category:match?.slug||"electronics"
  });

  if(!match)params.set("query",query);

  return {
   label,
   image,
   href:"/ads?"+params.toString()
  };
 });

 return (
  <section className={"container "+styles.section}>
   <h2>Explore Electronics Categories</h2>
   {status==="loading"&&<p>Loading categories...</p>}
   {status==="error"&&<button onClick={()=>setRetry(n=>n+1)}>Unable to load categories. Retry</button>}
   {status==="ready"&&(
    <div className={styles.grid}>
     {selected.map(item=>(
      
 <CustomLink key={item.label} href={item.href} className={styles.categoryCard}>
  <div className={styles.iconBox}>
   {item.image ? (
    <img src={item.image} alt="" width="72" height="72"
     loading="lazy"
     onError={e=>{e.currentTarget.hidden=true;}}/>
   ) : (
    <span className={styles.imagePending}>Image unavailable</span>
   )}
  </div>
  <span className={styles.categoryName}>{item.label}</span>
 </CustomLink>

     ))}
    </div>
   )}
   {status==="ready"&&!selected.length&&<p>No electronics categories available.</p>}
  </section>
 );
}

export function SellElectronics(){
 return (
  <section className={"container "+styles.section}>
   <div className={styles.sell}>
    <div>
     <h2>Sell Your Electronics</h2>
     <p>Find buyers for your mobiles, computers, accessories and home appliances.</p>
    </div>
    <Link href="/ad-listing?category=electronics" className={styles.post}>
     Post an Ad
    </Link>
   </div>
  </section>
 );
}
