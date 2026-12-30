// Run with Node 22+ from the website root. No network or real listings.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {questions,answer,firstProblem,listingData,restore,snapshot,promptFor,extractSuggestions,amount} from '../components/PagesComponent/AdsListing/listingFlow.mjs';
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','');
const catalog=JSON.parse(read('lib/seo-category-map.json'));
const fixtures=[
 ['Vehicles','Cars','Transmission','Automatic'],['Mobiles','Smartphones','Storage','128 GB'],
 ['Bikes','Motorcycles','Engine capacity','125 cc'],['Property','Apartment','Bedrooms','2'],
 ['Electronics','Projectors','Resolution','HD'],['Furniture, Home & Garden','Sofa','Material','Wood'],
 ['Pets','Dogs','Vaccination status','Vaccinated'],['Clothings & Accessories','Footwear','Size','42'],
 ['Jobs','Engineering','Employment type','Full-time'],['Computers & Networking','Laptop','RAM','8 GB'],
 ['Home appliances','Refrigerator','Capacity','250 L'],['Jewelry & Watches','Watches','Movement','Quartz']
];
const api=read('utils/api.js'), helpers=read('utils/index.jsx');
const env={Api:{post:(path,data)=>data},ADD_ITEM:'add-item'};
const add=new Function('Api','ADD_ITEM',api.slice(api.indexOf('export const addItemApi'),api.indexOf('// Edit item API')).replace('export const','const')+';return addItemApi.addItem')(env.Api,env.ADD_ITEM);
const helper=name=>{
 const code=helpers.slice(helpers.indexOf('export const '+name+' ='));
 return new Function(code.slice(0,code.indexOf('\n};')+3).replace('export const','const')+'; return '+name)();
};
const page=read('components/PagesComponent/AdsListing/AdsListing.jsx');
const payload=page.slice(page.indexOf('    const catId',page.indexOf('const postAd')),page.indexOf('    try {\n      setIsAdPlaced(true)'));
const build=(data,job)=>{
 const scope={...data,place:data.location,categoryPath:[{id:1},{id:2}],allCategoryIdsString:'1,2',is_job_category:job,review:data,defaultLangId:1,
   ...Object.fromEntries(['prepareCustomFieldFiles','prepareCustomFieldTranslations','filterNonDefaultTranslations'].map(n=>[n,helper(n)]))};
 return new Function(...Object.keys(scope),payload+';return allData')(...Object.values(scope));
};
const phone={region_code:'pk',contact:'3001234567',country_code:'92',confirmed:true};
const valid=p=>p.contact===phone.contact;
const base={name:'Test listing',description:'User supplied description',price:'50000',min_salary:'40000',max_salary:'50000',phone,
 location:{country:'Pakistan',state:'Punjab',city:'Lahore',formattedAddress:'Lahore, Punjab',lat:31,long:74},
 photos:[new File(['a'],'cover.jpg',{type:'image/jpeg'}),new File(['b'],'gallery.jpg',{type:'image/jpeg'})]};
