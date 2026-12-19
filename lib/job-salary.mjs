
function amount(value){
 if(value == null || String(value).trim() === "") return null;
 const text = String(value).trim().replace(/,/g,"");
 if(!/^\d+(\.\d+)?$/.test(text)) return null;
 const n = Number(text);
 return Number.isFinite(n) && n >= 0 ? n : null;
}

const format = n => new Intl.NumberFormat("en-PK",{
 maximumFractionDigits:2
}).format(n);

export function isJobListing(item){
 return Number(item?.category?.is_job_category) === 1 ||
 Number(item?.is_job_category) === 1 ||
 Boolean(String(item?.formatted_salary_range || "").trim()) ||
 amount(item?.min_salary) > 0 ||
 amount(item?.max_salary) > 0;
}

export function formatJobSalary(item){
 let min = amount(item?.min_salary);
 let max = amount(item?.max_salary);

 const raw = String(item?.formatted_salary_range || "").trim();

 if(min === null && max === null && raw){
  const text = raw.replace(/(?:PKR|Rs\.?)/gi,"").trim();
  const parts = text.split(/\s*[-\u2013\u2014]\s*/);

  if(parts.length === 2){
   min = amount(parts[0]);
   max = amount(parts[1]);
  }else if(/^from\s+/i.test(text)){
   min = amount(text.replace(/^from\s+/i,""));
  }else if(/^up to\s+/i.test(text)){
   max = amount(text.replace(/^up to\s+/i,""));
  }else{
   const single = amount(text);
   if(single !== null && single > 0){
    return "Rs\u00a0" + format(single);
   }
  }
 }

 if(min === 0) min = null;
 if(max === 0) max = null;

 if(min !== null && max !== null){
  if(min === max) return "Rs\u00a0" + format(min);
  return "Rs\u00a0" + format(min) + " \u2013 " + format(max);
 }

 if(min !== null) return "From Rs\u00a0" + format(min);
 if(max !== null) return "Up to Rs\u00a0" + format(max);

 return raw && /[a-z]/i.test(raw.replace(/(?:PKR|Rs\.?)/gi,""))
  ? raw
  : "Salary not specified";
}
