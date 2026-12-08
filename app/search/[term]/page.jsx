import AdsPage,{generateMetadata as adsMetadata} from '../../ads/page';
import {searchTerm} from '@/lib/seo-search-url';
export const dynamic='force-dynamic';
async function values(params,searchParams){const p={...await searchParams};p.query=searchTerm((await params).term,Array.isArray(p.query)?p.query[0]:p.query);if(p.lang==='en')delete p.lang;return p;}
export async function generateMetadata({params,searchParams}){const p=await values(params,searchParams);const metadata=await adsMetadata({searchParams:Promise.resolve(p)});return {...metadata,robots:{index:false,follow:true}};}
export default async function SearchPage({params,searchParams}){return AdsPage({searchParams:Promise.resolve(await values(params,searchParams))});}
