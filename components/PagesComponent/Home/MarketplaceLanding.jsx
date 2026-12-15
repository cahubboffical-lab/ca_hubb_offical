import BrowseUsedCars from './BrowseUsedCars';
import HomeServices from './HomeServices';
import PropertyServices from './PropertyServices';
import Link from 'next/link';
import SignatureHero from './SignatureHero';
import AllItems from './AllItems';
import CommunitySection from './CommunitySection';
import MotorsNewsCommunity from './CommunitySection';
import MotorsAutomotiveTools from './MotorsAutomotiveTools';
import MotorsSearchHero from './MotorsSearchHero';
import MotorsRealListings from './MotorsRealListings';
import RealFeaturedListings from './RealFeaturedListings';
const search = (query,category) => '/ads?' + new URLSearchParams({query,category}).toString();
const data = {
 motors: {title:'Motors Categories', description:'Explore top motors categories and find deals on vehicles and auto essentials.', all:'/ads/vehicles', allText:'View All Vehicles', links:[['Used Cars',search('used car','cars-vehicles')],['New Cars',search('new car','cars-vehicles')],['Bikes','/ads/bikes'],['Auto Parts',search('auto parts','cars-vehicles')],['Car Care',search('car care','cars-vehicles')],['Accessories',search('car accessories','cars-vehicles')]]},
 property: {title:'Popular Property Categories', description:'Explore property listings and find the right place to buy, rent or invest in Pakistan.', all:'/ads/property', allText:'View All Properties', links:[['Houses','/ads/houses'],['Apartments','/ads/apartments'],['Plots','/ads/lands'],['Commercial','/ads/offices'],['Rentals','/ads/property-for-rent'],['New Projects',search('new project','property')]]},
 electronics: {title:'Popular Electronics Categories', description:'Explore electronics listings and find mobiles, laptops, audio, cameras and more.', all:'/ads/electronics', allText:'View All Electronics', links:[['Mobiles','/ads/mobiles'],['Laptops',search('laptop','electronics')],['Audio',search('audio','electronics')],['Cameras',search('camera','electronics')],['Gaming',search('gaming','electronics')],['Accessories',search('accessories','electronics')]]}
};
export default function MarketplaceLanding({mode}) {
 const config=data[mode];
 return <div className="ca-elite-home cah-landing-v2">{mode === "motors" ? <MotorsSearchHero/> : <SignatureHero mode={mode}/>} {mode === "motors" && <><BrowseUsedCars/><RealFeaturedListings scope="motors"/><MotorsRealListings betweenSections={<div className="ca-bento-after-hero cah-motors-services"><HomeServices fromMotors/></div>}/><MotorsAutomotiveTools/><MotorsNewsCommunity newsOnly/></>}{mode !== "motors" && <section className="container cah-landing-categories"><div className="cah-landing-heading"><div><h2>{config.title}</h2><p>{config.description}</p></div><Link href={config.all}>{config.allText} →</Link></div><div className="cah-landing-grid">{config.links.map(([label,href],index)=><Link key={label} href={href} className="cah-landing-card"><img src={mode === "electronics" ? "/ca-hubb-category-blue-transparent/electronics.webp" : `/ca-hubb-landing-cards/${mode}-${index}.webp`} alt="" width="240" height="100"/><div className="cah-landing-card-caption"><span>{label}</span><span aria-hidden="true">›</span></div></Link>)}</div></section>}{mode === "property" && <><RealFeaturedListings scope="property"/><PropertyServices/><div className="ca-bento-after-hero"><AllItems category="property"/><CommunitySection/></div></>}</div>;
}
