import Layout from '@/components/Layout/Layout';
import Home from '@/components/PagesComponent/Home/ElectronicsLegacyHome';

export const metadata = {
  title: 'CA HUBB Electronics',
  description: 'Explore electronics listings on CA HUBB.'
};

export default function Page() {
  return <Layout><Home heroMode="electronics" /></Layout>;
}