for(const item of catalog) {
 const schema={category:[item.name],job:item.name==='Jobs',fields:[],priceRequired:true};
 for(const row of questions(schema)){
  assert(!row.id);
  for(const lang of ['ur','en','roman']) assert(promptFor(row,lang,schema,{},'PKR').length);
 }
}
console.log('Empty-schema prompts in three languages:',catalog.length,'catalog entries');
for(const [root,leaf,label,value] of fixtures){
 assert(catalog.some(c=>c.root&&c.name===root));
 const schema={category:[root,leaf],job:root==='Jobs',priceRequired:true,fields:[
  {id:40,name:label,type:'dropdown',values:[value],translated_value:['انتخاب'],required:'1'},
  {id:41,name:'Notes',type:'textbox',is_required:0},
  {id:42,name:'Options',type:'checkbox',values:['A','B'],required:0},
  {id:43,name:'Attachment',type:'fileinput',required:0}]};
 const rows=questions(schema),q=rows.find(q=>q.id==='40');
 assert.equal(rows.filter(r=>r.id).length,4);
 assert.deepEqual(q.options.map(o=>o.value),[value]);
 assert.equal(answer(q,'انتخاب'),value);
 assert.throws(()=>answer(q,'invented'));
 assert(promptFor(q,'en',schema,{},'PKR').toLowerCase().includes(label.toLowerCase()));
 const data={...base,'field:40':value,'field:41':null,'field:42':['A','B'],'field:43':new File(['test'],'spec.pdf')};
 assert.equal(firstProblem(rows,{...data,'field:40':null},valid),q);
 assert.equal(firstProblem(rows,{...data,phone:{...phone,confirmed:false}},valid).key,'phone');
 assert.equal(firstProblem(rows,{...data,location:{}},valid).key,'location');
 assert.equal(firstProblem(rows,{...data,photos:[]},valid).key,'photos');
 const saved=snapshot(rows,data,{});
 assert.deepEqual(Object.keys(saved.required),['40']);
 assert.deepEqual(Object.keys(saved.optional),['42','43']);
 const restored=restore(rows,saved);
 assert.equal(firstProblem(rows,restored,valid),undefined);
 const form=add(build(listingData(rows,restored,valid,1,3,()=> 'test-listing'),schema.job));
 assert.equal(form.get('all_category_ids'),'1,2');
 assert.equal(form.get('category_id'),'2');
 assert.equal(form.get('contact'),phone.contact);
 assert.equal(form.get('region_code'),'PK');
 assert.equal(form.get('city'),'Lahore');
 assert.equal(form.get('latitude'),'31');
 assert.equal(form.get('image').name,'cover.jpg');
 assert.equal(form.get('gallery_images[0]').name,'gallery.jpg');
 assert.equal(form.get('custom_field_files[43]').name,'spec.pdf');
 assert.deepEqual(JSON.parse(form.get('custom_field_translations')),{'1':{40:[value],42:['A','B']}});
 assert.equal(form.get(schema.job?'min_salary':'price'),schema.job?'40000':'50000');
 const mock=async opts=>({ok:true,json:async()=>({text:JSON.stringify({fields:{40:'invented',99:'no'},name:'Proposed title',price:'25 lakh'})})});
 const proposed=await extractSuggestions(mock,schema,rows,{name:'Confirmed'},'test','en');
 assert(!proposed.name&&!proposed['field:40']&&!proposed['field:99']);
 console.log('PASS fixture',root,leaf);
}
for(const [raw,n] of [['۴۵ لاکھ','4500000'],['1 crore 20 lakh','12000000'],['Rs 2,50,000','250000'],['1.5 million','1500000'],['5 marla','']]) assert.equal(amount(raw),n);
for(const q of questions({fields:[],job:true}).slice(0,2)){
 const text='word '.repeat(q.key==='name'?15:100);
 assert(answer(q,text));assert.throws(()=>answer(q,text+'one'));
}
assert.throws(()=>answer({key:'max_salary',type:'money'},'50',{min_salary:'50'}));
assert.equal(firstProblem(questions({fields:[],priceRequired:false}),{...base,price:null},valid),undefined);
console.log('PASS amounts, optional price, salary range and word limits');
const year=new Date().getFullYear();
assert.equal(questions({fields:[{id:3,type:'dropdown',name:'Year',values:['2024']}]}).find(r=>r.id).options[0].value,String(year));
const voice=read('components/PagesComponent/AdsListing/useListingVoice.js');
let stopped=false,transcript='',finished;
class Recorder{
  start(){this.state='recording';this.ondataavailable({data:new Blob(['test'])});}
  stop(){this.state='inactive';finished=this.onstop();}
}
const recorderHook=new Function('useRef','useState','useEffect','navigator','window','MediaRecorder','listingAiFetch',
  voice.slice(voice.indexOf('export function useListingVoice'),voice.indexOf('export async function listingAiFetch')).replace('export ','')+';return useListingVoice')(
    current=>({current}),v=>[v,()=>{}],fn=>fn(),{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop:()=>{stopped=true;}}]})}},
    {MediaRecorder:Recorder},Recorder,async ({body})=>{
      assert.equal(body.get('audio').size,4);
      return {ok:true,json:async()=>({text:'۴۵ لاکھ'})};
    });
