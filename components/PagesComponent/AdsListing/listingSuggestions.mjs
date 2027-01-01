export {preset};
export function steps(schema){
 const seen=new Set();
 const fields=[];
 for(const f of schema.fields||[]){
   if(f.type==="fileinput"||f.id==null||!f.name||seen.has(String(f.id)))continue;
   seen.add(String(f.id));
   const choices=new Map();
   for(const v of ["radio","checkbox","dropdown"].includes(f.type)&&Array.isArray(f.values)?f.values:[]){
     if(!["string","number"].includes(typeof v)||!String(v).trim())continue;
     const k=String(v).trim().toLowerCase();
     if(!choices.has(k))choices.set(k,String(v));
   }
   fields.push({...f,key:"field."+f.id,choices:[...choices.values()],required:Number(f.required)===1});
 }
 const basic=(key,name,required=true)=>({key,name,choices:[],required});
 const money=schema.job?[basic("min_salary","Minimum salary",false),basic("max_salary","Maximum salary",false)]:[basic("price","Asking price",!!schema.priceRequired)];
 return [basic("name",schema.job?"Job title":"Listing title"),...fields,basic("description","Description"),...money];
}
function identityRank(field){
 const label=field.name.toLowerCase().replace(/[_/–-]+/g," ").replace(/\s+/g," ").trim();
 if(/^(?:(?:product|item|furniture|property|vehicle|car|mobile|phone|service|device|appliance|animal|pet|equipment|business|bike|motorcycle|electronics|listing) (?:type|category)|type of (?:product|item|furniture|property|vehicle|service)|type|breed|species|category|قسم)$/.test(label))return 1;
 if(/^(?:(?:car|product|vehicle|mobile|phone|bike|device|furniture) )?(?:brand|brand name|make|manufacturer|make brand|brand make|برانڈ)$/.test(label))return 2;
 if(/^(?:(?:vehicle|mobile|phone|car|bike|product) )?model(?: name)?$/.test(label))return 3;
 return 0;
}
export function pending(schema,messages){
 const done=new Map(messages.filter(m=>m.role==="user").map(m=>[m.key,m]));
 const fields=steps(schema);
 const identified=fields.some(f=>!purpose(f)&&identityRank(f)&&done.has(f.key)&&!done.get(f.key).skipped);
 function priority(f){
   if(purpose(f))return -1;
   if(f.key==="name")return schema.job?0:identified?80:5;
   if(f.key==="description")return 100;
   if(!f.key.startsWith("field."))return 90;
   const rank=identityRank(f);
   if(rank)return rank+(f.choices.length?0:10);
   if(/\bcondition\b/i.test(f.name))return 20;
   if(/\bcolou?rs?\b|رنگ/i.test(f.name))return 60;
   return f.choices.length?30:40;
 }
 return fields.filter(f=>!done.has(f.key)&&preset(schema,f)===undefined).sort((a,b)=>priority(a)-priority(b));
}
function intent(text){
 const s=String(text||"").toLowerCase().replace(/[_-]/g," ");
 const rent=/\b(rent|rental|rentals|renting|lease|leasing|kiraya|kiraye)\b|کرای/.test(s);
 const sale=/\b(sale|sell|selling|farokht)\b|فروخت/.test(s);
 if(/\b(wanted|seeking|looking for|buy|buying)\b/.test(s))return "";
 return rent===sale?"":rent?"rent":"sale";
}
function categoryIntent(schema){
 for(const label of [...(schema.category||[])].reverse()){
   if(/\b(wanted|seeking|looking for|buy|buying)\b/i.test(label))return "";
   if(/\b(?:rent|rental|lease)\b/i.test(label)&&/\b(?:sale|sell)\b/i.test(label))return "";
   const value=intent(label);
   if(value)return value;
 }
 return "";
}
function purpose(f){
 if(!f.key.startsWith("field."))return false;
 const types=new Set(f.choices.map(intent));
 return /^(purpose|listing purpose|transaction type|sale or rent|rent or sale|sell or rent|offer type|مقصد)$/i.test(f.name.trim())||
   (types.has("sale")&&types.has("rent"));
}
function preset(schema,f){
 if(schema.job||!purpose(f)||!["radio","dropdown"].includes(f.type))return;
 const mode=categoryIntent(schema);
 if(!mode)return;
 const matches=f.choices.filter(v=>intent(v)===mode&&/^(?:for )?(?:sale|sell|selling|rent|rental|renting|کرایہ|فروخت)$/i.test(v.trim()));
 if(matches.length===1)return matches[0];
}
export function question(f,lang,schema={},history=[]){
 const tr=(en,roman,ur)=>lang==="ur"?ur:lang==="roman"?roman:en;
 const path=schema.category||[], leaf=[...path].reverse().find(x=>!/^(for )?(sale|sell|rent|rental|lease)$/i.test(x))||path.at(-1)||"";
 const fields=steps(schema);
 const answer=x=>history.find(m=>m.role==="user"&&m.key===x.key&&!m.skipped)?.text;
 const selected=fields.find(x=>purpose(x)&&answer(x)&&intent(answer(x)));
 const mode=schema.job?"":selected?intent(answer(selected)):categoryIntent(schema);
 const rent=mode==="rent", sale=mode==="sale";
 const service=/\bservices?\b|خدمات/i.test(leaf);
 const item=fields.filter(x=>!purpose(x)&&identityRank(x)&&answer(x)).sort((a,b)=>identityRank(a)-identityRank(b)).map(answer).join(" ").slice(0,70);
 const named=history.find(m=>m.role==="user"&&m.key==="name"&&!m.skipped)?.text;
 const context=item||named||leaf;
 const suffix=context?" ("+context+")":"";
 if(purpose(f))return tr("What is the listing purpose"+suffix+"?","Listing ka maqsad kya hai"+suffix+"?","اشتہار کا مقصد کیا ہے"+suffix+"؟");
 const property=path.some(x=>/\b(property|properties|real estate|apartments?|houses?|plots?|flats?|villas?)\b|پراپرٹی|اپارٹمنٹ|مکان|پلاٹ/i.test(x));
 if(f.key==="name"){
   if(schema.job)return tr("Which job title are you hiring for?","Kis position ke liye hiring kar rahe hain?","کس عہدے کے لیے بھرتی کر رہے ہیں؟");
   if(property){
     const kind=/^(apartments?|houses?|plots?|flats?|villas?|offices?|shops?|farmhouses?|rooms?|commercial plots?|residential plots?)$/i.test(leaf)?leaf.toLowerCase().replace(/s$/,""):"property";
     const subject=rent?"rental "+kind:sale?kind+" for sale":kind;
     return tr("What title would you like for this "+subject+"?",
       (rent?"Kiraye ke liye ":sale?"Sale ke liye ":"")+kind+" ke ad ka title kya rakhna hai?",
       (rent?"کرائے":sale?"فروخت":"پراپرٹی")+" کے اشتہار کا عنوان کیا رکھنا چاہتے ہیں؟");
   }
   if(service)return tr("Which service do you offer"+suffix+"?","Kaunsi service offer kar rahe hain"+suffix+"?","آپ کون سی خدمت پیش کرتے ہیں"+suffix+"؟");
   return tr("What title would you like for your listing"+(leaf?" ("+leaf+")":"")+"?","Is ad ka title kya rakhna hai?","اس اشتہار کا عنوان کیا رکھنا چاہتے ہیں؟");
 }
 if(schema.job&&f.key==="description")return tr("What will the person do, and what experience is needed?","Kaam aur zaroori tajurba batayein.","کام اور مطلوبہ تجربے کی تفصیل بتائیں۔");
 if(property&&f.key==="description")return tr("How would you describe this property?","Property ki tafseel likhein.","پراپرٹی کی تفصیل لکھیں۔");
 if(f.key==="price"){
   const period=fields.find(x=>/^(rental (period|frequency|duration)|rent (period|frequency|duration)|billing cycle|price per)$/i.test(x.name)&&answer(x));
   const unit=period?" ("+answer(period)+")":/\bmonthly\b/i.test(leaf)?" ("+tr("monthly","mahana","ماہانہ")+")":/\bdaily\b/i.test(leaf)?" ("+tr("daily","rozana","روزانہ")+")":"";
   if(rent)return tr("How much rent are you asking"+unit+" in PKR?","Kiraya"+unit+" kitna hai (PKR)?","کرایہ"+unit+" کتنے روپے ہے؟");
   if(service&&!sale)return tr("What is your service fee in PKR?","Service fee kitni hai (PKR)?","سروس فیس کتنے روپے ہے؟");
   return tr(sale?"What is your selling price in PKR?":"What is your asking price in PKR?",sale?"Sale price kitni hai (PKR)?":"Price kitni hai (PKR)?","قیمت کتنے روپے ہے؟");
 }
 if(f.key==="description")return tr("Describe your "+(schema.job?"job opening":rent?"rental":sale?"item for sale":service?"service":"listing")+suffix+".","Tafseel likhein"+suffix+".","تفصیل لکھیں"+suffix+"۔");
 if(f.key.endsWith("_salary"))return tr("What is the "+f.name.toLowerCase()+" in PKR?",f.name+" kitni hai (PKR)?",f.name+" کتنے روپے ہے؟");
 const label=f.name.trim();
 const simple=String(f.rawName||label).trim().toLowerCase();
 if(property&&/^(?:no\.? of |number of )?(bedrooms?|bathrooms?|beds|baths)$/.test(simple)){
   const bed=simple.includes("bed");
   return bed?tr("How many bedrooms does the property have?","Is property mein kitne bedrooms hain?","اس پراپرٹی میں کتنے بیڈ روم ہیں؟"):
     tr("How many bathrooms does the property have?","Is property mein kitne bathrooms hain?","اس پراپرٹی میں کتنے باتھ روم ہیں؟");
 }
 if(f.choices.length)return tr("Choose "+label+(f.type==="checkbox"?" (select all that apply).":"."),label+" chunein.",label+" منتخب کریں۔");
 return tr("What should I enter for "+label+"?",label+" batayein.",label+" درج کریں۔");
}
export function parseAnswer(f,raw,skip=false){
 if(skip&&!f.required)return null;
 const t=String(raw??"").trim();
 if(!t||t.length>3000)throw Error("Enter a valid answer.");
 if(f.key==="name"&&t.length>100)throw Error("Keep your title within 100 characters.");
 if(["price","min_salary","max_salary"].includes(f.key)){
   const match=t.match(/^(?:rs\.?\s*|pkr\s*)?(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d+))?\s*(lakh|lac|crore|k|thousand)?$/i);
   if(!match)throw Error("Enter the amount in PKR using digits.");
   const places=({lakh:5,lac:5,crore:7,k:3,thousand:3})[match[3]?.toLowerCase()]||0;
   const fraction=(match[2]||"").replace(/0+$/,"");
   if(fraction.length>places)throw Error("Enter whole rupees.");
   const n=(match[1].replaceAll(",","")+fraction.padEnd(places,"0")).replace(/^0+(?=\d)/,"");
   if(n.length>10)throw Error("Maximum 10 digits.");
   return n;
 }
 if(f.type==="number"&&!/^\d+(\.\d+)?$/.test(t))throw Error("Enter a numeric value.");
 if(["dropdown","radio","checkbox"].includes(f.type)){
   const items=f.type==="checkbox"?t.split("\n"):[t];
   const exact=items.map(v=>f.choices.find(c=>c.trim().toLowerCase()===v.trim().toLowerCase()));
   if(exact.some(x=>x===undefined))throw Error("Choose an available website option. If none are available, use manual listing.");
   return f.type==="checkbox"?[...new Set(exact)]:exact[0];
 }
 return t;
}
// Revalidate the entire draft against the current website fields, including edited answers.
export function build(schema,history){
 const d={name:"",description:"",price:"",min_salary:"",max_salary:"",fields:{}};
 for(const f of steps(schema)){
   const m=history.find(x=>x.role==="user"&&x.key===f.key);
   if(!m&&preset(schema,f)!==undefined){d.fields[f.id]=preset(schema,f);continue;}
   if(!m)throw Error("Complete "+f.name);
   const v=parseAnswer(f,m.text,m.skipped);
   if(v===null)continue;
   if(f.key.startsWith("field."))d.fields[f.id]=v;
   else d[f.key]=v;
 }
 if(d.min_salary&&d.max_salary&&Number(d.min_salary)>=Number(d.max_salary))throw Error("Maximum salary must exceed minimum salary. Edit the salary.");
 return d;
}
export function choose(fields,reply){
 const text=String(reply||"").toLowerCase();
 return fields.filter(f=>text.includes(f.name.toLowerCase())).sort((a,b)=>b.name.length-a.name.length)[0]||fields[0];
}


