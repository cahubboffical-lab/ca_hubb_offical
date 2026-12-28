import {redirect} from "next/navigation";
import {chatHref,stayChatParams} from "@/components/PagesComponent/ShortStay/core/laravelStayChat.mjs";
export const metadata={title:"Short Stay Messages | CA HUBB",robots:{index:false,follow:false}};
export default async function Page({searchParams}){
 const q=await searchParams;
 redirect(chatHref(stayChatParams(q)));
}
