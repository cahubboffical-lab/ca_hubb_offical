import FuelPrices from './FuelPrices';
import CAHubbToolsV30 from './CAHubbToolsV30';
import styles from './MotorsAutomotiveTools.module.css';
export default function MotorsAutomotiveTools(){return <section className={styles.section} aria-labelledby="motors-tools-title"><h2 id="motors-tools-title">Automotive Tools &amp; Resources</h2><p className={styles.description}>Essential tools for smarter vehicle buying, selling and ownership.</p><div className="ca-bento-after-hero"><div className={`ca-v19-fuel-tail ${styles.grid}`}><FuelPrices/><CAHubbToolsV30 motorsOnly/></div></div></section>}
