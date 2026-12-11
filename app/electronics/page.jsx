import Layout from '@/components/Layout/Layout';
import MarketplaceLanding from '@/components/PagesComponent/Home/MarketplaceLanding';

export const metadata = {
  title: 'CA HUBB Electronics',
  description: 'Explore electronics listings on CA HUBB.'
};

export default function Page() {
  return <Layout><MarketplaceLanding mode="electronics" /></Layout>;
}
