"use client";
import BreadCrumb from "@/components/BreadCrumb/BreadCrumb";
import { t } from "@/utils";
import { getBlogsApi } from "@/utils/api";
import { useEffect, useState } from "react";
import BlogCardSkeleton from "@/components/Skeletons/BlogCardSkeleton";
import BlogCard from "../LandingPage/BlogCard";
import Layout from "@/components/Layout/Layout";
import NoData from "@/components/EmptyStates/NoData";
import Tags from "./Tags";
import { useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import NewsPagination from "../Home/NewsPagination";
const SIZE=16;
async function readBlogsPage(page,tag){
  const get=async p=>{const res=await getBlogsApi.getBlogs({sort_by:"new-to-old",page:p,...(tag&&{tag})});const data=res?.data?.data;if(res?.data?.error===true||!Array.isArray(data?.data))throw Error("Could not load blogs.");return data;};
  const first=await get(1), per=Number(first.per_page)||first.data.length||SIZE, last=Math.max(1,Number(first.last_page)||1);
  const start=(page-1)*SIZE,a=Math.floor(start/per)+1,b=Math.min(last,Math.floor((start+SIZE-1)/per)+1),chunks=[];
  for(let p=a;p<=b;p++)chunks.push(p===1?first:await get(p));
  const tail=chunks.at(-1),total=first.total==null?(tail&&b===last?(last-1)*per+tail.data.length:last*per):Number(first.total);
  return {rows:chunks.flatMap(p=>p.data).slice(start%per,start%per+SIZE),lastPage:Math.max(1,Math.ceil(total/SIZE))};
}
export default function Blogs(){
  const tag=useSearchParams()?.get("tag"),langCode=useSelector(getCurrentLangCode);
  const filterKey=JSON.stringify([tag,langCode]);
  const [selection,setSelection]=useState({key:filterKey,page:1});
  const page=selection.key===filterKey?selection.page:1;
  const [blogs,setBlogs]=useState([]),[loading,setLoading]=useState(true),[lastPage,setLastPage]=useState(1),[error,setError]=useState(""),[retry,setRetry]=useState(0);
  useEffect(()=>{let active=true;setLoading(true);setError("");readBlogsPage(page,tag).then(result=>{if(active){setBlogs(result.rows);setLastPage(result.lastPage);if(page>result.lastPage)setSelection({key:filterKey,page:result.lastPage});}}).catch(()=>{if(active){setBlogs([]);setError("Could not load blogs. Please try again.");}}).finally(()=>{if(active)setLoading(false);});return()=>{active=false};},[page,filterKey,retry]);
  return <Layout><BreadCrumb title2={t("ourBlogs")}/><div className="container"><div className="flex flex-col mt-8 mb-10 gap-6"><h1 className="text-2xl font-medium">{t("ourBlogs")}</h1><Tags tag={tag} langCode={langCode}/>{error&&<p role="alert">{error} <button type="button" onClick={()=>setRetry(v=>v+1)}>Retry</button></p>}<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{loading?Array.from({length:8},(_,i)=><BlogCardSkeleton key={i}/>):blogs.length?blogs.map(blog=><BlogCard key={blog.id||blog.slug} blog={blog}/>):!error&&<div className="col-span-full"><NoData name={t("blog")}/></div>}</div><NewsPagination showSinglePage label="Blog pagination" page={page} lastPage={lastPage} loading={loading} onChange={p=>setSelection({key:filterKey,page:p})}/></div></div></Layout>;
}
// CAHUBB_NEWS_LAYOUT_V2
