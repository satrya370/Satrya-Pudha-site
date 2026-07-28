import type { PublicArticle } from './public-api';

const AUTHOR_BIO = 'Satrya Pudja adalah penulis yang tertarik pada filsafat klasik, psikologi reflektif, dan sains kognitif.';
const AUTHOR_SAME_AS: string[] = [];

export function buildPersonSchema() {
  return {
    '@type': 'Person',
    '@id': 'https://satryapudja.site/#author',
    name: 'Satrya Pudja',
    description: AUTHOR_BIO,
    sameAs: AUTHOR_SAME_AS,
  };
}

export function buildBlogPostingSchema(article: PublicArticle, url: string) {
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: article.title,
    description: article.meta_description,
    datePublished: article.created_at,
    dateModified: article.updated_at,
    author: { '@id': 'https://satryapudja.site/#author' },
    mainEntityOfPage: url,
    articleSection: article.category,
    keywords: article.tags,
  };
}

export function buildFaqSchema(article: PublicArticle) {
  if (!article.faq_schema?.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: article.faq_schema.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export const AUTHOR_BIO_TEXT = AUTHOR_BIO;
