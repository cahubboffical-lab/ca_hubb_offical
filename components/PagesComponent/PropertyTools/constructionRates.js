// Only add documented city/quality rates here. All rates are PKR per covered sq ft.
// Each record: { city, quality, source, date, greyMaterial, finishMaterial, greyLabour, finishLabour,
// categories: optional { grey: [...], complete: [...] } }. Category entries: { name, material, labour }.
// Category material/labour rates must reconcile with the corresponding totals.
export const marketRates = [
 {city:'Lahore',quality:'Standard',type:'Complete',source:'https://www.zameen.com/tools/construction-cost-calculator/5-marla-house-construction-cost-lahore-1/',date:'2026-10-01',greyMaterial:4852000/2025,finishMaterial:3689000/2025,greyLabour:1002000/2025,finishLabour:0},
 {city:'Lahore',quality:'Standard',type:'Grey Structure',source:'https://www.zameen.com/tools/construction-cost-calculator/5-marla-grey-construction-cost-lahore-1/',date:'2026-09-09',greyMaterial:4801000/2025,finishMaterial:0,greyLabour:974000/2025,finishLabour:0}
];
export function estimate(area, rates, complete, materials) {
  const g = materials ? area * rates.greyMaterial : 0;
  const f = materials && complete ? area * rates.finishMaterial : 0;
  const l = area * (rates.greyLabour + (complete ? rates.finishLabour : 0));
  const total = g + f + l;
  const entries = rates.categories?.[complete ? 'complete' : 'grey'];
  const detail = Array.isArray(entries) ? entries.map(x => ({name:x.name, value:area*((materials ? x.material : 0)+x.labour)})) : [];
  const sum = detail.reduce((s,x)=>s+x.value,0);
  return {g,f,l,total,detail:detail.length && detail.every(x=>Number.isFinite(x.value)&&x.value>=0) && Math.abs(sum-total)<0.01 ? detail : []};
}
