import { useEffect, useState } from "react";
import { cleanCategoryUrl } from "@/lib/seo-clean-category";
import { useCategorySearchParams } from "@/lib/use-category-search-params";
import { Filter } from "lucide-react";
export default function MarketplaceBudget(){
 const params=useCategorySearchParams();
 const minParam=params.get("min_price")||"", maxParam=params.get("max_price")||"";
 const [min,setMin]=useState(minParam),[max,setMax]=useState(maxParam);
 useEffect(()=>{setMin(minParam);setMax(maxParam)},[minParam,maxParam]);
 const ceiling=Math.max(50000000,Number(minParam)||0,Number(maxParam)||0,Number(min)||0,Number(max)||0);
 const lo=Math.max(0,Number(min)||0), hi=max===""?ceiling:Math.max(0,Number(max)||0);
 const invalid=(min!==""&&(!Number.isFinite(Number(min))||Number(min)<0))||(max!==""&&(!Number.isFinite(Number(max))||Number(max)<0))||(min!==""&&max!==""&&Number(min)>Number(max));
 function apply(e){e.preventDefault();if(invalid)return;const next=new URLSearchParams(params);min===""?next.delete("min_price"):next.set("min_price",min);max===""?next.delete("max_price"):next.set("max_price",max);window.history.pushState(null,"",cleanCategoryUrl('/ads?'+next.toString()));if(min!==""||max!=="")window.caPixel?.send("FilterApplied",{filter_type:"budget"});}
 return <form className="cah-budget" onSubmit={apply}>
  <div className="cah-range-track" style={{'--lo':Math.min(100,lo/ceiling*100)+'%','--hi':Math.min(100,hi/ceiling*100)+'%'}}>
   <input type="range" aria-label="Minimum budget" min="0" max={ceiling} step="1000" value={Math.min(lo,hi)} onChange={e=>setMin(String(Math.min(Number(e.target.value),hi)))}/>
   <input type="range" aria-label="Maximum budget" min="0" max={ceiling} step="1000" value={Math.max(lo,hi)} onChange={e=>setMax(String(Math.max(Number(e.target.value),lo)))}/>
  </div>
  <div className="cah-budget-inputs"><label>From<input type="number" min="0" placeholder="0" value={min} onChange={e=>setMin(e.target.value)}/></label><label>To<input type="number" min="0" placeholder="No limit" value={max} onChange={e=>setMax(e.target.value)}/></label></div>
  {invalid&&<p role="alert">Enter a valid price range.</p>}
  <button className="cah-budget-apply" disabled={invalid} type="submit"><Filter size={15}/> Apply Budget</button>
 </form>;
}
