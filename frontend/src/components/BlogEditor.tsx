'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { blogsApi, Blog, CreateBlogData, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import styles from './editor.module.css';

interface EditorProps {
  initialData?: Blog;
  mode: 'create' | 'edit';
}

export function BlogEditor({ initialData, mode }: EditorProps) {
  const router = useRouter();
  const { token } = useAuth();
  const [form, setForm] = useState<CreateBlogData>({
    title: initialData?.title || '',
    content: initialData?.content || '',
    isPublished: initialData?.isPublished || false,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (publish?: boolean) => {
    const data = { ...form, ...(publish !== undefined ? { isPublished: publish } : {}) };
    setError('');
    setSaving(true);
    try {
      if (mode === 'create') {
        await blogsApi.create(data, token!);
      } else {
        await blogsApi.update(initialData!.id, data, token!);
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.editor}>
      <div className={styles.topBar}>
        <button onClick={() => router.back()} className={styles.back}>
          ← Back
        </button>
        <div className={styles.topActions}>
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className={styles.saveDraft}
          >
            Save draft
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className={styles.publish}
          >
            {saving ? 'Saving...' : form.isPublished ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.content}>
        <textarea
          className={styles.titleInput}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Your title here..."
          rows={2}
        />
        <textarea
          className={styles.bodyInput}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          placeholder="Tell your story..."
          rows={30}
        />
      </div>
    </div>
  );
}