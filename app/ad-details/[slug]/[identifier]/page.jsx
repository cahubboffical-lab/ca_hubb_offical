import ProductDetailPage, { generateMetadata as originalMetadata } from '../page';
export async function generateMetadata({params,searchParams}) {
 const {identifier}=await params;
 return originalMetadata({params:Promise.resolve({slug:identifier}),searchParams});
}
export default async function SeoProductPage({params,searchParams}) {
 const {slug,identifier}=await params;
 return ProductDetailPage({params:Promise.resolve({slug:identifier}),searchParams,seoRequestedPath:'/ad-details/'+encodeURIComponent(slug)+'/'+encodeURIComponent(identifier)});
}
