'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { publicApi, FeedBlog } from '@/lib/api';
import { BlogCard } from '@/components/BlogCard';
import styles from './feed.module.css';

export default function FeedPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useSWR(
    ['feed', page],
    () => publicApi.getFeed(page, 10),
    { keepPreviousData: true },
  );

  return (
    <div className="container">
      <div className={styles.header}>
        <div className={styles.headerLine} />
        <h1 className={styles.title}>The Feed</h1>
        <p className={styles.subtitle}>Latest from our writers</p>
      </div>

      {isLoading && !data && (
        <div className={styles.loading}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      )}

      {error && (
        <div className={styles.empty}>
          <p>Failed to load the feed. Please try again.</p>
        </div>
      )}

      {data?.data.length === 0 && (
        <div className={styles.empty}>
          <h3>Nothing here yet</h3>
          <p>Be the first to publish something.</p>
        </div>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className={styles.grid}>
            {data.data.map((blog: FeedBlog, i: number) => (
              <BlogCard key={blog.id} blog={blog} index={i} />
            ))}
          </div>

          {data.meta.totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={styles.pageBtn}
              >
                ← Previous
              </button>
              <span className={styles.pageInfo}>
                Page {page} of {data.meta.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.meta.totalPages, p + 1))}
                disabled={page === data.meta.totalPages}
                className={styles.pageBtn}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}