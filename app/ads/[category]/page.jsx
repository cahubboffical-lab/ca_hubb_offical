import AdsPage, {generateMetadata as adsMetadata} from '../page';
export const dynamic = 'force-dynamic';
async function categorySearch(params, searchParams){return {...await searchParams, category:(await params).category};}
export async function generateMetadata({params,searchParams}){return adsMetadata({searchParams:categorySearch(params,searchParams)});}
export default async function CategoryPage({params,searchParams}){return AdsPage({searchParams:categorySearch(params,searchParams)});}
