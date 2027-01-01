import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const base = 'https://oilprices.pk/api/';
const fuels = [ ['Petrol (Super)','Petrol','Motor Spirit (Petrol)','litre'], ['High Speed Diesel','Diesel','High Speed Diesel (HSD)','litre'], ['LPG','LPG','Liquefied Petroleum Gas (LPG)','kg'], ['Kerosene Oil','Kerosene','Superior Kerosene Oil (SKO)','litre'] ];
const day = v => { const s = String(v ?? '').slice(0,10); return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s ? s : null; };
const todayPK = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value])); return `${p.year}-${p.month}-${p.day}`; };
async function read(endpoint) { const r = await fetch(base+endpoint,{cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)}); if(!r.ok) throw Error('OilPrices HTTP '+r.status); return r.json(); }
function select(rows, today, fallbackDate) {
 return fuels.map(([name,short,long,unit]) => {
  const matches = rows.filter(r=>[short,long].includes(r.product) && r.unit===unit).map(r=>({name,unit,price:Number(r.pricePkr ?? r.price_pkr ?? r.price),effectiveDate:day(r.effectiveDate ?? r.effective_date ?? r.date ?? fallbackDate)})).filter(r=>r.effectiveDate && r.effectiveDate<=today && Number.isFinite(r.price) && r.price>0).sort((a,b)=>b.effectiveDate.localeCompare(a.effectiveDate));
  return matches[0];
 });
}
export async function GET() {
 try {
  const today=todayPK();
  let products=[];
  try { const latest=await read('latest'); if(Array.isArray(latest.products) && day(latest.effectiveDate) && day(latest.effectiveDate)<=today) products=select(latest.products,today,latest.effectiveDate); } catch(e) { console.warn('Fuel latest:',e.message); }
  if(products.length!==4 || products.some(x=>!x)) {
   const history=await read('price-history');
   if(!Array.isArray(history)) throw Error('Invalid OilPrices history response');
   products=select(history,today);
  }
  if(products.length!==4 || products.some(x=>!x)) throw Error('Missing eligible fuel records');
  return NextResponse.json({success:true,source:'OilPrices.pk',effectiveDate:products.map(x=>x.effectiveDate).sort().at(-1),products});
 } catch(e) { console.error('FUEL API:',e.message); return NextResponse.json({success:false,message:'Fuel prices temporarily unavailable',detail:process.env.NODE_ENV==='development'?e.message:undefined},{status:503}); }
}