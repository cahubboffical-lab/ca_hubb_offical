"use client";

const appScreens = [
  "https://play-lh.googleusercontent.com/RuORmLtNxo1Vm_fYPT-uTemcqsyont65Ds-Y_FfBcEQOsuqHCBc7wdUN0zqjeEmPgNT54izWA9yY_RmE7Q5tKw=w526-h296",
  "https://play-lh.googleusercontent.com/DgnMvmV7ETAEqOLy7DQLlJ6ipmY2hHln1yfeIeyzSlzmE83AKGR9RwYbSN1Oo13EuzGCd-HlK7_obkdyW1KPJw=w526-h296"
];
const officialPlay = "https://play.google.com/store/apps/details?id=com.cahubb.pakistan&hl=en";

function OfficialPhone({ screen, kind }) {
  return (
    <div className={`cah-v34-phone cah-v34-${kind}`} aria-hidden="true">
      <div className="cah-v34-phone-notch" />
      <img src={screen} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
    </div>
  );
}

export default function CAHubbAppPromoV28() {
  return (
    <section className="cah-v28-app-promo cah-v34-app-promo cah-v38-app-promo" aria-label="Download CA HUBB mobile app">
      <div className="cah-v28-app-container cah-v34-app-container cah-v38-grid">
        <div className="cah-v38-copy">
          <p className="cah-v28-app-eyebrow">THE CA HUBB APP</p>
          <h2>Get the CA HUBB App</h2>
          <p>Explore local listings, browse categories and connect with buyers and sellers on CA HUBB.</p>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0px" }}>
            <a className="cah-v38-google-badge" style={{ flex: "0 0 auto", width: "118px" }} href={officialPlay} target="_blank" rel="noopener noreferrer" aria-label="Get CA HUBB on Google Play">
            <img src="/assets/Google%20Download.png" alt="Get it on Google Play" width="118" height="52" loading="lazy" decoding="async" style={{ display: "block", width: "118px", height: "auto", maxHeight: "none" }} />
          </a>
            <a className="cah-v38-google-badge" style={{ flex: "0 0 auto", marginInlineStart: "-4px", width: "118px" }} href="https://apps.apple.com/us/app/ca-hubb/id6774878754" target="_blank" rel="noopener noreferrer" aria-label="Download CA HUBB on the App Store">
              <img src="/assets/iOS%20Download.png" alt="Download on the App Store" width="118" height="52" loading="lazy" decoding="async" style={{ display: "block", width: "118px", height: "auto", maxHeight: "none" }} />
            </a>
          </div>
        </div>

        <div className="cah-v38-visual" aria-label="CA HUBB app QR and previews">
          <div className="cah-v38-qr-block">
            <a href="https://www.google.com/search?q=CA+HUBB" target="_blank" rel="noopener noreferrer" aria-label="Search for CA HUBB on Google" className="cah-v38-qr-link">
              <img src="/assets/cahubb-google-search-qr-v9.png" width="132" height="132" loading="lazy" decoding="async" alt="Scan to search for CA HUBB on Google" />
            </a>
            <div className="cah-v38-qr-explain">
              <svg viewBox="0 0 110 54" width="96" height="46" fill="none" aria-hidden="true">
                <path d="M3 43 C35 4 75 4 100 30 M88 26 L101 31 L98 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Scan the QR<br />to find CA HUBB</span>
            </div>
          </div>

          <div className="cah-v38-phones">
            <OfficialPhone screen={appScreens[0]} kind="behind" />
            <OfficialPhone screen={appScreens[1]} kind="front" />
          </div>
        </div>
      </div>
    </section>
  );
}
