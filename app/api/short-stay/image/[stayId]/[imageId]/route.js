import { serveStayImage } from "@/lib/short-stay-image.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(_request,{params}){
 return serveStayImage(await params);
}
