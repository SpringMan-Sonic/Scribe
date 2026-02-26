'use client';

import { useState } from 'react';
import { blogsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import styles from './LikeButton.module.css';

interface LikeButtonProps {
  blogId: string;
  initialCount: number;
  initialLiked?: boolean;
}

export function LikeButton({ blogId, initialCount, initialLiked = false }: LikeButtonProps) {
  const { token } = useAuth();
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!token) {
      router.push('/login');
      return;
    }
    if (loading) return;

    const newLiked = !liked;
    setLiked(newLiked);
    setCount((c) => c + (newLiked ? 1 : -1));
    setLoading(true);

    try {
      const res = newLiked
        ? await blogsApi.like(blogId, token)
        : await blogsApi.unlike(blogId, token);
      setCount(res.likeCount);
      setLiked(res.liked);
    } catch {
      setLiked(!newLiked);
      setCount((c) => c + (!newLiked ? 1 : -1));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      className={`${styles.btn} ${liked ? styles.liked : ''}`}
      aria-label={liked ? 'Unlike' : 'Like'}
    >
      <span className={styles.icon}>{liked ? '♥' : '♡'}</span>
      <span className={styles.count}>{count}</span>
    </button>
  );
}