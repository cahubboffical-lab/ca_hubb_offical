export const dynamic = "force-dynamic";

import Layout from '@/components/Layout/Layout';
import HomeLoanCalculator from '@/components/PagesComponent/PropertyTools/HomeLoanCalculator';
export const metadata={title:'Home Loan Calculator | CA HUBB',description:'Estimate monthly home financing repayments in Pakistan.'};
export default function Page(){return <Layout><HomeLoanCalculator resultPage /></Layout>;}
