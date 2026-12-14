'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {categoryApi} from '@/utils/api';
import {cleanCategoryUrl} from '@/lib/seo-clean-category';
const makes=['Suzuki','Toyota','Honda','Daihatsu','Nissan','Mitsubishi','Hyundai','KIA','Changan','Mercedes','Chevrolet','FAW','Prince','Mazda','BMW','Audi','Daewoo','Isuzu','Subaru','United'];
const models=['Alto','Cultus','Mehran','Corolla','Bolan','City','Cuore','Wagon R','Civic','Vitz','Mira','Swift','Prius','Vezel','Land Cruiser','Aqua','Prado','Passo','Baleno','Yaris','Sportage','Fortuner','HS','BR-V','Move','Fit','Hilux','Revo','Every','Ek Wagon'];
export const browseCarModels=models;
const cities=['Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Gujranwala','Sialkot','Hyderabad','Sargodha','Quetta','Gujrat','Bahawalpur','Abbottabad','Sukkur','Okara','Mardan','Mirpur','Muzaffarabad','Bhimber','Kotli','Rawalakot','Wah','Mandi Bahauddin','Sheikhupura','Dera Ghazi Khan','Jhelum','Attock','Chakwal','Mirpur Khas','Larkana','Sahiwal','Kasur','Rahim Yar Khan','Swat','Daska','Jhang','Chiniot','Hafizabad'];
const prices=[5,6,7,8,9,10,15,20,25,30,40].map(n=>['Under '+n+' Lacs',0,n*100000]);
const tabs=[['make','Make',makes],['model','Model',models],['city','City',cities],['price','Price Range',prices]];
function href(type,item){const p=new URLSearchParams({category:'cars-vehicles'});if(type==='price'){p.set('min_price',String(item[1]));if(item[2]!==null)p.set('max_price',String(item[2]));}else if(type==='city'){p.set('city',item);p.set('country','Pakistan');}else p.set('query',item);return cleanCategoryUrl('/ads?'+p.toString());}
export default function BrowseUsedCars(){const [tab,setTab]=useState(0);const [page,setPage]=useState(0);// CAHUBB_DYNAMIC_CAR_MAKES
const [adminMakes,setAdminMakes]=useState([]);
const [makeLoading,setMakeLoading]=useState(true);
const [makeError,setMakeError]=useState(false);

useEffect(()=>{
  let active=true;

  async function loadMakes(){
    try {
      const result=[];
      let current=1;
      let last=1;

      do {
        const response=await categoryApi.getCategory({
          category_id:130,
          page:current
        });

        const data=response?.data?.data;

        if(response?.data?.error===true || !Array.isArray(data?.data)){
          throw new Error("Invalid category response");
        }

        result.push(...data.data);
        last=Number(data.last_page)||1;
        current++;

      } while(active && current<=last);

      if(active){
        setAdminMakes(
          [...new Map(
            result.filter(c=>Number(c.status)===1)
              .map(c=>[c.id,c])
          ).values()]
        );
      }

    } catch(error){
      if(active)setMakeError(true);
    } finally {
      if(active)setMakeLoading(false);
    }
  }

  loadMakes();
  return ()=>{active=false;};
},[]);

const [type,,staticItems]=tabs[tab];
const items=type==='make'
  ? adminMakes.map(c=>c.name)
  : staticItems;const size=type==='make'?14:16;const count=Math.ceil(items.length/size);return <section className="container cah-used-cars" aria-labelledby="cah-used-heading"><h2 id="cah-used-heading">Browse Used Cars</h2><div className="cah-used-tabs" aria-label="Browse by">{tabs.map(([key,label],i)=><button key={key} type="button" aria-pressed={i===tab} onClick={()=>{setTab(i);setPage(0);}}>{label}</button>)}</div><div className="cah-used-body">{type==="make" && makeLoading && <p>Loading brands...</p>}{type==="make" && makeError && <p>Unable to load brands.</p>}{type==="make" && !makeLoading && !makeError && !items.length && <p>No brands available.</p>}<div className={`cah-used-grid cah-used-grid-${type}`}>{items.slice(page*size,page*size+size).map((item,i)=><Link key={String(item)} href={type==="make" ? cleanCategoryUrl("/ads?"+new URLSearchParams({category:adminMakes.find(c=>c.name===item)?.slug || "cars"}).toString()) : href(type,item)} className="cah-used-card" title={Array.isArray(item)?item[0]:item}>{type==='make'?<img src={adminMakes.find(c=>c.name===item)?.image || "/ca-hubb-used-makes/"+item.toLowerCase()+".png"} alt="" width="30" height="30"/>:null}<span>{Array.isArray(item)?item[0]:item}</span></Link>)}</div>{page>0&&<button className="cah-used-prev" type="button" aria-label="Previous options" onClick={()=>setPage(p=>p-1)}>←</button>}{page+1<count&&<button className="cah-used-next" type="button" aria-label="Next options" onClick={()=>setPage(p=>p+1)}>→</button>}</div>{count>1&&<div className="cah-used-dots">{Array.from({length:count},(_,i)=><button key={i} type="button" aria-label={'Page '+(i+1)} aria-current={page===i?'page':undefined} onClick={()=>setPage(i)}/>)}</div>}</section>}
