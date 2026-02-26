'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR, { mutate } from 'swr';
import Link from 'next/link';
import { blogsApi, Blog } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const router = useRouter();
  const { token, user, isLoading: authLoading } = useAuth();

  const { data: blogs, isLoading } = useSWR(
    token ? ['blogs', token] : null,
    () => blogsApi.getAll(token!),
  );

  
  useEffect(() => {
    if (!authLoading && !token) {
      router.push('/login');
    }
  }, [authLoading, token, router]);

  if (authLoading || !token) return null;

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this blog?')) return;
    try {
      await blogsApi.delete(id, token);
      mutate(['blogs', token]);
    } catch {
      alert('Failed to delete');
    }
  };

  const handleTogglePublish = async (blog: Blog) => {
    try {
      await blogsApi.update(blog.id, { isPublished: !blog.isPublished }, token);
      mutate(['blogs', token]);
    } catch {}
  };

  return (
    <div className="container">
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>My blogs</h1>
          <p className={styles.welcome}>
            Welcome back, {user?.name || user?.email}
          </p>
        </div>
        <Link href="/dashboard/new" className={styles.newBtn}>
          + New blog
        </Link>
      </div>

      {isLoading && (
        <div className={styles.loading}>Loading your blogs...</div>
      )}

      {!isLoading && blogs?.length === 0 && (
        <div className={styles.empty}>
          <h3>No blogs yet</h3>
          <p>Write your first post and share it with the world.</p>
          <Link href="/dashboard/new" className={styles.emptyBtn}>
            Write now
          </Link>
        </div>
      )}

      {blogs && blogs.length > 0 && (
        <div className={styles.list}>
          {blogs.map((blog) => (
            <div key={blog.id} className={styles.row}>
              <div className={styles.rowMain}>
                <div className={styles.rowMeta}>
                  <span
                    className={
                      blog.isPublished
                        ? styles.published
                        : styles.draft
                    }
                  >
                    {blog.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <span className={styles.rowDate}>
                    {new Date(blog.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className={styles.rowTitle}>{blog.title}</h3>
                <div className={styles.rowStats}>
                  <span>♥ {blog._count.likes}</span>
                  <span>◎ {blog._count.comments}</span>
                </div>
              </div>
              <div className={styles.rowActions}>
                <Link
                  href={`/dashboard/edit/${blog.id}`}
                  className={styles.actionBtn}
                >
                  Edit
                </Link>

                <button
                  onClick={() => handleTogglePublish(blog)}
                  className={styles.actionBtn}
                >
                  {blog.isPublished ? 'Unpublish' : 'Publish'}
                </button>

                {blog.isPublished && (
                  <Link
                    href={`/blog/${blog.slug}`}
                    className={styles.actionBtn}
                  >
                    View
                  </Link>
                )}

                <button
                  onClick={() => handleDelete(blog.id)}
                  className={`${styles.actionBtn} ${styles.deleteBtn}`}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}