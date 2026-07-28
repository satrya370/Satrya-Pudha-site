export interface AdminArticle {
  id: number;
  slug: string;
  title: string;
  content: string;
  meta_description: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  geo_score: number | null;
  faq_schema: { question: string; answer: string }[] | null;
  created_at: string;
  updated_at: string;
}

const API_BASE = import.meta.env.PUBLIC_API_BASE_URL ?? 'http://localhost:8787';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = new Error(body.error ?? 'Permintaan gagal') as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function login(password: string) {
  return request<{ ok: true }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function getArticles() {
  return request<AdminArticle[]>('/api/admin/articles');
}

export function updateArticle(id: number, article: Omit<AdminArticle, 'id' | 'slug' | 'created_at' | 'updated_at'>) {
  return request<AdminArticle>(`/api/admin/articles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(article),
  });
}

export function deleteArticle(id: number) {
  return request<void>(`/api/admin/articles/${id}`, { method: 'DELETE' });
}
