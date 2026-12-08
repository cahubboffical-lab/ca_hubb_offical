"use client";
import CAHubbAppPromoV28 from "./CAHubbAppPromoV28";
import CustomLink from "@/components/Common/CustomLink";
import { FaFacebook, FaLinkedin, FaPinterest, FaWhatsapp } from "react-icons/fa";
import { FaInstagram, FaSquareXTwitter, FaTiktok } from "react-icons/fa6";
import { SlLocationPin } from "react-icons/sl";
import { RiMailSendFill } from "react-icons/ri";
import { BiPhoneCall } from "react-icons/bi";
import { t } from "@/utils";
import { quickLinks } from "@/utils/constants";
import { useSelector } from "react-redux";
import { settingsData } from "@/redux/reducer/settingSlice";
import googleDownload from "../../public/assets/Google Download.png";
import appleDownload from "../../public/assets/iOS Download.png";
import { usePathname } from "next/navigation";
import { CurrentLanguageData } from "@/redux/reducer/languageSlice";
import CustomImage from "../Common/CustomImage";
import Link from "next/link";

export default function Footer() {
  const CurrentLanguage = useSelector(CurrentLanguageData);
  const settings = useSelector(settingsData);
  const currentYear = new Date().getFullYear();
  const showGetInTouchSection =
    settings?.company_address ||
    settings?.company_email ||
    settings?.company_tel1 ||
    settings?.company_tel2;

  const showDownloadLinks =
    settings?.play_store_link && settings?.app_store_link;

  const marginTop = showDownloadLinks ? "mt-[150px]" : "mt-12";

  return (
    <footer className={`bg-[#0F172A] text-white ${marginTop}`}>
      <CAHubbAppPromoV28 settings={settings} />
      <div className="container py-12 relative">
        {false && showDownloadLinks && (
          <div className="relative bg-[#293850] top-[-140px] lg:top-[-125px] xl:top-[-150px] p-6 xl:p-12 rounded-md flex flex-col lg:flex-row items-center justify-between">
            <h2 className="text-3xl md:text-4xl xl:text-5xl text-center lg:text-left text-balance font-light mb-4 md:mb-0 w-full">
              {t("experienceTheMagic")} {settings?.company_name} {t("app")}
            </h2>
            <div className="flex flex-row lg:flex-row items-center">
              {settings?.app_store_link && (
                <Link href={settings?.play_store_link}>
                  <CustomImage
                    src={googleDownload}
                    alt="google"
                    className="storeIcons"
                    width={235}
                    height={85}
                  />
                </Link>
              )}
              {settings?.app_store_link && (
                <Link href={settings?.app_store_link}>
                  <CustomImage
                    src={appleDownload}
                    alt="apple"
                    className="storeIcons"
                    width={235}
                    height={85}
                  />
                </Link>
              )}
            </div>
          </div>
        )}

        <div
          className={`grid grid-1 sm:grid-cols-12 gap-12 ${
            showDownloadLinks && "mt-[-70px] lg:mt-[-64px] xl:mt-[-75px]"
          }`}
        >
          {/* Company Info */}
          <div className="space-y-6 sm:col-span-12 lg:col-span-3">
            <CustomLink href="/">
              <img
                src="/ca-hubb-design/logo-footer.png"
                alt="CA HUBB official logo"
                width="100"
                height="100"
                className="ca-footer-official-logo"
              />
            </CustomLink>
            <p className="text-gray-300 text-sm max-w-md">
              {settings?.footer_description}
            </p>
            <div className="flex items-center flex-wrap gap-6">
              {settings?.facebook_link && (
                <CustomLink
                  href={settings?.facebook_link}
                  target="_blank"
                  className="footerSocialLinks"
                  rel="noopener noreferrer"
                >
                  <FaFacebook size={22} />
                </CustomLink>
              )}

              {settings?.instagram_link && (
                <Link
                  href={settings?.instagram_link}
                  target="_blank"
                  className="footerSocialLinks"
                  rel="noopener noreferrer"
                >
                  <FaInstagram size={22} />
                </Link>
              )}

              {/* TikTok is shown only if the real URL is configured in CA HUBB settings. */}
              {/^https:\/\//i.test(settings?.tiktok_link || "") && (
                <a href={settings.tiktok_link} target="_blank" rel="noopener noreferrer" className="footerSocialLinks" aria-label="CA HUBB TikTok"><FaTiktok size={22} /></a>
              )}

              {settings?.x_link && (
                <Link
                  href={settings?.x_link}
                  target="_blank"
                  className="footerSocialLinks"
                  rel="noopener noreferrer"
                >
                  <FaSquareXTwitter size={22} />
                </Link>
              )}

              {settings?.linkedin_link && (
                <Link
                  href={settings?.linkedin_link}
                  target="_blank"
                  className="footerSocialLinks"
                  rel="noopener noreferrer"
                >
                  <FaLinkedin size={22} />
                </Link>
              )}

              {settings?.pinterest_link && (
                <Link
                  href={settings?.pinterest_link}
                  target="_blank"
                  className="footerSocialLinks"
                  rel="noopener noreferrer"
                >
                  <FaPinterest size={22} />
                </Link>
              )}
            </div>
          </div>

          <div className="sm:col-span-12 lg:hidden border-t-2 border-dashed border-gray-500 w-full"></div>

          {/* Quick Links */}
          <div className="ltr:lg:border-l-2 rtl:lg:border-r-2 lg:border-dashed lg:border-gray-500 ltr:lg:pl-6 rtl:lg:pr-6 sm:col-span-6 lg:col-span-3">
            <h3 className="text-xl font-semibold mb-6">{t("quickLinks")}</h3>
            <nav className="cah-v60-quick-links">
              {quickLinks.map((link) => (
                <CustomLink
                  key={link.id}
                  href={link.href}
                  className="cah-v58-footer-link block"
                >
                  <span>{t(link.labelKey)}</span>
                </CustomLink>
              ))}
            </nav>
          </div>

          {/* CA HUBB V35 FOOTER: 5 existing local pages */}
          <div className="cah-v35-explore sm:col-span-6 lg:col-span-3">
            <h3 className="text-xl font-semibold">Explore CA HUBB</h3>
            <nav aria-label="Explore CA HUBB">
              <CustomLink className="cah-v58-footer-link" href="/ads">Browse Listings</CustomLink>
              <CustomLink className="cah-v58-footer-link" href="/ad-listing">Post an Ad</CustomLink>
              <CustomLink className="cah-v58-footer-link" href="/services/car-inspection">Car Inspection</CustomLink>
              <CustomLink className="cah-v58-footer-link" href="/services/car-registration">Car Registration</CustomLink>
              <CustomLink className="cah-v58-footer-link" href="/news">Latest News</CustomLink>
              <CustomLink className="cah-v58-footer-link" href="/sitemap">Sitemap</CustomLink>
            </nav>
          </div>

          {/* Contact Information */}

          {showGetInTouchSection && (
            <div className="ltr:lg:border-l-2 rtl:lg:border-r-2 lg:border-dashed lg:border-gray-500 ltr:lg:pl-6 rtl:lg:pr-6 sm:col-span-6 lg:col-span-3">
              <h3 className="text-xl font-semibold mb-6">{t("getInTouch")}</h3>
              <div className="space-y-6">
                {settings?.company_address && (
                  <div className="flex items-center gap-3">
                    <div className="footerContactIcons">
                      <SlLocationPin size={22} />
                    </div>
                    <p className="footerLabel">{settings?.company_address}</p>
                  </div>
                )}

                {settings?.company_email && (
                  <div className="flex items-center gap-3">
                    <div className="footerContactIcons">
                      <RiMailSendFill size={22} />
                    </div>
                    <CustomLink
                      href={`mailto:${settings?.company_email}`}
                      className="footerLabel"
                    >
                      {settings?.company_email}
                    </CustomLink>
                  </div>
                )}

                {/* V60: one centered WhatsApp contact; do not duplicate admin telephone fields. */}
                <div className="flex items-center gap-3 cah-v60-whatsapp-contact">
                  <a
                    href="https://wa.me/923238408148"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footerContactIcons"
                    aria-label="Chat with CA HUBB on WhatsApp"
                  >
                    <FaWhatsapp size={22} />
                  </a>
                  <a
                    href="https://wa.me/923238408148"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footerLabel cah-v60-whatsapp-number"
                  >
                    03238408148
                  </a>
                </div>
                {/* CA HUBB V37 verified social profiles below the phone */}
                <div className="cah-v37-socials" aria-label="CA HUBB social media">
                  <a href="https://www.instagram.com/cahubbofficial?fqnt=YnRncTdtNGV5dmg2" target="_blank" rel="noopener noreferrer" aria-label="CA HUBB Instagram"><FaInstagram size={21} /></a>
                  <a href="https://www.facebook.com/share/1CXEDkjVtQ/" target="_blank" rel="noopener noreferrer" aria-label="CA HUBB Facebook"><FaFacebook size={21} /></a>
                  <a href="https://www.tiktok.com/@cahubboffical?is_from_webapp=1&sender_device=pc" target="_blank" rel="noopener noreferrer" aria-label="CA HUBB TikTok"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.27V2h-3.12v13.19a2.7 2.7 0 1 1-2.7-2.7c.3 0 .59.05.86.14V9.45c-.28-.04-.56-.07-.86-.07A5.82 5.82 0 1 0 15.82 15V8.92a7.9 7.9 0 0 0 4.62 1.49V7.29c-.29 0-.57-.2-.85-.6Z" /></svg></a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Copyright */}
      <div className="container">
        <div className="py-4 flex flex-wrap gap-3 justify-between items-center border-t-2 border-dashed border-gray-500">
          <p className="footerLabel">
            {t("copyright")} © {settings?.company_name} {currentYear}.{" "}
            {t("allRightsReserved")}
          </p>
          <div className="flex flex-wrap gap-4 whitespace-nowrap">
            <CustomLink href="/privacy-policy" className="footerLabel">
              {t("privacyPolicy")}
            </CustomLink>
            <CustomLink href="/terms-and-condition" className="footerLabel">
              {t("termsConditions")}
            </CustomLink>
            <CustomLink href="/refund-policy" className="footerLabel">
              {t("refundPolicy")}
            </CustomLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
