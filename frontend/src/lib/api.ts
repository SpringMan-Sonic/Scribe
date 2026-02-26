const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new ApiError(res.status, error.message || 'Request failed');
  }

  if (res.status === 204) return {} as T;
  return res.json();
}


export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export const publicApi = {
  getFeed: (page = 1, limit = 10) =>
    request<FeedResponse>(`/public/feed?page=${page}&limit=${limit}`),

  getBlog: (slug: string) =>
    request<BlogDetail>(`/public/blogs/${slug}`),
};

export const blogsApi = {
  getAll: (token: string) =>
    request<Blog[]>('/blogs', {}, token),

  getOne: (id: string, token: string) =>
    request<Blog>(`/blogs/${id}`, {}, token),

  create: (data: CreateBlogData, token: string) =>
    request<Blog>('/blogs', { method: 'POST', body: JSON.stringify(data) }, token),

  update: (id: string, data: Partial<CreateBlogData>, token: string) =>
    request<Blog>(`/blogs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),

  delete: (id: string, token: string) =>
    request<{ message: string }>(`/blogs/${id}`, { method: 'DELETE' }, token),

  like: (id: string, token: string) =>
    request<LikeResponse>(`/blogs/${id}/like`, { method: 'POST' }, token),

  unlike: (id: string, token: string) =>
    request<LikeResponse>(`/blogs/${id}/like`, { method: 'DELETE' }, token),

  addComment: (id: string, content: string, token: string) =>
    request<Comment>(`/blogs/${id}/comments`, { method: 'POST', body: JSON.stringify({ content }) }, token),

  getComments: (id: string) =>
    request<Comment[]>(`/blogs/${id}/comments`),
};

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string };
  _count: { likes: number; comments: number };
}

export interface BlogDetail extends Blog {
  comments: Comment[];
}

export interface FeedBlog {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
  _count: { likes: number; comments: number };
}

export interface FeedResponse {
  data: FeedBlog[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface LikeResponse {
  liked: boolean;
  likeCount: number;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
}

export interface CreateBlogData {
  title: string;
  content: string;
  isPublished: boolean;
}

export { ApiError };