const controller=recorderHook({busy:false,setError:e=>assert(!e,e),setBusy:()=>{},setInput:f=>{transcript=f('');}});
await controller.startRecording();
controller.stopRecording();
await finished;
assert(stopped);
assert.equal(amount(transcript),'4500000');
console.log('PASS mocked microphone capture, multipart transcription, Urdu price and track cleanup');
// Exercise the session controller without browser or React dependencies.
const sessionSource=read('components/PagesComponent/AdsListing/useListingSession.js');
const helpersFlow=await import('../components/PagesComponent/AdsListing/listingFlow.mjs');
let memory=[],cursor=0,stored,submissions=0;
const sessionDeps={...helpersFlow,
  useRef:v=>memory[cursor++]??={current:v},
  useMemo:f=>f(),
  useState:v=>{const n=cursor++;if(!(n in memory))memory[n]=v;return [memory[n],update=>{memory[n]=typeof update==='function'?update(memory[n]):update;}];},
  parsePhoneNumberFromString:full=>({number:full,country:'PK',countryCallingCode:'92',nationalNumber:full.slice(3),isValid:()=>full==='+923001234567'}),
  generateSlug:()=> 'test-listing',
  useAutoFormDraft:(id,snapshot,dirty,paused)=>{
    if(dirty&&!paused) stored=snapshot;
    return {status:'ready',clear:async()=>{stored=null;}};
  }};
const useSession=new Function(...Object.keys(sessionDeps),sessionSource.slice(sessionSource.indexOf('function phoneValid')).replace('export function','function')+';return useListingSession')(...Object.values(sessionDeps));
const render=()=>{
 cursor=0;
 return useSession({schema:{category:['Pets','Dogs'],job:false,priceRequired:true,fields:[
  {id:8,name:'Breed',type:'dropdown',required:1,values:['A','B']},
  {id:9,name:'Notes',type:'textbox',required:0}]},draftKey:'test',langId:1,currencies:[],profile:phone,
  submit:async data=>{assert.equal(data.extras[1][8],'B');if(++submissions===1)throw Error('Offline');return {id:7};}});
};
render().accept('Dog');
render().accept('User provided details');
render().accept('15 lakh');
render().accept('',true);
assert.equal(render().current.id,'8');
render().accept('A');
render().accept('',true);
render().updatePhotos(base.photos);
render().accept();
render().confirmPhone();
render().accept(base.location);
assert.equal(render().index,render().rows.length);
memory=[];
render().resume(stored);
render().move(3,true);
render().accept('B');
assert.equal(render().index,render().rows.length);
await render().publish();
assert.equal(render().error,'Offline');
assert(stored);
await Promise.all([render().publish(),render().publish()]);
assert.equal(submissions,2);
assert(render().posted);
assert.equal(stored,null);
console.log('PASS mocked session skip, resume, correction, publish failure, retry, double submit and cleanup');

for(const mode of ['Sale','Rent']){
 for(const leaf of ['Apartment','House','Plot','Commercial Property','Office']){
  const schema={category:['Property','Property For '+mode,leaf],fields:[],priceRequired:true};
  const [title,description,price]=questions(schema);
  for(const lang of ['en','roman','ur']){
   for(const row of [title,description]) assert.doesNotMatch(promptFor(row,lang,schema,{},'PKR'),/model|ماڈل|name or|item for sale/i);
  }
  const prompt=promptFor(title,'en',schema,{},'PKR');
  assert.match(prompt,/title/i);
  if(leaf==='Apartment')assert.match(prompt,mode==='Rent'?/rental apartment/:/apartment for sale/);
  assert.match(promptFor(price,'en',schema,{},'PKR'),mode==='Rent'?/rent/:/selling price/);
 }
}
for(const [root,leaf] of fixtures){
 const schema={category:[root,leaf],job:root==='Jobs',fields:[]};
 for(const lang of ['en','roman','ur'])assert.doesNotMatch(promptFor(questions(schema)[0],lang,schema,{},'PKR'),/model|ماڈل/i);
}
console.log('PASS sale, rental, category titles and property descriptions');
const {chatHints}=await import('../components/PagesComponent/AdsListing/listingSuggestions.mjs');
for(const [root,leaf,label] of fixtures){
 const schema={category:[root,leaf],job:root==='Jobs',fields:[{id:1,name:label,type:'textbox'}]};
 const hints=chatHints(schema,questions(schema),'en');
 assert(!hints.groups.some(g=>g.options.some(o=>o.value==='Toyota')));
}
const apartment={category:['Property','Property For Sale','Apartment'],fields:[
 {id:32,name:'Bedrooms',type:'dropdown',values:['1','2','3'],required:1},
 {id:33,name:'Bathrooms',type:'dropdown',values:['1','2'],required:1}],priceRequired:true};