// Adapt Flutter quick suggestions to the selected category and API choices.
export function chatHints(schema,rows,lang,answers={}){
 const path=(schema.category||[]).filter(Boolean);
 const leaf=path.at(-1)||'';
 const mode=categoryIntent(schema);
 const root=path[0]||'';
 const property=/property|properties|real estate|پراپرٹی/i.test(root);
 const singular={apartments:'Apartment',houses:'House',offices:'Office',flats:'Flat',villas:'Villa',shops:'Shop'};
 const kind=singular[leaf.toLowerCase()]||leaf;
 const title=schema.job||!kind||/^(other|others|miscellaneous)$/i.test(kind)?'':
   property&&mode&&!intent(kind)?kind+(mode==='sale'?' for Sale':' for Rent'):kind;
 const choices=rows.filter(r=>r.id&&!r.file&&!r.multiple&&r.options.length);
 const match=pattern=>choices.find(r=>pattern.test((r.rawName||r.label).trim()));
 const identity=match(/^(?:brand|manufacturer|make|car make|vehicle make)$/i);
 const alreadySelected=identity?.options.some(o=>[o.value,o.label].some(x=>x.toLowerCase()===leaf.toLowerCase()));
 const model=match(/^(?:(?:vehicle|car|bike|mobile|phone|product) )?model(?: name)?$/i);
 const starter=(alreadySelected?model:identity)||match(/^(?:breed|property type|product type|job title|furniture type|species)$/i)||model;
 const starters=starter?.options.map(o=>({
   label:o.label, value:starter===model&&alreadySelected&&!o.label.toLowerCase().startsWith(leaf.toLowerCase())?leaf+' '+o.label:o.label
 }))||[];
 const groups=[];
 const animal=/pets?|animals?/i.test(root)&&!/accessor|suppl|food|cage|feed|toy/i.test(leaf);
 const ranking=schema.job?[/employment type|job type/i,/experience/i,/work mode/i]:
   property?[/furnish/i,/ownership/i,/condition/i]:
   animal?[/^health condition$/i,/vaccin/i,/temperament/i]:
   [/^(?:(?:product|car|vehicle|item|working|engine|bike|phone) )?condition$/i,/transmission/i,/fuel type/i,/material/i,/warranty/i];
 for(const pattern of ranking){
   const r=match(pattern);
   if(!r||Object.hasOwn(answers,r.key)||groups.some(g=>g.key===r.key))continue;
   groups.push({key:r.key,label:r.label,options:r.options});
   if(groups.length===2)break;
 }
 // Flutter's free-text condition shortcuts are only suitable for physical goods.
 // Do not supplement a configured condition field with invented API choices.
 if(!property&&!schema.job&&!animal&&!rows.some(r=>/condition/i.test(r.rawName||''))&&
    /^(?:vehicles|bikes|mobiles|electronics|computers & networking|home appliances|furniture, home & garden|jewelry & watches|clothings? & accessories)$/i.test(root)){
   const words=lang==='ur'?['بالکل نیا','نئے جیسا','استعمال شدہ']:lang==='roman'?['Bilkul naya','Naye jaisa','Istemaal shuda']:['Brand New','Like New','Used'];
   groups.unshift({key:'conditionText',label:lang==='ur'?'حالت':'Condition',options:words.map(label=>({label,value:label}))});
 }
 return {title,starters,starter,groups:groups.slice(0,2)};
}
export function addDetail(text,label,option){
 const lines=text.split('\n').filter(line=>line.trim()&&!line.startsWith(label+': '));
 return [...lines,label+': '+option].join('\n');
}
