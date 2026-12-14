"use client";

const appScreens = [
  "https://play-lh.googleusercontent.com/RuORmLtNxo1Vm_fYPT-uTemcqsyont65Ds-Y_FfBcEQOsuqHCBc7wdUN0zqjeEmPgNT54izWA9yY_RmE7Q5tKw=w526-h296",
  "https://play-lh.googleusercontent.com/DgnMvmV7ETAEqOLy7DQLlJ6ipmY2hHln1yfeIeyzSlzmE83AKGR9RwYbSN1Oo13EuzGCd-HlK7_obkdyW1KPJw=w526-h296"
];
const officialPlay = "https://play.google.com/store/apps/details?id=com.cahubb.pakistan&hl=en";

function OfficialPhone({ screen, kind }) {
  return (
    <div className={`cah-app26-phone cah-app26-${kind}`} aria-hidden="true">
      <div className="cah-app26-phone-notch" />
      <img src={screen} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
    </div>
  );
}

export default function CAHubbAppPromoV28() {
  return (
    <section className="cah-app26-section" aria-label="Download CA HUBB mobile app">
      <div className="cah-app26-container">
        <div className="cah-app26-copy">
          <p className="cah-app26-eyebrow">THE CA HUBB APP</p>
          <h2>Get the CA HUBB App</h2>
          <p>Explore local listings, browse categories and connect with buyers and sellers on CA HUBB.</p>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0px" }}>
            <a className="cah-app26-badge" style={{ flex: "0 0 auto", width: "118px" }} href={officialPlay} target="_blank" rel="noopener noreferrer" aria-label="Get CA HUBB on Google Play">
            <img src="/assets/Google%20Download.png" alt="Get it on Google Play" width="118" height="52" loading="lazy" decoding="async" style={{ display: "block", width: "118px", height: "auto", maxHeight: "none" }} />
          </a>
            <a className="cah-app26-badge" style={{ flex: "0 0 auto", marginInlineStart: "-4px", width: "118px" }} href="https://apps.apple.com/us/app/ca-hubb/id6774878754" target="_blank" rel="noopener noreferrer" aria-label="Download CA HUBB on the App Store">
              <img src="/assets/iOS%20Download.png" alt="Download on the App Store" width="118" height="52" loading="lazy" decoding="async" style={{ display: "block", width: "118px", height: "auto", maxHeight: "none" }} />
            </a>
          </div>
        </div>

        <div className="cah-app26-visual" aria-label="CA HUBB app QR and previews">
          <div className="cah-app26-qr-block">
            <div className="cah-app26-qr">
              <img src="/assets/cahubb-google-search-qr-v9.png" width="132" height="132" loading="lazy" decoding="async" alt="Scan to download CA HUBB from your app store" />
            </div>
            <div className="cah-app26-scan">
              <svg viewBox="0 0 110 54" width="96" height="46" fill="none" aria-hidden="true">
                <path d="M3 43 C35 4 75 4 100 30 M88 26 L101 31 L98 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Scan the QR<br />to download CA HUBB</span>
            </div>
          </div>

          <div className="cah-app26-phones">
            <OfficialPhone screen={appScreens[0]} kind="behind" />
            <OfficialPhone screen={appScreens[1]} kind="front" />
          </div>
        </div>
      </div>
    <style jsx global>{`
.cah-app26-section {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    width: 100%;
    padding: 36px 0;
    color: #0B1E34;
    background: linear-gradient(
        120deg, #ffffff 48%, #f2f5f9 100%
    );
}

.cah-app26-container {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    max-width: 1310px;
    padding: 0 16px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0,1fr) minmax(0,1fr);
    align-items: center;
    gap: 32px;
}

.cah-app26-copy {
    min-width: 0;
}

.cah-app26-copy .cah-app26-eyebrow {
    color: #ECAE40;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 1px;
    margin: 0 0 16px;
}

.cah-app26-eyebrow::after {
    content: "";
    display: block;
    width: 48px;
    height: 3px;
    margin-top: 9px;
    border-radius: 2px;
    background: #ECAE40;
}

.cah-app26-copy h2 {
    font-size: clamp(26px, 2.6vw, 38px);
    line-height: 1.2;
    font-weight: 750;
    letter-spacing: -.7px;
    color: #0B1E34;
    margin: 0 0 12px;
}

.cah-app26-copy > p:not(.cah-app26-eyebrow) {
    font-size: 16px;
    line-height: 1.65;
    color: #354B61;
    max-width: 520px;
    margin: 0 0 14px;
}

.cah-app26-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 155px !important;
    margin: 0 10px 0 0 !important;
    transition: transform .2s ease;
}

.cah-app26-badge img {
    width: 155px !important;
    height: auto !important;
    object-fit: contain;
}

.cah-app26-badge:hover {
    transform: translateY(-2px);
}

.cah-app26-visual {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    min-width: 0;
}

.cah-app26-qr-block {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-shrink: 0;
}

.cah-app26-qr {
    background: #ffffff;
    width: 130px;
    height: 130px;
    padding: 5px;
    flex-shrink: 0;
}

.cah-app26-qr img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.cah-app26-scan {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.5;
    color: #0B1E34;
    white-space: nowrap;
}

.cah-app26-scan svg {
    display: block;
    color: #ECAE40;
    transform: scaleX(-1);
    width: 80px;
    height: 38px;
}

.cah-app26-phones {
    position: relative;
    isolation: isolate;
    width: 260px;
    height: 254px;
    flex: 0 0 260px;
}

.cah-app26-phones::before {
    content: "";
    position: absolute;
    z-index: -1;
    width: 205px;
    height: 210px;
    top: 18px;
    right: 0;
    border-radius: 40px;
    background: linear-gradient(
        150deg,
        #f8f1e3,
        #ecae4080
    );
    transform: rotate(24deg);
}

.cah-app26-phone {
    position: absolute;
    width: 120px;
    height: 238px;
    overflow: hidden;
    border: 5px solid #0B1E34;
    border-radius: 22px;
    background: #ffffff;
    box-shadow: 0 12px 22px #0b1e3430;
}

.cah-app26-phone img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
}

.cah-app26-notch {
    position: absolute;
    top: 3px;
    left: 50%;
    transform: translateX(-50%);
    width: 38px;
    height: 6px;
    background: #0B1E34;
    border-radius: 0 0 6px 6px;
    z-index: 3;
}

.cah-app26-behind {
    left: 10px;
    top: 12px;
    transform: rotate(-9deg);
    z-index: 1;
}

.cah-app26-front {
    right: 12px;
    top: 0;
    transform: rotate(7deg);
    z-index: 2;
}

@media (max-width: 1150px) {
    .cah-app26-container {
        grid-template-columns: 1fr;
        gap: 24px;
    }

    .cah-app26-visual {
        justify-content: center;
        gap: 40px;
    }
}

@media (max-width: 600px) {
    .cah-app26-section {
        padding: 26px 0;
    }

    .cah-app26-container {
        padding: 0 20px;
    }

    .cah-app26-copy h2 {
        font-size: 27px;
    }

    .cah-app26-copy > p:not(.cah-app26-eyebrow) {
        font-size: 14px;
    }

    .cah-app26-visual {
        flex-direction: column;
        gap: 20px;
    }

    .cah-app26-badge,
    .cah-app26-badge img {
        width: 128px !important;
    }

    .cah-app26-qr {
        width: 116px;
        height: 116px;
    }
}


/* CA HUBB APP FINAL VISUAL FIX */
.cah-app26-section {
    background: #FFFFFF !important;
    box-shadow: none !important;
}

.cah-app26-visual {
    background: transparent !important;
    box-shadow: none !important;
}

.cah-app26-phones::before {
    background: #0B1E34 !important;
    box-shadow: none !important;
}

.cah-app26-phones,
.cah-app26-phone {
    box-shadow: none !important;
    filter: none !important;
}

.cah-app26-copy > p:not(.cah-app26-eyebrow) {
    max-width: 540px !important;
    font-size: 16px !important;
    line-height: 1.7 !important;
    text-wrap: balance;
    text-align: left;
}

@media (max-width: 600px) {
    .cah-app26-copy > p:not(.cah-app26-eyebrow) {
        max-width: 100% !important;
        font-size: 14px !important;
    }
}

/* CA HUBB APP SPACING REFINEMENT */

.cah-app26-visual {
    justify-content: center !important;
    gap: 14px !important;
}

.cah-app26-phones {
    transform: translateX(-3%);
}

.cah-app26-phones::before {
    background: rgba(11, 30, 52, 0.09) !important;
    box-shadow: none !important;
}

.cah-app26-section {
    padding-top: 26px !important;
    padding-bottom: 26px !important;
    background: #FFFFFF !important;
}

@media (max-width: 600px) {
    .cah-app26-phones {
        transform: none;
    }

    .cah-app26-visual {
        gap: 12px !important;
    }
}

/* CA HUBB APP NAVY COLOR FIX */

.cah-app26-section .cah-app26-eyebrow {
    color: #0B1E34 !important;
}

.cah-app26-section .cah-app26-eyebrow::after {
    background: #0B1E34 !important;
}

.cah-app26-section .cah-app26-scan svg {
    color: #0B1E34 !important;
}

.cah-app26-section .cah-app26-scan svg path {
    stroke: #0B1E34 !important;
}
`}</style>
</section>
  );
}