assert.equal(chatHints(apartment,questions(apartment),'en').title,'Apartment for Sale');
assert.equal(chatHints({...apartment,category:['Property','Property For Rent','Apartment']},[],'en').title,'Apartment for Rent');
memory=[];
const apartmentSession=()=>{
 cursor=0;
 return useSession({schema:apartment,draftKey:'test-apartment',langId:1,currencies:[],profile:phone,
 send:async request=>{
   const body=JSON.parse(request.body);
   assert.equal(body.operation,'draft');
   assert.match(JSON.parse(body.message).input,/Lahore/);
   return {ok:true,json:async()=>({text:JSON.stringify({name:'Apartment for Sale in Lahore',price:'65 lakh',fields:{32:'2',33:'9',99:'fake'}})})};
 }});
};
apartmentSession().update('Lahore mein 2 bedroom apartment sell karna hai 65 lakh');
await apartmentSession().suggest();
assert.deepEqual(apartmentSession().answers,{});
assert.equal(apartmentSession().suggested['field:32'],'2');
assert(!apartmentSession().suggested['field:33']);
apartmentSession().confirmSuggestions();
assert.equal(apartmentSession().current.key,'description');
assert.equal(apartmentSession().answers.price,'6500000');
apartmentSession().accept('Two bedrooms in Lahore.');
assert.equal(apartmentSession().current.key,'field:33');
assert.deepEqual(apartmentSession().current.options.map(o=>o.value),['1','2']);
console.log('PASS apartment chips, mixed input with simulated AI, confirmation and missing questions');
const {addDetail}=await import('../components/PagesComponent/AdsListing/listingSuggestions.mjs');
const optionsField=(id,name,values,type='dropdown')=>({id,name,values,type,required:1});
const honda={category:['Vehicles','Cars','Honda'],fields:[
  {id:1,name:'Mileage',type:'number',required:1},
  optionsField(2,'Color',['Red','Blue']),
  optionsField(3,'Transmission',['Manual','Automatic']),
  optionsField(4,'Make',['Honda','Toyota']),
  optionsField(5,'Model',['Civic','City']),
  optionsField(6,'Condition',['New','Used'])]};
const hints=chatHints(honda,questions(honda),'en');
assert.deepEqual(hints.groups.flatMap(g=>g.options.map(o=>o.label)),['New','Used','Manual','Automatic']);
assert.deepEqual(hints.starters.map(o=>o.value),['Honda Civic','Honda City']);
assert.equal(addDetail('Condition: New','Condition','Used'),'Condition: Used');
const petSchema={category:['Pets','Dogs'],fields:Array.from({length:9},(_,i)=>i===5?
  optionsField(6,'Health Condition',['Healthy','Requires Medical Attention','Special Needs','Other'],'checkbox'):
  {id:i+1,name:'Test '+i,type:'textbox',required:0})};
const health=questions(petSchema).filter(r=>r.id)[5];
assert.equal(health.label,'Health Condition');
assert.deepEqual(answer(health,['Special Needs','Other']),['Special Needs','Other']);
assert.throws(()=>answer(health,['Used']));
assert.equal(chatHints(petSchema,questions(petSchema),'en').groups.length,0);
assert.equal(chatHints(apartment,questions(apartment),'en').groups.length,0);
memory=[];
const car=()=>{cursor=0;return useSession({schema:honda,langId:1,currencies:[],draftKey:'test',profile:phone});};
car().accept('Honda Civic');
car().accept('Condition: Used\nTransmission: Automatic');
assert.equal(car().answers['field:6'],'Used');
assert.equal(car().answers['field:3'],'Automatic');
car().accept('12 lakh');
assert.equal(car().current.label,'Mileage');
car().accept('50000');car().accept('Red');
assert.equal(car().current.label,'Make');
console.log('PASS Honda option values, exact confirmed details, Pets 6/9, checkbox, category isolation');
car().move(1,true);
car().accept('Condition: New\nTransmission: Automatic');
assert.equal(car().answers['field:6'],'New');
car().move(car().rows.findIndex(r=>r.id==='6'),true);
car().accept('Used');
assert.match(car().answers.description,/Condition: Used/);
console.log('PASS linked answer corrections in both directions');
