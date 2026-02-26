'use client';

import { use } from 'react';
import useSWR from 'swr';
import { useAuth } from '@/lib/auth-context';
import { blogsApi } from '@/lib/api';
import { BlogEditor } from '@/components/BlogEditor';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { token, isLoading } = useAuth();
  const router = useRouter();

  const { data: blog, isLoading: blogLoading } = useSWR(
    token ? ['blog', id, token] : null,
    () => blogsApi.getOne(id, token!),
  );

  useEffect(() => {
    if (!isLoading && !token) router.push('/login');
  }, [token, isLoading, router]);

  if (isLoading || blogLoading) return <div style={{ textAlign: 'center', padding: '80px', color: 'var(--muted)' }}>Loading...</div>;
  if (!blog) return null;

  return <BlogEditor mode="edit" initialData={blog} />;
}