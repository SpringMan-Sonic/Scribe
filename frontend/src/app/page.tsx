import Link from 'next/link';
import styles from './page.module.css';

export default function HomePage() {
  return (
    <div className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.badge}>A place for thoughtful writing</div>
        <h1 className={styles.headline}>
          Where ideas find<br />
          <em>their voice.</em>
        </h1>
        <p className={styles.subtext}>
          Write with purpose. Publish with confidence. Build your readership on
          a platform designed for serious writers.
        </p>
        <div className={styles.ctas}>
          <Link href="/register" className={styles.primary}>Start writing</Link>
          <Link href="/feed" className={styles.secondary}>Explore the feed →</Link>
        </div>
      </div>
      <div className={styles.decoration}>
        <div className={styles.circle1} />
        <div className={styles.circle2} />
      </div>
    </div>
  );
}