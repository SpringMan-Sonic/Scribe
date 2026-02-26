import { Comment } from '@/lib/api';
import styles from './CommentItem.module.css';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function CommentItem({ comment }: { comment: Comment }) {
  const authorName = comment.user.name || comment.user.email?.split('@')[0] || 'Anonymous';

  return (
    <div className={styles.comment}>
      <div className={styles.header}>
        <div className={styles.avatar}>{authorName[0].toUpperCase()}</div>
        <div>
          <div className={styles.name}>{authorName}</div>
          <time className={styles.date}>{formatDate(comment.createdAt)}</time>
        </div>
      </div>
      <p className={styles.content}>{comment.content}</p>
    </div>
  );
}