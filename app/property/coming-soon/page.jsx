import Link from 'next/link';
import Layout from '@/components/Layout/Layout';
import styles from './ComingSoon.module.css';

export const metadata = {
  title: 'Property Services Coming Soon | CA HUBB',
  description: 'New CA HUBB property services are coming soon.',
  robots: { index: false, follow: true },
};

export default function ComingSoonPage() {
  return (
    <Layout>
      <main className={`container ${styles.page}`}>
        <section className={styles.panel} aria-labelledby="property-coming-soon-heading">
          <div className={styles.icon} aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none" width="52" height="52">
              <path d="M9 28 32 9l23 19M15 25v29h34V25" stroke="#102d49" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="37" r="13" fill="#fff" stroke="#ECAE40" strokeWidth="3.5"/>
              <path d="M32 30v8l5 3" stroke="#102d49" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 id="property-coming-soon-heading">Coming <span>Soon</span></h1>
          <p>We’re working on new property services to make your CA HUBB experience even better. Stay tuned.</p>
          <Link href="/property" className={styles.back}>
            <span aria-hidden="true">←</span> Back to Property
          </Link>
        </section>
      </main>
    </Layout>
  );
}
