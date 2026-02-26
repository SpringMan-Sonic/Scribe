'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import styles from './Navbar.module.css';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoMark}>✑</span> Scribe
        </Link>
        <div className={styles.links}>
          <Link href="/feed" className={styles.link}>Feed</Link>
          {user ? (
            <>
              <Link href="/dashboard" className={styles.link}>Dashboard</Link>
              <button onClick={logout} className={styles.btn}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.link}>Sign in</Link>
              <Link href="/register" className={styles.btnPrimary}>Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}