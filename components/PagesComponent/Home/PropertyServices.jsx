import Link from 'next/link';
import styles from './PropertyServices.module.css';

const navy = '#102d49';
const gold = '#ECAE40';
const green = '#80ad4e';

// Small, decorative vector artwork; no external images or dependencies.
function ServiceIcon({ name, featured = false }) {
  const ink = featured ? '#ffffff' : navy;
  const art = {
    stay: <><path d="M9 35V19M9 34h46v15M9 42h46M9 42v7" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none"/><rect x="14" y="26" width="15" height="9" rx="4" fill={gold}/><rect x="31" y="26" width="21" height="9" rx="4" fill="#f7dca0"/><path d="m21 14 7-6 7 6v8H21z" fill="none" stroke={ink} strokeWidth="2.5" strokeLinejoin="round"/><circle cx="48" cy="12" r="6" fill="none" stroke={gold} strokeWidth="3.5"/><path d="M42 12h-5" stroke={gold} strokeWidth="3" strokeLinecap="round"/></>,
    cost: <><rect x="7" y="6" width="29" height="49" rx="5" fill={navy}/><rect x="12" y="12" width="19" height="11" rx="2" fill="#fff"/>{[0,1,2].map(r=>[0,1].map(c=><rect key={`${r}-${c}`} x={12+c*10} y={28+r*8} width="8" height="6" rx="1.4" fill={gold}/>))}<path d="M41 28a10 10 0 0 1 20 0v3H39v-3z" fill={gold}/><path d="M38 35h23v7H38zm0 10h10v7H38zm13 0h10v7H51z" fill="#d98a48"/></>,
    loan: <><path d="m7 25 22-18 22 18z" fill={gold}/><path d="M13 24h32v24H13z" fill={navy}/><rect x="24" y="33" width="10" height="15" rx="1" fill={gold}/><rect x="7" y="45" width="47" height="10" rx="3" fill={green}/><circle cx="29" cy="50" r="3" fill="#fff"/></>,
    area: <><path d="m6 17 17-6 18 6 17-6v37l-17 6-18-6-17 6z" fill="#fff" stroke={navy} strokeWidth="2.5" strokeLinejoin="round"/><path d="M23 12v36m18-31v36" stroke={navy} strokeWidth="1.5"/><path d="m11 39 14-9 15 10 13-8" stroke={gold} strokeWidth="2.5" strokeDasharray="4 4" fill="none"/><path d="M42 5a10 10 0 0 0-10 10c0 7 10 17 10 17s10-10 10-17A10 10 0 0 0 42 5z" fill={gold}/><circle cx="42" cy="15" r="4" fill="#fff"/></>,
    plot: <><path d="m7 38 27-13 24 12-26 16z" fill={green}/><path d="m7 38 25 15v5L7 44zm25 15 26-16v6L32 58z" fill="#648c3d"/><path d="M8 30v11m24 11v6m25-27v11" stroke={navy} strokeWidth="3" strokeLinecap="round"/><circle cx="43" cy="17" r="12" stroke={gold} strokeWidth="4" fill="none"/><path d="m51 26 10 10" stroke={gold} strokeWidth="4" strokeLinecap="round"/></>,
    trends: <><rect x="10" y="39" width="10" height="16" rx="2" fill={navy}/><rect x="25" y="29" width="10" height="26" rx="2" fill={navy}/><rect x="40" y="18" width="10" height="37" rx="2" fill={navy}/><path d="M9 31Q32 28 53 7m-12 0h12v12" stroke={gold} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>,
    search: <><rect x="9" y="6" width="36" height="49" rx="6" fill="#fff" stroke={navy} strokeWidth="3"/>{[0,1,2].map(i=><g key={i}><circle cx="18" cy={18+i*10} r="2" fill={navy}/><path d={`M24 ${18+i*10}h12`} stroke={navy} strokeWidth="2.5" strokeLinecap="round"/></g>)}<circle cx="43" cy="43" r="12" fill="#fff" stroke={gold} strokeWidth="4"/><path d="m51 51 9 9" stroke={gold} strokeWidth="4" strokeLinecap="round"/></>,
  };
  return <svg className={styles.icon} viewBox="0 0 64 64" aria-hidden="true" focusable="false">{art[name]}</svg>;
}

const tools = [
  { name: 'Construction Cost', icon: 'cost', href: '/property/tools/construction-cost' },
  { name: 'Home Loan', icon: 'loan', href: '/property/tools/home-loan' },
  { name: 'Area Guide', icon: 'area', href: '/property/tools/area-guide' },
  { name: 'Plot Finder', icon: 'plot', href: '/property/tools/plot-finder' },
  { name: 'Property Trends', icon: 'trends', href: '/property/tools/property-trends' },
  { name: 'Smart Property Search', icon: 'search', href: '/property/tools/smart-search' },
];

function ToolCard({ tool }) {
  const contents = <><h3>{tool.name}</h3><ServiceIcon name={tool.icon}/></>;
  return <Link className={styles.tile} href={tool.href}>{contents}</Link>;
}

export default function PropertyServices() {
  return <section className={`container ${styles.section}`} aria-labelledby="cah-property-services-title">
    <div className={styles.panel}>
      <h2 id="cah-property-services-title">Explore CA Hubb Services</h2>
      <div className={styles.top}>
        <Link href="/property/coming-soon" className={`${styles.tile} ${styles.featured}`}>
          <div className={styles.featureCopy}>
            <h3>Short Stay</h3>
            <p>Find your perfect short stay</p>
            <span className={styles.cta}>Explore Stays <span aria-hidden="true">→</span></span>
          </div>
          <ServiceIcon name="stay" featured />
        </Link>
        <div className={styles.stack}>{tools.slice(0,2).map(tool=><ToolCard key={tool.icon} tool={tool}/>)}</div>
      </div>
      <div className={styles.bottom}>{tools.slice(2).map(tool=><ToolCard key={tool.icon} tool={tool}/>)}</div>
    </div>
  </section>;
}
