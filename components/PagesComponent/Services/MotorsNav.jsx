'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import styles from './MotorsPages.module.css';
export default function MotorsNav(){const path=usePathname();const links=[['Used Cars','/ads?query=used+car&category=cars-vehicles'],['Car Comparison','/motors/car-comparison'],['Car Inspection','/services/car-inspection?from=motors'],['Auto Store','/services/autostore?from=motors']];return <nav className={styles.nav} aria-label="Motors navigation"><div className={styles.navInner}>{links.map(([label,href])=><Link key={href} href={href} aria-current={path===href?'page':undefined}>{label}</Link>)}</div></nav>}

// CAHUBB_ORIGINAL_SERVICE_LINKS_V1
