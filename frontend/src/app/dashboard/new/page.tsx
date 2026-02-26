'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BlogEditor } from '@/components/BlogEditor';

export default function NewBlogPage() {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !token) router.push('/login');
  }, [token, isLoading, router]);

  if (isLoading || !token) return null;

  return <BlogEditor mode="create" />;
}