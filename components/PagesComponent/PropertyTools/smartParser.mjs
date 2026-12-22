// CAHUBB_SMART_PARSER_V2
const rules=[['house',/\b(?:houses?|ghar|makan)\b|گھر|مکان/iu],['plot',/\b(?:plots?|zameen|land)\b|پلاٹ|زمین/iu],['apartment',/\b(?:flats?|apartments?)\b|فلیٹ|اپارٹمنٹ/iu],['shop',/\b(?:shops?|dukan|dukaan)\b|دکان/iu],['office',/\boffices?\b|دفتر/iu],['floor',/\bportions?\b|پورشن/iu],['commercial',/\bcommercial\b|کمرشل/iu]];
export const cities=['Lahore','Karachi','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Quetta','Sialkot','Gujranwala','Hyderabad','Sargodha','Bahawalpur','Gujrat','Abbottabad','Skardu'];
const urduCities={'لاہور':'Lahore','کراچی':'Karachi','اسلام آباد':'Islamabad','راولپنڈی':'Rawalpindi','ملتان':'Multan','فیصل آباد':'Faisalabad','پشاور':'Peshawar','کوئٹہ':'Quetta'};
export const blank={purpose:'',kind:'',city:'',area:'',areaId:'',min:'',max:'',size:'',beds:'',baths:'',features:'',keyword:''};
const digits='۰۱۲۳۴۵۶۷۸۹';
export function parseSmart(input,previous=blank){let q=String(input).normalize('NFKC').replace(/[۰-۹]/g,c=>digits.indexOf(c)).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/(?<=\d),(?=\d)/g,'');const out={...previous};const take=re=>{const m=q.match(re);if(m)q=q.replace(m[0],' ');return m};
if(take(/\b(?:rent|rental|kiraya|kiraye|kiray|rented)\b|کرای[ہے]/iu))out.purpose='property-for-rent';else if(take(/\b(?:buy|purchase|sale|khareed|kharid)\b|خرید|فروخت/iu))out.purpose='property-for-sale';
for(const [k,re] of rules)if(take(re)){out.kind=k;break}
for(const [u,c] of Object.entries(urduCities))if(q.includes(u)){q=q.replace(u,' ');if(out.city!==c){out.area='';out.areaId=''}out.city=c;break}
for(const c of cities){if(take(new RegExp('\\b'+c+'\\b','i'))){if(out.city!==c){out.area='';out.areaId=''}out.city=c;break}}
const size=take(/(\d+(?:\.\d+)?|پانچ|دس|ایک)\s*(marla|kanal|sq\.?\s*ft|square feet|مرلہ|مرلے|کنال)/iu);if(size)out.size=({پانچ:5,دس:10,ایک:1}[size[1]]||size[1])+' '+size[2];
const beds=take(/(\d+)\s*(?:bedrooms?|beds?|بیڈ)/iu);if(beds)out.beds=beds[1];
const furnished=take(/\b(?:unfurnished|semi-furnished|furnished)\b/iu);if(furnished)out.features=furnished[0];

const baths=take(/(\d+)\s*(?:bathrooms?|baths?|washrooms?|bath\s*rooms?)/iu);
if(baths)out.baths=baths[1];
const amount='(\\d+(?:\\.\\d+)?)\\s*(crores?|cr|karor|crore|کروڑ|lakhs?|lacs?|lakh|لاکھ|million|m\\b|thousand|k\\b|ہزار)?';
const money=(n,u='')=>{u=u.toLowerCase();return String(Math.round(Number(n)*(/crore|^cr$|karor|کروڑ/.test(u)?1e7:/lakh|lac|لاکھ/.test(u)?1e5:/million|^m$/.test(u)?1e6:/thousand|^k$|ہزار/.test(u)?1e3:1)))};
const range=take(new RegExp('(?:between|from)\\s+'+amount+'\\s*(?:and|to|–|-)\\s*'+amount,'iu'));if(range){out.min=money(range[1],range[2]||range[4]);out.max=money(range[3],range[4]||range[2]);}
else {const min=take(new RegExp('(?:above|over|minimum|min)\\s*(?:pkr|rs\\.?)?\\s*'+amount,'iu'));if(min)out.min=money(min[1],min[2]);const max=take(new RegExp('(?:under|below|up to|maximum|max|budget|within)\\s*(?:pkr|rs\\.?)?\\s*'+amount,'iu'))||take(new RegExp(amount+'\\s*(?:tak\\b|تک)','iu'));if(max)out.max=money(max[1],max[2]);else {const standalone=take(new RegExp('(?:pkr|rs\\.?)?\\s*'+amount.slice(0,-1)+'(?![\\p{L}\\p{N}])','iu'));if(standalone)out.max=money(standalone[1],standalone[2]);}}
const residual=q.replace(/\b(?:find|me|i|to|a|an|the|in|for|with|only|please|want|looking|need|required|mein|main|ka|ki|ke|hai|chahiye|pkr|rs)\b|میں|کا|کی|کے/giu,' ');
const rest=residual.replace(/^[\s,.;:-]+|[\s,.;:-]+$/g,'').replace(/\s+/g,' ');if(rest){out.keyword=rest;out.area='';out.areaId='';}return out;
}