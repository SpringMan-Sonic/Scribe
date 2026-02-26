'use client';

import { use, useState } from 'react';
import useSWR from 'swr';
import { publicApi, blogsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { LikeButton } from '@/components/LikeButton';
import { CommentItem } from '@/components/CommentItem';
import styles from './blog.module.css';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { token, user } = useAuth();
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: blog, isLoading, error } = useSWR(
    ['blog', slug],
    () => publicApi.getBlog(slug),
  );

  const { data: comments, mutate: mutateComments } = useSWR(
    blog ? ['comments', blog.id] : null,
    () => blogsApi.getComments(blog!.id),
    { fallbackData: blog?.comments },
  );

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !comment.trim() || !blog) return;
    setSubmitting(true);
    try {
      await blogsApi.addComment(blog.id, comment, token);
      setComment('');
      mutateComments();
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <div className={styles.loading}>Loading...</div>;
  if (error || !blog) return <div className={styles.notFound}>Blog not found.</div>;

  const authorName = blog.user.name || blog.user.email.split('@')[0];

  return (
    <article className={`container ${styles.article}`}>
      <header className={styles.header}>
        <div className={styles.meta}>
          <div className={styles.authorAvatar}>{authorName[0].toUpperCase()}</div>
          <div>
            <div className={styles.authorName}>{authorName}</div>
            <time className={styles.date}>{formatDate(blog.createdAt)}</time>
          </div>
        </div>
        <h1 className={styles.title}>{blog.title}</h1>
        {blog.summary && <p className={styles.summary}>{blog.summary}</p>}
        <div className={styles.actions}>
          <LikeButton blogId={blog.id} initialCount={blog._count.likes} />
          <span className={styles.commentCount}>◎ {blog._count.comments} comments</span>
        </div>
      </header>

      <div className={styles.content}>
        {blog.content.split('\n').map((para, i) =>
          para ? <p key={i}>{para}</p> : <br key={i} />,
        )}
      </div>

      <section className={styles.comments}>
        <h2 className={styles.commentsTitle}>
          Responses <span>({comments?.length ?? 0})</span>
        </h2>

        {token && (
          <form onSubmit={handleComment} className={styles.commentForm}>
            <textarea
              className={styles.commentInput}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts..."
              rows={4}
              required
            />
            <button type="submit" disabled={submitting || !comment.trim()} className={styles.commentBtn}>
              {submitting ? 'Posting...' : 'Post response'}
            </button>
          </form>
        )}

        {!token && (
          <p className={styles.loginPrompt}>
            <a href="/login">Sign in</a> to leave a response.
          </p>
        )}

        <div className={styles.commentList}>
          {comments?.map((c) => <CommentItem key={c.id} comment={c} />)}
          {comments?.length === 0 && (
            <p className={styles.noComments}>No responses yet. Be the first!</p>
          )}
        </div>
      </section>
    </article>
  );
}