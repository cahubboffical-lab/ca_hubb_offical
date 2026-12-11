import Layout from '@/components/Layout/Layout';
import MarketplaceLanding from '@/components/PagesComponent/Home/MarketplaceLanding';
export const metadata = { title: 'CA HUBB Property', description: 'Explore property listings on CA HUBB.' };
export default function Page(){return <Layout><MarketplaceLanding mode="property"/></Layout>;}
