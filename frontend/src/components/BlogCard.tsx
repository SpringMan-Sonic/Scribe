import Link from 'next/link';
import { FeedBlog } from '@/lib/api';
import styles from './BlogCard.module.css';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

interface BlogCardProps {
  blog: FeedBlog;
  index?: number;
}

export function BlogCard({ blog, index = 0 }: BlogCardProps) {
  const authorName = blog.user.name || blog.user.email.split('@')[0];

  return (
    <Link href={`/blog/${blog.slug}`} className={styles.card}>
      <div className={styles.meta}>
        <span className={styles.author}>{authorName}</span>
        <span className={styles.dot}>·</span>
        <time className={styles.date}>{formatDate(blog.createdAt)}</time>
      </div>
      <div className={styles.content}>
        <h2 className={styles.title}>{blog.title}</h2>
        {blog.summary && <p className={styles.summary}>{blog.summary}</p>}
      </div>
      <div className={styles.footer}>
        <div className={styles.stats}>
          <span>♥ {blog._count.likes}</span>
          <span>◎ {blog._count.comments}</span>
        </div>
        <span className={styles.readMore}>Read →</span>
      </div>
    </Link>
  );
}