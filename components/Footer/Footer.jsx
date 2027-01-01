"use client";
import CAHubbAppPromoV28 from "./CAHubbAppPromoV28";
import CustomLink from "@/components/Common/CustomLink";
import { useSelector } from "react-redux";
import { settingsData } from "@/redux/reducer/settingSlice";
import { CurrentLanguageData } from "@/redux/reducer/languageSlice";
import { quickLinks } from "@/utils/constants";
import { t } from "@/utils";
import { Info, Mail, Layers, BookOpen, CircleHelp, Search, SquarePlus, Car, Contact, Newspaper, Network, MapPin } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const quickIcons = { aboutUs: Info, contactUs: Mail, subscription: Layers, ourBlog: BookOpen, faqs: CircleHelp };
const explore = [
  ["Browse Listings", "/ads", Search],
  ["Post an Ad", "/ad-listing", SquarePlus],
  ["Short Stay", "/property/short-stay", MapPin],
  ["Car Inspection", "/services/car-inspection", Car],
  ["Car Registration", "/services/car-registration", Contact],
  ["Sitemap", "/sitemap", Network]
];
const socials = [
  ["Instagram", "https://www.instagram.com/cahubbofficial?fqnt=YnRncTdtNGV5dmg2", "instagram"],
  ["Facebook", "https://www.facebook.com/share/1CXEDkjVtQ/", "facebook"],
  ["TikTok", "https://www.tiktok.com/@cahubboffical?is_from_webapp=1&sender_device=pc", "tiktok"]
];
export default function Footer() {
  useSelector(CurrentLanguageData);
  const settings = useSelector(settingsData);
  return (
    <div className="cah-footer-wrapper">
  <CAHubbAppPromoV28 settings={settings} />
  <footer className="cah-premium-footer">
      <div className="cah-pf-main">
        <div className="cah-pf-grid">
          <div className="cah-pf-brand">
            <CustomLink href="/"><img src="/ca-hubb-design/logo-footer.png" alt="CA HUBB" width="100" height="100" /></CustomLink>
            <p>{settings?.footer_description}</p>
          </div>
          <div className="cah-pf-column">
            <h3>{t("quickLinks")}</h3>
            <nav aria-label="Quick Links">{quickLinks.map(link => { const Icon = quickIcons[link.labelKey]; return <div key={link.id} style={{display:"contents"}}><CustomLink href={link.href}>{Icon && <Icon aria-hidden="true" size={17}/>}<span>{t(link.labelKey)}</span></CustomLink>{link.labelKey === "contactUs" && <CustomLink href="/news"><Newspaper aria-hidden="true" size={17}/><span>Latest News</span></CustomLink>}</div>; })}</nav>
          </div>
          <div className="cah-pf-column">
            <h3>Explore CA HUBB</h3>
            <nav aria-label="Explore CA HUBB">{explore.map(([label, href, Icon]) => <CustomLink key={href} href={href}><Icon aria-hidden="true" size={17}/><span>{label}</span></CustomLink>)}</nav>
          </div>
          <div className="cah-pf-column">
            <h3>{t("getInTouch")}</h3>
            <div className="cah-pf-contact">
              {settings?.company_address && <div><MapPin size={19} aria-hidden="true"/><span>{settings.company_address}</span></div>}
              {settings?.company_email && <a href={`mailto:${settings.company_email}`}><Mail size={19} aria-hidden="true"/><span>{settings.company_email}</span></a>}
              <a onClick={()=>window.caPixel?.send("Contact",{channel:"whatsapp"})} href="https://wa.me/923238408148" target="_blank" rel="noopener noreferrer"><FaWhatsapp size={20} aria-hidden="true"/><span>+92 323 8408148</span></a>
            </div>
            <div className="cah-pf-socials">{socials.map(([label, href, asset]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`CA HUBB ${label}`}><img src={`/ca-hubb-design/footer-social/${asset}.svg`} width="32" height="32" alt=""/></a>)}</div>
          </div>
          
        </div>
      </div>
      <div className="cah-pf-bottom"><div className="cah-pf-bottom-inner"><p>{t("copyright")} © {settings?.company_name || "CA HUBB"} {new Date().getFullYear()}. {t("allRightsReserved")}</p>
        <nav className="cah-pf-policies" aria-label="Legal policies">
          <CustomLink href="/privacy-policy">{t("privacyPolicy")}</CustomLink>
          <CustomLink href="/terms-and-condition">{t("termsConditions")}</CustomLink>
          <CustomLink href="/refund-policy">{t("refundPolicy")}</CustomLink>
        </nav>
        </div></div>
      <style jsx global>{`
        .cah-premium-footer{margin-top:32px;background:#0B1E34;color:#fff;position:relative;overflow:hidden;font-family:inherit}
        .cah-pf-main{background:linear-gradient(180deg,#061b2e 0%,#0b2945 100%);position:relative;padding:30px 0 66px;isolation:isolate}
        .cah-pf-main:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at -6% -35%,rgba(236,174,64,.45),transparent 35%)}
        .cah-pf-main:after{content:"";position:absolute;inset:auto 0 0;height:75px;z-index:-1;pointer-events:none;background:linear-gradient(180deg,#0b2945 0%,transparent 45%),url('/ca-hubb-design/footer-skyline-premium.webp') center bottom/100% 100% no-repeat}
        .cah-pf-grid,.cah-pf-bottom-inner{width:min(1440px,92%);margin:auto;display:grid;grid-template-columns:1.25fr .9fr 1.12fr 1.18fr 1.2fr;gap:0}
        .cah-pf-grid>div{min-width:0;padding:0 18px}.cah-pf-grid>div:first-child{padding-inline-start:0}.cah-pf-grid>div:last-child{padding-inline-end:0}.cah-pf-column{border-inline-start:1px solid rgba(255,255,255,.23)}
        .cah-pf-brand img{display:block;width:82px;height:auto;max-height:88px;object-fit:contain;margin-bottom:10px}.cah-pf-grid p{font-size:13px;line-height:1.55;color:#d5dfea;margin:0;overflow-wrap:anywhere}
        .cah-pf-column h3{font-size:17px;font-weight:600;color:#fff;margin:0 0 13px;line-height:1.25}.cah-pf-column h3:after{content:"";display:block;width:32px;height:3px;border-radius:3px;background:#ECAE40;margin-top:8px}
        .cah-pf-column nav,.cah-pf-contact{display:flex;flex-direction:column;gap:10px}.cah-pf-column nav a,.cah-pf-contact a,.cah-pf-contact>div{display:flex;align-items:center;gap:9px;font-size:13px;line-height:1.4;color:#e0e7ef;text-decoration:none;overflow-wrap:anywhere}.cah-pf-column svg{flex-shrink:0}.cah-pf-contact svg{color:white}.cah-pf-contact span{min-width:0}.cah-pf-socials{display:flex;align-items:center;gap:12px;margin-top:16px}.cah-pf-socials img{display:block;width:30px;height:30px;object-fit:contain}.cah-pf-socials a[aria-label="CA HUBB TikTok"] img{transform:scale(1.12)}.cah-pf-stores{display:flex;flex-direction:column;align-items:flex-start;gap:5px;margin-top:10px}.cah-pf-stores img{display:block;width:143px;max-width:100%;height:auto}.cah-premium-footer a:hover{color:#ECAE40}.cah-premium-footer :is(a,button):focus-visible{outline:2px solid #ECAE40;outline-offset:4px}
        .cah-pf-bottom{border-top:1px solid rgba(255,255,255,.23);background:#061b2e}.cah-pf-bottom-inner{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 0}.cah-pf-bottom p{margin:0;color:#e0e7ef;font-size:13px}
        @media(max-width:1100px){.cah-pf-grid{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:25px}.cah-pf-grid>div:nth-child(4){border-inline-start:0;padding-inline-start:0}}
        @media(max-width:650px){.cah-pf-main{padding:22px 0 55px}.cah-pf-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}.cah-pf-grid>div{padding:0;border:0}.cah-pf-brand,.cah-pf-app{grid-column:1/-1}.cah-pf-stores{flex-direction:row;flex-wrap:wrap}.cah-pf-main:after{height:55px}.cah-pf-column h3{font-size:16px}.cah-pf-bottom p{font-size:12px}}
      
        /* Footer alignment correction */
        .cah-footer-wrapper {
          width: 100%;
          margin-top: 24px;
        }

        .cah-footer-wrapper .cah-premium-footer {
          margin-top: 0 !important;
          width: 100%;
        }

        .cah-footer-wrapper .cah-pf-grid,
        .cah-footer-wrapper .cah-pf-bottom-inner {
          box-sizing: border-box;
          width: 100%;
          max-width: 1310px;
          margin-inline: auto;
          padding-inline: 16px;
        }

        .cah-footer-wrapper .cah-pf-grid {
          grid-template-columns:
            minmax(0,1.25fr)
            minmax(0,1fr)
            minmax(0,1fr)
            minmax(0,1fr);
          align-items: start;
        }

        .cah-footer-wrapper .cah-pf-grid > div {
          padding-inline: 24px;
        }

        .cah-footer-wrapper .cah-pf-grid > div:first-child {
          padding-inline-start: 0;
        }

        .cah-footer-wrapper .cah-pf-grid > div:last-child {
          padding-inline-end: 0;
        }

        .cah-footer-wrapper .cah-v28-app-promo {
          box-sizing: border-box;
          background: #ffffff;
          margin: 0;
          padding: 28px 16px;
        }

        .cah-footer-wrapper .cah-v38-grid {
          width: 100% !important;
          max-width: 1278px !important;
          margin-inline: auto !important;
          box-sizing: border-box;
        }

        @media (max-width: 1023px) {
          .cah-footer-wrapper .cah-pf-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: 24px;
          }

          .cah-footer-wrapper .cah-pf-grid > div {
            padding: 0;
            border: 0;
          }
        }

        @media (max-width: 650px) {
          .cah-footer-wrapper .cah-pf-brand {
            grid-column: 1/-1;
          }

          .cah-footer-wrapper .cah-v28-app-promo {
            padding: 20px 16px;
          }
        }

/* CA HUBB FOOTER FINAL ALIGNMENT */

.cah-premium-footer .cah-pf-grid {
    align-items: stretch !important;
}

.cah-premium-footer .cah-pf-column {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
    text-align: left;
    min-width: 0;
}

.cah-premium-footer .cah-pf-column h3,
.cah-premium-footer .cah-pf-column h4 {
    margin-top: 0 !important;
    margin-bottom: 12px !important;
    line-height: 24px !important;
}

.cah-premium-footer .cah-pf-column ul {
    display: flex;
    flex-direction: column;
    gap: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    list-style: none;
}

.cah-premium-footer .cah-pf-column li {
    margin: 0 !important;
    padding: 0 !important;
}

.cah-premium-footer .cah-pf-column li a {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    min-height: 30px;
    font-size: 14px;
    line-height: 20px;
    padding: 4px 0 !important;
    margin: 0 !important;
}

.cah-premium-footer .cah-pf-column li a svg {
    width: 16px !important;
    height: 16px !important;
    flex: 0 0 16px;
    margin: 0 !important;
}

@media (max-width: 1023px) {
    .cah-premium-footer .cah-pf-column {
        border: none !important;
    }
}

/* CAHUBB MOBILE FIX 20261217 */

@media (max-width: 650px) {

    .cah-footer-wrapper .cah-pf-grid > div:last-child {
        grid-column: 1 / -1;
    }

    .cah-premium-footer .cah-pf-contact {
        width: 100%;
    }

    .cah-premium-footer .cah-pf-contact a[href^="mailto:"] {
        display: flex !important;
        align-items: center !important;
        gap: 9px !important;
        width: fit-content;
        max-width: 100%;
    }

    .cah-premium-footer .cah-pf-contact a[href^="mailto:"] span {
        white-space: nowrap !important;
        overflow-wrap: normal !important;
        word-break: normal !important;
        font-size: 13px !important;
    }

    .cah-premium-footer .cah-pf-contact a[href^="mailto:"] svg {
        flex-shrink: 0 !important;
    }
}


/* CAHUBB_FOOTER_POLICIES_V1 */
.cah-premium-footer .cah-pf-policies{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px 0;margin-inline-start:auto;min-width:0}
.cah-premium-footer .cah-pf-policies a{display:inline-block;color:#e0e7ef;font-size:13px;line-height:1.5;text-decoration:none;padding:2px 12px;transition:color .18s ease}
.cah-premium-footer .cah-pf-policies a+a{border-inline-start:1px solid rgba(236,174,64,.7)}
.cah-premium-footer .cah-pf-policies a:hover,.cah-premium-footer .cah-pf-policies a:focus-visible{color:#ECAE40}
@media(max-width:900px){.cah-premium-footer .cah-pf-bottom-inner{display:grid;grid-template-columns:minmax(0,1fr);gap:8px 12px}.cah-premium-footer .cah-pf-bottom-inner>p{text-align:center;grid-column:1;grid-row:1}.cah-premium-footer .cah-pf-policies{grid-column:1/-1;grid-row:2;justify-content:center;margin-inline-start:0}.cah-premium-footer .cah-pf-policies a{font-size:12px;padding-inline:8px}}
@media(max-width:350px){.cah-premium-footer .cah-pf-policies a+a{border:0}}
@media(prefers-reduced-motion:reduce){.cah-premium-footer .cah-pf-policies a{transition:none}}


/* CAHUBB_FLOATING_BACK_TO_TOP_V1 */
.cah-premium-footer .cah-pf-bottom-inner{box-sizing:border-box;min-height:59px}
@media(max-width:900px){.cah-premium-footer .cah-pf-bottom-inner{justify-content:center}.cah-premium-footer .cah-pf-bottom-inner>p{text-align:center}}

/* CAHUBB_FLOATING_ARROW_ORIGINAL_POSITION_V2 */
.cah-footer-wrapper .cah-premium-footer .cah-pf-bottom-inner{padding-right:68px;min-height:59px}
`}</style>
    </footer></div>
  );
}
