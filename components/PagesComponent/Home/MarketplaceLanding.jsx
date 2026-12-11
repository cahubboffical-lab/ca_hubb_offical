import MotorsNewsCommunity from './CommunitySection';
import MotorsAutomotiveTools from './MotorsAutomotiveTools';
import MotorsSearchHero from './MotorsSearchHero';
import MotorsRealListings from './MotorsRealListings';
import BrowseUsedCars from './BrowseUsedCars';
import HomeServices from './HomeServices';
import Link from 'next/link';
import SignatureHero from './SignatureHero';
const search = (query,category) => '/ads?' + new URLSearchParams({query,category}).toString();
const data = {
 motors: {title:'Motors Categories', description:'Explore top motors categories and find deals on vehicles and auto essentials.', all:'/ads/vehicles', allText:'View All Vehicles', links:[['Used Cars',search('used car','cars-vehicles')],['New Cars',search('new car','cars-vehicles')],['Bikes','/ads/bikes'],['Auto Parts',search('auto parts','cars-vehicles')],['Car Care',search('car care','cars-vehicles')],['Accessories',search('car accessories','cars-vehicles')]]},
 property: {title:'Popular Property Categories', description:'Explore property listings and find the right place to buy, rent or invest in Pakistan.', all:'/ads/property', allText:'View All Properties', links:[['Houses','/ads/houses'],['Apartments','/ads/apartments'],['Plots','/ads/lands'],['Commercial','/ads/offices'],['Rentals','/ads/property-for-rent'],['New Projects',search('new project','property')]]}
};
export default function MarketplaceLanding({mode}) {
 const config=data[mode];
 return <div className="ca-elite-home cah-landing-v2">{mode === "motors" ? <MotorsSearchHero/> : <SignatureHero mode={mode}/>}{/* CAHUBB USED CARS V1 */}{mode === "motors" && <><BrowseUsedCars/><MotorsRealListings betweenSections={<div className="ca-bento-after-hero cah-motors-services"><HomeServices fromMotors/></div>}/>{/* CAHUBB_MOTORS_TOOLS_V1 */}<MotorsAutomotiveTools/><MotorsNewsCommunity newsOnly/></>}{mode !== "motors" && <section className="container cah-landing-categories"><div className="cah-landing-heading"><div><h2>{config.title}</h2><p>{config.description}</p></div><Link href={config.all}>{config.allText} →</Link></div><div className="cah-landing-grid">{config.links.map(([label,href],index)=><Link key={label} href={href} className="cah-landing-card"><img src={`/ca-hubb-landing-cards/${mode}-${index}.webp`} alt="" width="240" height="100"/><div className="cah-landing-card-caption"><span>{label}</span><span aria-hidden="true">›</span></div></Link>)}</div></section>}</div>;
}

// CAHUBB_SERVICE_ORIGIN_V1

// CAHUBB_MOTORS_MODEL_ORDER_V1

// CAHUBB_NEWS_PAGINATION_V1
