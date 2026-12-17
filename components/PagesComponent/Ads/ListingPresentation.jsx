import { CarFront, House, Monitor, Smartphone, Bike, Sofa, PawPrint, Shirt, Briefcase, Package, ChevronLeft, ChevronRight, Laptop, Watch, Refrigerator } from "lucide-react";

// Use the actual category hierarchy when supplied by the API; otherwise retain
// the original category unless it has a recognizable marketplace category name.
export function listingCategory(category = {}, rootOnly = false) {
  const nodes = [];
  let node = category;
  for(let i=0; node && typeof node === "object" && i<8; i++) {
    nodes.push(node); node = node.parent_category || node.parent;
  }
  const name = category.translated_name || category.name || "Other";
  const words = nodes.map(n => [n.name,n.translated_name,n.slug].filter(Boolean).join(" ")).join(" ").toLowerCase().replace(/[-_]/g," ");
  const options = [
    [/property|real estate|house|flat|apartment|plot|villa/, "Property", House],
    [/mobile|phone|iphone|smartphone/, "Electronics", Smartphone],
    [/motorcycle|bike|scooter|bicycle/, "Motors", Bike],
    [/vehicle|motor|car\b|toyota|honda|ford|peugeot|suzuki|hyundai|kia\b|nissan|bmw|mercedes|audi|corolla/, "Motors", CarFront],
    [/electronics|computer|laptop|monitor|television/, "Electronics", Monitor],
    [/furniture|garden|sofa/, "Furniture, Home & Garden", Sofa],
    [/pets|animal/, "Pets", PawPrint],
    [/clothing|fashion|accessor/, "Clothing & Accessories", Shirt],
    [/jobs|career/, "Jobs", Briefcase],
    [/appliance/, "Home Appliances", Refrigerator],
    [/jewel|watch/, "Jewellery & Watches", Watch],
  ];
  const hit=options.find(([re])=>re.test(words));
  return { label: rootOnly ? name : (hit?.[1] || name), Icon: hit?.[2] || Package };
}

export function ListingPagination({currentPage,totalPages,onPageChange}) {
  const last=Math.max(1,Number(totalPages)||1), current=Math.min(last,Math.max(1,Number(currentPage)||1));
  const pages=last<=7 ? Array.from({length:last},(_,i)=>i+1) : [...new Set([1,2,...Array.from({length:3},(_,i)=>current+i-1).filter(n=>n>2&&n<last),last-1,last])].sort((a,b)=>a-b);
  return <nav aria-label="Listing pages" className="cah-page-nav">
    <button type="button" disabled={current===1} onClick={()=>onPageChange(current-1)}><ChevronLeft size={15}/> Previous</button>
    {pages.map((n,i)=><span className="cah-page-number-group" key={n}>{i>0&&n-pages[i-1]>1&&<span className="cah-page-ellipsis">...</span>}<button type="button" aria-current={n===current?'page':undefined} onClick={()=>onPageChange(n)}>{n}</button></span>)}
    <button type="button" disabled={current===last} onClick={()=>onPageChange(current+1)}>Next <ChevronRight size={15}/></button>
  </nav>;
}
