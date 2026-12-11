import Link from 'next/link';
import styles from './MotorsPages.module.css';
export default function ComingSoon({title,store=false}){return <main className={styles.page}><section className={styles.soon}><p className={styles.eyebrow}>CA HUBB MOTORS</p>{store&&<img src="/ca-hubb-app/services/autostore.png" alt="Auto store illustration"/>}<h1>{title}</h1><h2>Coming Soon</h2><p>This feature is not available yet.</p><Link className={styles.cta} href="/motors">Back to Motors</Link></section></main>}
