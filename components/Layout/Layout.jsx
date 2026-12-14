"use client";
import Header from "../Common/Header";
import Footer from "../Footer/Footer";
import { usePathname } from "next/navigation";
import PushNotificationLayout from "./PushNotificationLayout";
import Loading from "@/app/loading";
import UnderMaintenance from "../../public/assets/something_went_wrong.svg";
import { t } from "@/utils";
import { useClientLayoutLogic } from "./useClientLayoutLogic";
import CustomImage from "../Common/CustomImage";


export default function Layout({ children }) {
  const pathname = usePathname();
  const alignedPages = [
    "/about-us",
    "/contact-us",
    "/subscription",
    "/blogs",
    "/faqs",
    "/ads",
    "/ad-listing",
    "/services/car-inspection",
    "/services/car-registration",
    "/news",
    "/sitemap"
  ];
  const alignPage = alignedPages.includes(pathname);
  const { isLoading, isMaintenanceMode, isRedirectToLanding } =
    useClientLayoutLogic();

  if (isLoading) {
    return <Loading />;
  }

  if (isRedirectToLanding) {
    return null;
  }

  if (isMaintenanceMode) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-2">
        <CustomImage
          src={UnderMaintenance}
          alt="Maintenance Mode"
          height={255}
          width={255}
        />
        <p className="text-center max-w-[40%]">{t("underMaintenance")}</p>
      </div>
    );
  }

  return (
    <PushNotificationLayout>
      <div className={`ca-hubb-shell flex flex-col ${alignPage ? "cah-aligned-page" : "min-h-screen"}`}>
        <Header />
        <div className={alignPage ? "cah-aligned-content" : "flex-1"}>{children}</div>
        
        <Footer />
      </div>
    </PushNotificationLayout>
  );
}