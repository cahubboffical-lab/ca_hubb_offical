import Layout from '@/components/Layout/Layout';
import AreaGuide from '@/components/PagesComponent/PropertyTools/AreaGuide';
export const metadata={title:'Area Guide | CA HUBB',description:'Explore neighborhoods and property listings.'};
export default async function Page({params}){const p=await params;return <Layout><AreaGuide citySlug={p.city} areaId={p.area}/></Layout>;}
