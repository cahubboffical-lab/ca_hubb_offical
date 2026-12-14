const apiBase = `${process.env.NEXT_PUBLIC_API_URL || ""}${process.env.NEXT_PUBLIC_END_POINT || ""}`;
export async function readNewsPage(page, size, lang, signal) {
  const get = async (p) => {
    const res = await fetch(`${apiBase}news?page=${p}`, {headers:{"Content-Language":lang},signal});
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const json=await res.json();
    if(json.error===true || (json.code && Number(json.code)!==200)) throw new Error(json.message||'News unavailable');
    const data=json.data;
    if(!Array.isArray(data?.data)) throw new Error('Unexpected news response');
    return data;
  };
  const first=await get(1);
  const per=Number(first.per_page)||first.data.length||size;
  const last=Math.max(1,Number(first.last_page)||1);
  const start=(page-1)*size;
  const total=first.total==null?null:Number(first.total);
  const a=Math.floor(start/per)+1, b=Math.min(last,Math.floor((start+size-1)/per)+1);
  const pages=[];
  for(let p=a;p<=b;p++) pages.push(p===1?first:await get(p));
  const rows=pages.flatMap(p=>p.data).slice(start%per,start%per+size);
  const tail=pages.at(-1);
  const count=Number.isFinite(total)&&total!==null?total:(tail && b===last?(last-1)*per+tail.data.length:last*per);
  return {rows,lastPage:Math.max(1,Math.ceil(count/size))};
}
