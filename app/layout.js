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
        {/* <Script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-xxxxxxxxxxxx"
          crossOrigin="anonymous" strategy="afterInteractive" /> */}
      </head>
      <body className={`${manrope.className} !pointer-events-auto`}>
        <Providers>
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
