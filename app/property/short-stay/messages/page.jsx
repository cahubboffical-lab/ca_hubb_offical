import ShortStayMessagesClient from "@/components/PagesComponent/ShortStay/core/ShortStayMessagesClient";
export const metadata={title:"Short Stay Messages | CA HUBB",robots:{index:false,follow:false}};
export default async function Page({searchParams}){
 const q=await searchParams;
 const value=x=>typeof x==="string"?x:"";
 return <ShortStayMessagesClient stayId={value(q?.stay)} guestId={value(q?.guest)} reference={value(q?.booking)}/>;
}
