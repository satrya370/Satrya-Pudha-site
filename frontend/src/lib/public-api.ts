import { CATEGORIES, type CategoryName } from './categories';

export interface PublicArticle {
  id: number;
  slug: string;
  title: string;
  content: string;
  meta_description: string;
  category: CategoryName;
  tags: string[];
  status: 'published';
  faq_schema: { question: string; answer: string }[] | null;
  created_at: string;
  updated_at: string;
}

const API_BASE = import.meta.env.PUBLIC_API_BASE_URL ?? 'http://localhost:8787';

function validateArticle(article: PublicArticle): PublicArticle {
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, article.category)) {
    throw new Error(`Unknown article category "${article.category}" for slug "${article.slug}".`);
  }
  return article;
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) throw new Error(`Public API request failed (${response.status}) for ${path}.`);
  return response.json() as Promise<T>;
}

export async function getPublishedArticles(): Promise<PublicArticle[]> {
  const articles = await request<PublicArticle[]>('/api/articles');
  return articles.map(validateArticle);
}

export async function getArticleBySlug(slug: string): Promise<PublicArticle> {
  return validateArticle(await request<PublicArticle>(`/api/articles/${encodeURIComponent(slug)}`));
}
