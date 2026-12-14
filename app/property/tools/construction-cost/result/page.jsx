import Layout from '@/components/Layout/Layout';
import ConstructionCalculator from '@/components/PagesComponent/PropertyTools/ConstructionCalculator';
export const metadata = { title: 'Construction Cost Calculator | CA HUBB', description: 'Estimate your house construction budget in Pakistan.' };
export default function Page() { return <Layout><ConstructionCalculator resultPage /></Layout>; }
