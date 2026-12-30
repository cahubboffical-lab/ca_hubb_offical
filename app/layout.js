import { Suspense as CaMetaBoundary } from "react";
import CaMetaNavigation from "@/components/Common/CaMetaNavigation";
import { Manrope } from "next/font/google";
import "./globals.css";
import CAHubbNewsBackV30 from "@/components/Common/CAHubbNewsBackV30";
import CAHubbSpotlightV32 from "@/components/Common/CAHubbSpotlightV32";
import CAHubbHelpDock from "@/components/Common/CAHubbHelpDock";
import { Providers } from "@/redux/store/providers";
import { Toaster } from "@/components/ui/sonner";
// import Script from "next/script";

const manrope = Manrope({
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
});

export const generateMetadata = () => {
  // SEO-only defaults: preserve any titles/descriptions configured in Hostinger.
  const title = process.env.NEXT_PUBLIC_META_TITLE ||
    "CA HUBB - Buy & Sell Cars, Mobiles, Property & More in Pakistan";
  const description = process.env.NEXT_PUBLIC_META_DESCRIPTION ||
    "Explore cars, mobiles, property, electronics, furniture and more on CA HUBB, Pakistan's online buy-and-sell marketplace.";
  const siteUrl = process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com";

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: process.env.NEXT_PUBLIC_META_kEYWORDS || undefined,
    openGraph: {
      type: "website",
      siteName: "CA HUBB",
      title,
      description,
      url: siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      web-version={process.env.NEXT_PUBLIC_WEB_VERSION}
      className="scroll-smooth"
    >
      <head>
        <script id="cah-meta-base" dangerouslySetInnerHTML={{__html:"(function bootstrap(){\n if(window.caPixel) return;\n let active=false, route='', seen=new Set();\n const pending=[];\n function track(name,params={},key){\n  try{\n   if(!active) return;\n   if(key && seen.has(key))return;\n   const bytes=crypto.getRandomValues(new Uint8Array(16));\n   const id=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');\n   window.fbq(['AdPosted','ShareAd','FilterApplied','OfferSent','ReceiptUploaded','ShortStayPosted','BookingRequested','BookingConfirmed','ReviewSubmitted'].includes(name)?'trackCustom':'track',name,params,{eventID:id});\n   if(key)seen.add(key);\n   const detail={event_name:name,event_id:id,event_time:Math.floor(Date.now()/1000),custom_data:params};\n   window.dispatchEvent(new CustomEvent('cahubb:meta',{detail}));\n   if(['localhost','127.0.0.1'].includes(location.hostname))console.info('[CA HUBB Pixel]',name,id);\n   return id;\n  }catch(e){console.warn('Pixel event unavailable')}\n }\n function page(){\n  const here=location.pathname+location.search;\n  if(route===here)return;\n  route=here;seen.clear();pending.length=0;\n  track('PageView',{},'page');\n }\n let choice='';\n try{choice=localStorage.getItem('ca-meta-consent-v1')||''}catch{}\n if(navigator.globalPrivacyControl)choice='no';\n function consent(yes){\n  try{\n   choice=yes&&!navigator.globalPrivacyControl?'yes':'no';\n   try{localStorage.setItem('ca-meta-consent-v1',choice)}catch{}\n   if(choice!=='yes'){active=false;pending.length=0;window.fbq?.('consent','revoke');return}\n   if(active)return;\n   if(!window.fbq){\n    const q=window.fbq=function(){q.callMethod?q.callMethod.apply(q,arguments):q.queue.push(arguments)};\n    window._fbq=q;q.push=q;q.loaded=true;q.version='2.0';q.queue=[];\n    const script=document.createElement('script');script.async=true;\n    script.src='https://connect.facebook.net/en_US/fbevents.js';\n    document.head.appendChild(script);\n   }\n   const id='1187327720675425';\n   window.fbq('consent','grant');\n   if(!window.caPixel.initialized){\n    window.fbq('set','autoConfig',false,id);\n    window.fbq('init',id);\n    window.caPixel.initialized=true;\n   }\n   active=true;page();track('PageView',{},'page');\n   for(const args of pending.splice(0))track(...args);\n  }catch(e){console.warn('Meta Pixel could not start')}\n }\n window.caPixel={page,consent,get choice(){return choice},send(...args){\n  page();\n  if(!choice && ['ViewContent','Search'].includes(args[0])){pending.push(args);return}\n  return track(...args)\n }};\n if(choice==='yes')consent(true);\n})();"}} />
        {/* <Script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-xxxxxxxxxxxx"
          crossOrigin="anonymous" strategy="afterInteractive" /> */}
      </head>
      <body className={`${manrope.className} !pointer-events-auto`}>
        <Providers>
          <CaMetaBoundary fallback={null}><CaMetaNavigation /></CaMetaBoundary>
          {children}
          <Toaster position="top-center" />
          <CAHubbNewsBackV30 />
          <CAHubbSpotlightV32 />
          <CAHubbHelpDock />
        </Providers>
        {/* <div id="recaptcha-container"></div> */}
      </body>
    </html>
  );
}
